#!/usr/bin/env node
// Bundle the docs into three artifacts from one Markdown walk:
//
//   worker/source/ai-corpus.md   — embedded in the Cloudflare Worker's
//                                  system prompt; powers the Ask-AI widget.
//   content/public/llms.txt      — public llmstxt.org index, served at
//                                  https://www.xpowerbanq.com/llms.txt
//   content/public/llms-full.txt — full Markdown bundle, served at
//                                  https://www.xpowerbanq.com/llms-full.txt
//
// Each `## FILE:` URL inside the bundles is the citable surface the
// AI tooling renders. Run `npm run ai-corpus` to regenerate all three;
// `predev`/`prebuild` hooks chain this automatically.
//
// The bundle targets ~93K tokens with comfortable headroom under
// Sonnet 4.6's 200K window.

import { createHash } from 'node:crypto';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { existsSync } from 'node:fs';
import { mkdir, readFile, readdir, rename, writeFile } from 'node:fs/promises';

import { Blocks } from './blocks.js';
import { Corpus } from './corpus.js';
import { LlmsTxt } from './llms-txt.js';

const ENV_ROOT_PATH = dirname(fileURLToPath(import.meta.url));
const ENV_REPO_PATH = join(ENV_ROOT_PATH, '..', '..');
const ENV_TEXT_PATH = join(ENV_REPO_PATH, 'content');

const ENV_CORPUS_PATH = join(ENV_REPO_PATH, 'worker', 'source', 'ai-corpus.md');
const ENV_LLMS_INDEX_PATH = join(ENV_REPO_PATH, 'content', 'public', 'llms.txt');
const ENV_LLMS_FULL_PATH = join(ENV_REPO_PATH, 'content', 'public', 'llms-full.txt');
const ENV_MANIFEST_PATH = join(
  ENV_REPO_PATH, 'worker', '.wrangler', 'ai-corpus-manifest.json'
);

const ENV_SITE_URL = (process.env.BANQ_WWW_URL ?? 'https://www.xpowerbanq.com').replace(/\/+$/, '');

// Bump when the fingerprint input set or hashing scheme changes so old
// manifests trigger a full regeneration.
const FINGERPRINT_VERSION = 1;

// README/SUMMARY/index are GitBook/VitePress nav scaffolding, not content.
const DOC_SKIP_BASE = new Set(['README.md', 'SUMMARY.md', 'index.md']);
const DOC_SKIP_DIRS = new Set(['public']);

/**
 * Orchestrate the build: read every page under `content/` once via
 * `Blocks`, then fan the result into both `Corpus` (worker bundle) and
 * `LlmsTxt` (public llmstxt.org index + full-corpus mirror). Honors
 * `--if-missing` by short-circuiting only when *all three* outputs
 * already exist AND the input fingerprint matches the manifest (used by
 * wrangler's `[build]` step to break its watch loop without shipping a
 * stale corpus). Otherwise regenerates all outputs and atomically
 * rewrites the gitignored manifest under `worker/.wrangler/`.
 *
 * @returns {Promise<void>}
 */
async function main(tag = '[ai-corpus]') {
  const outs = [ENV_CORPUS_PATH, ENV_LLMS_INDEX_PATH, ENV_LLMS_FULL_PATH];
  const fingerprint = await fingerprint_inputs();
  if (await skip_req(process.argv, outs, ENV_MANIFEST_PATH, fingerprint)) {
    console.log(tag, 'all artifacts up to date (fingerprint match)');
    return;
  }
  const blocks = new Blocks(ENV_TEXT_PATH, DOC_SKIP_BASE, DOC_SKIP_DIRS);
  await blocks.io_read();

  const corpus = new Corpus(blocks.list, ENV_CORPUS_PATH, ENV_REPO_PATH);
  await corpus.io_write();
  corpus.log_summary(tag);

  const llms = new LlmsTxt(
    blocks.list, ENV_TEXT_PATH, ENV_LLMS_INDEX_PATH, ENV_LLMS_FULL_PATH, ENV_REPO_PATH, ENV_SITE_URL,
  );
  await llms.io_write();
  llms.log_summary(tag);

  await write_manifest(ENV_MANIFEST_PATH, fingerprint);
}

/**
 * Decide whether the build should short-circuit because `--if-missing`
 * was passed, every output is already present, and the recorded input
 * fingerprint matches the current inputs. Any missing artifact, missing
 * or corrupt manifest, or input change triggers a full regeneration so
 * the three outputs stay in sync with the docs.
 *
 * @param {string[]} argv The process argument vector to scan.
 * @param {string[]} dest_paths Absolute paths of the generated artifacts.
 * @param {string} manifest_path Absolute path of the freshness manifest.
 * @param {string} fingerprint Current SHA-256 fingerprint of all inputs.
 * @returns {Promise<boolean>} True iff the flag is set and outputs are fresh.
 */
async function skip_req(
  argv, dest_paths, manifest_path, fingerprint,
) {
  if (!argv.includes('--if-missing')) return false;
  if (!dest_paths.every((p) => existsSync(p))) return false;
  const manifest = await read_manifest(manifest_path);
  return manifest !== null && manifest.fingerprint === fingerprint;
}

/**
 * Read the freshness manifest, returning null when absent, unreadable,
 * malformed, or written by an older fingerprint scheme.
 *
 * @param {string} manifest_path Absolute path of the manifest.
 * @returns {Promise<{version: number, fingerprint: string} | null>}
 */
async function read_manifest(manifest_path) {
  try {
    const raw = await readFile(manifest_path, 'utf8');
    const parsed = JSON.parse(raw);
    if (
      parsed && typeof parsed === 'object'
      && parsed.version === FINGERPRINT_VERSION
      && typeof parsed.fingerprint === 'string'
    ) {
      return parsed;
    }
  } catch {
    // Missing/corrupt manifest: treat as stale.
  }
  return null;
}

/**
 * Atomically persist the freshness manifest by writing a sibling temp
 * file and renaming it into place.
 *
 * @param {string} manifest_path Absolute destination path.
 * @param {string} fingerprint Current input fingerprint.
 * @returns {Promise<void>}
 */
async function write_manifest(manifest_path, fingerprint) {
  await mkdir(dirname(manifest_path), { recursive: true });
  const tmp_path = `${manifest_path}.tmp-${process.pid}`;
  const payload = JSON.stringify({
    version: FINGERPRINT_VERSION,
    fingerprint,
    site_url: ENV_SITE_URL,
  }, null, 2) + '\n';
  await writeFile(tmp_path, payload);
  await rename(tmp_path, manifest_path);
}

/**
 * Compute a deterministic SHA-256 fingerprint over every input that can
 * affect the generated artifacts: the content Markdown pages accepted
 * by `Blocks`, the `scripts/ai-corpus/` sources (plus the shared
 * markdown helper), and the canonical site URL from `BANQ_WWW_URL`.
 *
 * @returns {Promise<string>} Hex-encoded SHA-256 digest.
 */
async function fingerprint_inputs() {
  const hash = createHash('sha256');
  hash.update(`ai-corpus-v${FINGERPRINT_VERSION}\0`);
  hash.update(`site\0${ENV_SITE_URL}\0`);

  const content_files = await collect_files(
    ENV_TEXT_PATH, (n) => n.endsWith('.md') && !DOC_SKIP_BASE.has(n), DOC_SKIP_DIRS,
  );
  const script_files = [
    ...await collect_files(ENV_ROOT_PATH, () => true),
    join(ENV_REPO_PATH, 'scripts', 'shared', 'markdown.mjs'),
  ].filter((p) => existsSync(p)).sort();

  await hash_files(hash, 'content', content_files);
  await hash_files(hash, 'script', script_files);
  return hash.digest('hex');
}

/**
 * Feed a sorted list of files into a hash with repo-relative paths and
 * length-delimited contents so renames and boundaries are unambiguous.
 *
 * @param {import('node:crypto').Hash} hash Running hash.
 * @param {string} label Input group label.
 * @param {string[]} files Sorted absolute file paths.
 * @returns {Promise<void>}
 */
async function hash_files(hash, label, files) {
  for (const file of files) {
    const rel = relative(ENV_REPO_PATH, file).replace(/\\/g, '/');
    const data = await readFile(file);
    hash.update(`${label}\0${rel}\0${data.byteLength}\0`);
    hash.update(data);
    hash.update('\0');
  }
}

/**
 * Recursively collect accepted regular files under a directory in
 * lexicographic order, skipping dotfiles/dotdirs and configured dirs.
 * Mirrors the traversal semantics of `Blocks`.
 *
 * @param {string} dir Directory to walk.
 * @param {(name: string) => boolean} accept File-basename predicate.
 * @param {Set<string>} [skip_dirs] Directory basenames to prune.
 * @returns {Promise<string[]>} Sorted absolute paths.
 */
async function collect_files(dir, accept, skip_dirs = new Set()) {
  const list = [];
  let entries;
  try {
    entries = await readdir(dir, { withFileTypes: true });
  } catch {
    return list;
  }
  for (const entry of entries) {
    if (entry.name.startsWith('.')) continue;
    if (skip_dirs.has(entry.name)) continue;
    const full_name = join(dir, entry.name);
    if (entry.isDirectory()) {
      list.push(...await collect_files(full_name, accept, skip_dirs));
      continue;
    }
    if (entry.isFile() && accept(entry.name)) {
      list.push(full_name);
    }
  }
  return list.sort();
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  await main();
}
