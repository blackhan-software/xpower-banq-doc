import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

import { rateLimit } from '../source/rate-limit.ts';

const NOW = 1_700_000_000_000;

class FakeKV {
  store = new Map<string, string>();
  puts: Array<{ key: string; value: string; options: unknown }> = [];

  async get(key: string): Promise<string | null> {
    return this.store.get(key) ?? null;
  }

  async put(key: string, value: string, options?: unknown): Promise<void> {
    this.puts.push({ key, value, options });
    this.store.set(key, value);
  }
}

test('missing KV fails closed with 503', async () => {
  const res = await rateLimit(undefined, '203.0.113.1');
  assert.ok(res);
  assert.equal(res.status, 503);
  assert.deepEqual(await res.json(), { error: 'rate_limit_unavailable' });
});

test('enforces hourly budget', async (t) => {
  t.mock.method(Date, 'now', () => NOW);
  const kv = new FakeKV();
  const limits = { perHour: 30, perDay: 100 };
  for (let i = 0; i < limits.perHour; i++) {
    const res = await rateLimit(kv as unknown as KVNamespace, '203.0.113.2', limits);
    assert.equal(res, null, `request ${i + 1} should be allowed`);
  }
  const limited = await rateLimit(kv as unknown as KVNamespace, '203.0.113.2', limits);
  assert.ok(limited);
  assert.equal(limited.status, 429);
  assert.equal(limited.headers.get('retry-after'), '3600');
  assert.deepEqual(await limited.json(), {
    error: 'rate_limited', retry_after_sec: 3600,
  });
});

test('enforces daily budget', async (t) => {
  t.mock.method(Date, 'now', () => NOW);
  const kv = new FakeKV();
  const limits = { perHour: 1000, perDay: 2 };
  for (let i = 0; i < limits.perDay; i++) {
    const res = await rateLimit(kv as unknown as KVNamespace, '203.0.113.3', limits);
    assert.equal(res, null, `request ${i + 1} should be allowed`);
  }
  const limited = await rateLimit(kv as unknown as KVNamespace, '203.0.113.3', limits);
  assert.ok(limited);
  assert.equal(limited.status, 429);
  assert.equal(limited.headers.get('retry-after'), '86400');
  assert.deepEqual(await limited.json(), {
    error: 'rate_limited', retry_after_sec: 86400,
  });
});

test('KV failures fail closed with 503', async (t) => {
  t.mock.method(console, 'error', () => {});
  const kv = {
    async get(): Promise<string | null> {
      throw new Error('boom');
    },
    async put(): Promise<void> {},
  };
  const res = await rateLimit(kv as unknown as KVNamespace, '203.0.113.4');
  assert.ok(res);
  assert.equal(res.status, 503);
  assert.deepEqual(await res.json(), { error: 'rate_limit_unavailable' });
});

test('wrangler.toml binds KV as RATELIMIT', () => {
  const toml = readFileSync(new URL('../wrangler.toml', import.meta.url), 'utf8');
  assert.match(toml, /\[\[kv_namespaces\]\][\s\S]*?binding\s*=\s*"RATELIMIT"/);
  assert.match(toml, /id\s*=\s*"52de5effcaf440459e67de5ab718b712"/);
  assert.doesNotMatch(toml, /XPOWERBANQ_RL/);
});
