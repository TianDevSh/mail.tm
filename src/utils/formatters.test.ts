import test from 'node:test';
import assert from 'node:assert/strict';
import {
  formatBytes,
  sanitizeUsernameInput,
  computeSessionStats,
  redactSensitiveText,
} from './formatters';

test('formatBytes formats byte sizes cleanly', () => {
  assert.equal(formatBytes(0), '0 B');
  assert.equal(formatBytes(512), '512 B');
  assert.equal(formatBytes(2048), '2.00 KB');
  assert.equal(formatBytes(15 * 1024), '15.0 KB');
  assert.equal(formatBytes(40 * 1024 * 1024), '40.0 MB');
});

test('sanitizeUsernameInput normalizes and strips disallowed characters', () => {
  assert.equal(sanitizeUsernameInput('  Sinta.Kilat+Test! '), 'sinta.kilattest');
  assert.equal(sanitizeUsernameInput('user_12-ab'), 'user_12-ab');
});

test('computeSessionStats computes read, unread, size, and quota percentage accurately', () => {
  const stats = computeSessionStats(
    [
      {
        id: '1',
        accountId: 'a1',
        from: { address: 'a@b.com' },
        to: [{ address: 'me@b.com' }],
        seen: false,
        hasAttachments: true,
        size: 1000,
      },
      {
        id: '2',
        accountId: 'a1',
        from: { address: 'c@b.com' },
        to: [{ address: 'me@b.com' }],
        seen: true,
        hasAttachments: false,
        size: 2500,
      },
    ],
    10000,
    2500
  );

  assert.equal(stats.loadedCount, 2);
  assert.equal(stats.unreadOnPage, 1);
  assert.equal(stats.readOnPage, 1);
  assert.equal(stats.totalLoadedSize, 3500);
  assert.equal(stats.attachmentMessagesCount, 1);
  assert.equal(stats.quotaPct, 25);
});

test('redactSensitiveText scrubs Bearer tokens and JSON secrets', () => {
  const raw = 'Authorization: Bearer eyJhbGciOiJIUzI1NiJ9.abc.def {"password":"secret123"}';
  const safe = redactSensitiveText(raw);
  assert.equal(safe.includes('eyJhbGciOiJIUzI1NiJ9'), false);
  assert.equal(safe.includes('secret123'), false);
  assert.equal(safe.includes('[REDACTED]'), true);
});
