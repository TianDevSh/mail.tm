import test from 'node:test';
import assert from 'node:assert/strict';
import { sanitizeEmailHtml, extractSafeLinks } from './sanitizeEmailHtml';

test('sanitizeEmailHtml strips scripts, iframes, forms, meta refresh, and inline handlers', () => {
  const dirty = [
    '<div><p onclick="alert(1)">Hello</p><script>evil()</script><iframe src="https://evil.test"></iframe><form action="/steal"><input /></form><meta http-equiv="refresh" content="0;url=https://evil.test"><a href="javascript:alert(2)">Bad</a></div>',
  ];

  const result = sanitizeEmailHtml(dirty, { allowRemoteImages: false });

  assert.equal(result.srcDoc.includes('<script'), false);
  assert.equal(result.srcDoc.includes('<iframe'), false);
  assert.equal(result.srcDoc.includes('<form'), false);
  assert.equal(result.srcDoc.includes('http-equiv="refresh"'), false);
  assert.equal(result.srcDoc.includes('onclick='), false);
  assert.equal(result.srcDoc.includes('javascript:'), false);
  assert.equal(result.srcDoc.includes('Hello'), true);
});

test('sanitizeEmailHtml blocks remote images by default and allows when toggled', () => {
  const html = ['<p>Hi <img src="https://tracker.example/pixel.png" /></p>'];

  const blocked = sanitizeEmailHtml(html, { allowRemoteImages: false });
  assert.equal(blocked.hasRemoteImages, true);
  assert.equal(blocked.srcDoc.includes('data-blocked-src="remote-image"'), true);
  assert.equal(blocked.srcDoc.includes('src="https://tracker.example/pixel.png"'), false);

  const allowed = sanitizeEmailHtml(html, { allowRemoteImages: true });
  assert.equal(allowed.hasRemoteImages, true);
  assert.equal(allowed.srcDoc.includes('src="https://tracker.example/pixel.png"'), true);
});

test('extractSafeLinks extracts deduplicated https links from html and plain text', () => {
  const links = extractSafeLinks(
    ['<a href="https://example.com/verify?token=1">Verify</a>'],
    'Visit https://example.com/verify?token=1 or https://docs.example.org/guide.'
  );
  assert.deepEqual(links, [
    'https://example.com/verify?token=1',
    'https://docs.example.org/guide',
  ]);
});
