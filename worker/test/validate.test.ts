import assert from 'node:assert/strict';
import test from 'node:test';

import {
  MAX_MESSAGE_BYTES,
  MAX_REQUEST_BYTES,
  read_json_body,
  validate,
} from '../source/validate.ts';

test('rejects non-object and malformed message entries without throwing', () => {
  for (const body of [
    null,
    undefined,
    'not-an-object',
    [],
    {},
    { messages: 'nope' },
    { messages: [] },
    { messages: [null] },
    { messages: [{}] },
    { messages: [{ role: 'user', content: 'ok' }, null] },
    { messages: [{ role: 'user', content: 'ok' }, 42] },
    { messages: [{ role: 'user' }] },
    { messages: [{ role: 'user', content: 7 }] },
  ]) {
    const result = validate(body);
    assert.equal(result.ok, false, `body ${JSON.stringify(body)} should fail`);
  }
});

test('enforces role alternation, starting and ending with user', () => {
  const bad = [
    { messages: [{ role: 'assistant', content: 'hi' }] },
    { messages: [{ role: 'user', content: 'a' }, { role: 'assistant', content: 'b' }] },
    { messages: [{ role: 'user', content: 'a' }, { role: 'user', content: 'b' }] },
    {
      messages: [
        { role: 'user', content: 'a' },
        { role: 'assistant', content: 'b' },
        { role: 'assistant', content: 'c' },
        { role: 'user', content: 'd' },
      ],
    },
  ];
  for (const body of bad) {
    const result = validate(body);
    assert.equal(result.ok, false, JSON.stringify(body));
  }
  const good = validate({
    messages: [
      { role: 'user', content: 'a' },
      { role: 'assistant', content: 'b' },
      { role: 'user', content: 'c' },
    ],
  });
  assert.equal(good.ok, true);
});

test('sanitizes extra fields from body, page, and messages', () => {
  const result = validate({
    extra_top: true,
    messages: [{ role: 'user', content: 'hello', extra: 'drop me' }],
    page: { url: '/concepts/lending-basics', title: 'Lending', extra: 1 },
  });
  assert.equal(result.ok, true);
  if (!result.ok) return;
  assert.deepEqual(result.value, {
    messages: [{ role: 'user', content: 'hello' }],
    page: { url: '/concepts/lending-basics', title: 'Lending' },
  });
  assert.equal('extra_top' in result.value, false);
  assert.equal('extra' in result.value.messages[0]!, false);
  assert.equal('extra' in result.value.page!, false);
});

test('rejects unsafe page context fields', () => {
  for (const page of [
    null,
    'string',
    { url: 'https://example.com', title: 'x' },
    { url: '/ok page', title: 'x' },
    { url: '/ok\npage', title: 'x' },
    { url: '/ok`page', title: 'x' },
    { url: '/' + 'a'.repeat(300), title: 'x' },
    { url: '/ok', title: 'x'.repeat(300) },
    { url: '/ok', title: 1 },
  ]) {
    const result = validate({ messages: [{ role: 'user', content: 'hi' }], page });
    assert.equal(result.ok, false, JSON.stringify(page));
  }
});

test('bounds assistant content bytes as well as user content', () => {
  const oversize_assistant = validate({
    messages: [
      { role: 'user', content: 'hi' },
      { role: 'assistant', content: 'x'.repeat(MAX_MESSAGE_BYTES + 1) },
      { role: 'user', content: 'again' },
    ],
  });
  assert.equal(oversize_assistant.ok, false);
  if (!oversize_assistant.ok) {
    assert.equal(oversize_assistant.error, 'message_too_large');
  }

  const total_user = validate({
    messages: [
      { role: 'user', content: 'x'.repeat(MAX_MESSAGE_BYTES) },
      { role: 'assistant', content: 'ok' },
      { role: 'user', content: 'y' },
    ],
  });
  assert.equal(total_user.ok, false);
  if (!total_user.ok) {
    assert.equal(total_user.error, 'user_content_too_large');
  }
});

test('accepts a valid request with page context', () => {
  const result = validate({
    messages: [
      { role: 'user', content: 'What is a Position?' },
      { role: 'assistant', content: 'It is an ERC20 supply or borrow token.' },
      { role: 'user', content: 'And totalOf?' },
    ],
    page: { url: '/concepts/positions-as-tokens', title: 'Positions as tokens' },
  });
  assert.equal(result.ok, true);
});

test('read_json_body returns 413 for oversize streamed body', async () => {
  const req = new Request('https://worker.example/chat', {
    method: 'POST',
    body: 'x'.repeat(MAX_REQUEST_BYTES + 1),
  });
  const result = await read_json_body(req);
  assert.equal(result.ok, false);
  if (result.ok) return;
  assert.equal(result.status, 413);
  assert.equal(result.error, 'request_too_large');
});

test('read_json_body returns 413 for oversize Content-Length', async () => {
  const req = new Request('https://worker.example/chat', {
    method: 'POST',
    headers: { 'content-length': String(MAX_REQUEST_BYTES + 1) },
    body: '{}',
  });
  const result = await read_json_body(req);
  assert.equal(result.ok, false);
  if (result.ok) return;
  assert.equal(result.status, 413);
  assert.equal(result.error, 'request_too_large');
});

test('read_json_body parses valid JSON and rejects invalid JSON', async () => {
  const good = await read_json_body(new Request('https://worker.example/chat', {
    method: 'POST',
    body: JSON.stringify({ messages: [{ role: 'user', content: 'hi' }] }),
  }));
  assert.equal(good.ok, true);
  const bad = await read_json_body(new Request('https://worker.example/chat', {
    method: 'POST',
    body: '{not-json',
  }));
  assert.equal(bad.ok, false);
  if (!bad.ok) {
    assert.equal(bad.status, 400);
    assert.equal(bad.error, 'invalid_json');
  }
});
