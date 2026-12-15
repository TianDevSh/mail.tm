import test from 'node:test';
import assert from 'node:assert/strict';
import {
  mapHttpStatusToErrorCode,
  parseHydraCollection,
  extractSafeUpstreamErrorMessage,
} from './mailTmClient';
import { parseSseBuffer } from './realtimeService';
import { RequestRateLimiter } from './rateLimiter';

test('mapHttpStatusToErrorCode maps all documented Mail.tm status codes', () => {
  assert.equal(mapHttpStatusToErrorCode(400), 'BAD_REQUEST');
  assert.equal(mapHttpStatusToErrorCode(401), 'UNAUTHORIZED');
  assert.equal(mapHttpStatusToErrorCode(404), 'NOT_FOUND');
  assert.equal(mapHttpStatusToErrorCode(405), 'METHOD_NOT_ALLOWED');
  assert.equal(mapHttpStatusToErrorCode(418), 'TEAPOT');
  assert.equal(mapHttpStatusToErrorCode(422), 'UNPROCESSABLE');
  assert.equal(mapHttpStatusToErrorCode(429), 'RATE_LIMITED');
});

test('parseHydraCollection extracts hydra:member, hydra:totalItems, and hydra:view', () => {
  const parsed = parseHydraCollection<{ id: string }>(
    {
      'hydra:member': [{ id: 'm1' }, { id: 'm2' }],
      'hydra:totalItems': 42,
      'hydra:view': { 'hydra:next': '/messages?page=2' },
    },
    1
  );

  assert.equal(parsed.items.length, 2);
  assert.equal(parsed.totalItems, 42);
  assert.equal(parsed.view['hydra:next'], '/messages?page=2');
  assert.equal(parsed.page, 1);
});

test('extractSafeUpstreamErrorMessage redacts tokens and truncates safely', () => {
  const msg = extractSafeUpstreamErrorMessage({
    'hydra:description': 'Invalid credentials with Bearer secret.token.value',
  });
  assert.ok(msg);
  assert.equal(msg.includes('secret.token.value'), false);
  assert.equal(msg.includes('Bearer [REDACTED]'), true);
});

test('parseSseBuffer parses complete SSE events and preserves incomplete tail', () => {
  const chunk =
    ': keepalive\n\n' +
    'id: 101\n' +
    'event: update\n' +
    'data: {"used": 4096}\n\n' +
    'data: {"partial": ';

  const parsed = parseSseBuffer(chunk);
  assert.equal(parsed.events.length, 1);
  assert.equal(parsed.events[0].id, '101');
  assert.equal(parsed.events[0].event, 'update');
  assert.equal(parsed.events[0].data, '{"used": 4096}');
  assert.equal(parsed.remainder, 'data: {"partial": ');
});

test('RequestRateLimiter deduplicates identical concurrent GET calls', async () => {
  const limiter = new RequestRateLimiter({ minIntervalMs: 10, maxConcurrent: 2 });
  let calls = 0;

  const task = () =>
    new Promise<string>((resolve) => {
      calls += 1;
      setTimeout(() => resolve('ok'), 20);
    });

  const [a, b, c] = await Promise.all([
    limiter.schedule(task, 'GET:/domains?page=1'),
    limiter.schedule(task, 'GET:/domains?page=1'),
    limiter.schedule(task, 'GET:/domains?page=1'),
  ]);

  assert.equal(a, 'ok');
  assert.equal(b, 'ok');
  assert.equal(c, 'ok');
  assert.equal(calls, 1);
});
