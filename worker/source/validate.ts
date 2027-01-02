// Request-body parsing and validation for the /chat Worker endpoint.
//
// Kept in a separate module from index.ts so the pure validation and
// bounded body-reader logic can be unit-tested without loading the
// bundled markdown corpus imports.

/**
 * One turn of the chat history sent up by the widget.
 */
export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

/**
 * Optional page-context hint sent by the widget: the docs URL and title
 * the user is currently viewing. Injected as a non-cached system block
 * so the AI can resolve deictic phrases like "this page" or "here".
 */
export interface PageContext {
  url: string;
  title: string;
}

/**
 * POST /chat body: alternating turns ending on a user turn, plus an
 * optional page-context hint.
 */
export interface ChatRequest {
  messages: ChatMessage[];
  page?: PageContext;
}

export type ValidationResult =
  | { ok: true; value: ChatRequest }
  | { ok: false; error: string };

export type BodyReadResult =
  | { ok: true; value: unknown }
  | { ok: false; status: 400 | 413; error: string };

// Hard cap on conversation history length; the client trims older turns.
export const MAX_TURNS = 16;
// Raw JSON request-body byte cap (enforced before parsing).
export const MAX_REQUEST_BYTES = 64 * 1024;
// Per-message byte cap applied to both user and assistant content.
export const MAX_MESSAGE_BYTES = 8 * 1024;
// Aggregate cap on user-authored bytes per request, to bound prompt-injection surface.
export const MAX_USER_BYTES = 8 * 1024;
// Aggregate cap on assistant-authored history bytes per request.
export const MAX_ASSISTANT_BYTES = 8 * 1024;
// Max length of the current-page URL path sent as a context hint.
export const MAX_PAGE_URL_LENGTH = 256;
// Max length of the current-page title sent as a context hint.
export const MAX_PAGE_TITLE_LENGTH = 256;

const encoder = new TextEncoder();
// Reject whitespace, control characters/newlines, and backticks in the page URL.
const BAD_PAGE_URL_CHARS = /[\s\x00-\x1f\x7f`]/;

/**
 * Check that a value is a non-null, non-array plain object.
 */
function is_plain_object(value: unknown): value is Record<string, unknown> {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    return false;
  }
  const proto = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
}

/**
 * Validate and sanitize a parsed /chat request body. Returns either
 * `{ ok: true, value }` containing only whitelisted fields
 * (`{messages, page}` with `{role, content}` turns and `{url, title}`
 * page context), or a stable error code. Never throws on malformed input.
 */
export function validate(body: unknown): ValidationResult {
  try {
    return validate_inner(body);
  } catch {
    return { ok: false, error: 'invalid_body' };
  }
}

function validate_inner(body: unknown): ValidationResult {
  if (!is_plain_object(body)) {
    return { ok: false, error: 'invalid_body' };
  }
  const raw_messages = body['messages'];
  if (!Array.isArray(raw_messages) || raw_messages.length === 0) {
    return { ok: false, error: 'messages_required' };
  }
  if (raw_messages.length > MAX_TURNS) {
    return { ok: false, error: 'too_many_turns' };
  }
  const messages: ChatMessage[] = [];
  let total_user_bytes = 0;
  let total_assistant_bytes = 0;
  for (let i = 0; i < raw_messages.length; i++) {
    const raw = raw_messages[i];
    if (!is_plain_object(raw)) {
      return { ok: false, error: 'bad_message' };
    }
    const role = raw['role'];
    const content = raw['content'];
    if (role !== 'user' && role !== 'assistant') {
      return { ok: false, error: 'bad_role' };
    }
    if (typeof content !== 'string') {
      return { ok: false, error: 'bad_content' };
    }
    const expected_role = i % 2 === 0 ? 'user' : 'assistant';
    if (role !== expected_role) {
      return {
        ok: false,
        error: i === 0 ? 'first_turn_must_be_user' : 'messages_must_alternate',
      };
    }
    const bytes = encoder.encode(content).length;
    if (bytes > MAX_MESSAGE_BYTES) {
      return { ok: false, error: 'message_too_large' };
    }
    if (role === 'user') {
      total_user_bytes += bytes;
      if (total_user_bytes > MAX_USER_BYTES) {
        return { ok: false, error: 'user_content_too_large' };
      }
    } else {
      total_assistant_bytes += bytes;
      if (total_assistant_bytes > MAX_ASSISTANT_BYTES) {
        return { ok: false, error: 'assistant_content_too_large' };
      }
    }
    // Only whitelisted fields survive into the upstream request.
    messages.push({ role, content });
  }
  if (messages.at(-1)?.role !== 'user') {
    return { ok: false, error: 'last_turn_must_be_user' }; // Anthropic requirement
  }
  let page: PageContext | undefined;
  const raw_page = body['page'];
  if (raw_page !== undefined) {
    if (!is_plain_object(raw_page)) {
      return { ok: false, error: 'bad_page' };
    }
    const url = raw_page['url'];
    const title = raw_page['title'];
    if (typeof url !== 'string' || typeof title !== 'string') {
      return { ok: false, error: 'bad_page' };
    }
    if (
      url.length === 0 || url.length > MAX_PAGE_URL_LENGTH
      || !url.startsWith('/') || BAD_PAGE_URL_CHARS.test(url)
    ) {
      return { ok: false, error: 'bad_page_url' };
    }
    if (title.length > MAX_PAGE_TITLE_LENGTH) {
      return { ok: false, error: 'bad_page_title' };
    }
    // Strip extra page fields.
    page = { url, title };
  }
  return {
    ok: true,
    value: page === undefined ? { messages } : { messages, page },
  };
}

/**
 * Read and parse a JSON request body with a hard byte cap. Checks the
 * declared Content-Length first (fast reject), then streams the body
 * through a byte counter so missing or untruthful headers cannot bypass
 * the limit.
 */
export async function read_json_body(
  req: Request, max_bytes = MAX_REQUEST_BYTES,
): Promise<BodyReadResult> {
  const declared_length = req.headers.get('content-length');
  if (declared_length !== null) {
    const trimmed = declared_length.trim();
    if (/^\d+$/.test(trimmed)) {
      const declared = Number(trimmed);
      if (!Number.isSafeInteger(declared) || declared > max_bytes) {
        return { ok: false, status: 413, error: 'request_too_large' };
      }
    }
  }
  let text = '';
  if (req.body !== null) {
    const reader = req.body.getReader();
    const chunks: Uint8Array[] = [];
    let total = 0;
    try {
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        if (!value) continue;
        total += value.byteLength;
        if (total > max_bytes) {
          await reader.cancel().catch(() => {});
          return { ok: false, status: 413, error: 'request_too_large' };
        }
        chunks.push(value);
      }
    } catch {
      return { ok: false, status: 400, error: 'invalid_json' };
    } finally {
      reader.releaseLock();
    }
    const decoder = new TextDecoder();
    for (const chunk of chunks) {
      text += decoder.decode(chunk, { stream: true });
    }
    text += decoder.decode();
  }
  try {
    return { ok: true, value: JSON.parse(text) };
  } catch {
    return { ok: false, status: 400, error: 'invalid_json' };
  }
}
