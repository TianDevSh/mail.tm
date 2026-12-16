import test from 'node:test';
import assert from 'node:assert/strict';
import { buildSmoothSvgPath } from './motion';

test('buildSmoothSvgPath handles empty, single, two, and multiple points', () => {
  assert.equal(buildSmoothSvgPath([]), '');
  assert.equal(buildSmoothSvgPath([{ x: 0, y: 10 }]), 'M 0.0 10.0');
  assert.equal(
    buildSmoothSvgPath([
      { x: 0, y: 10 },
      { x: 100, y: 20 },
    ]),
    'M 0.0 10.0 L 100.0 20.0'
  );

  const smooth = buildSmoothSvgPath([
    { x: 0, y: 40 },
    { x: 90, y: 10 },
    { x: 180, y: 30 },
  ]);
  assert.equal(smooth.startsWith('M 0.0 40.0 C '), true);
  assert.equal(smooth.endsWith('180.0 30.0'), true);
});
