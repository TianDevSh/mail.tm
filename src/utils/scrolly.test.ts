import test from 'node:test';
import assert from 'node:assert/strict';
import { clamp01, computeActiveStep, computeStepLocalProgress } from './scrolly';

test('clamp01 constrains out-of-range and non-finite values', () => {
  assert.equal(clamp01(-0.5), 0);
  assert.equal(clamp01(0.42), 0.42);
  assert.equal(clamp01(2.5), 1);
  assert.equal(clamp01(Number.NaN), 0);
  assert.equal(clamp01(Number.POSITIVE_INFINITY), 0);
});

test('computeActiveStep maps normalized scroll progress cleanly across chapters', () => {
  assert.equal(computeActiveStep(0, 4), 0);
  assert.equal(computeActiveStep(0.24, 4), 0);
  assert.equal(computeActiveStep(0.25, 4), 1);
  assert.equal(computeActiveStep(0.51, 4), 2);
  assert.equal(computeActiveStep(0.76, 4), 3);
  assert.equal(computeActiveStep(1, 4), 3);
  assert.equal(computeActiveStep(1.4, 4), 3);
  assert.equal(computeActiveStep(-0.2, 4), 0);
  assert.equal(computeActiveStep(0.5, 1), 0);
  assert.equal(computeActiveStep(0.5, 0), 0);
});

test('computeStepLocalProgress returns normalized progress inside a single chapter slice', () => {
  assert.equal(computeStepLocalProgress(0.0, 1, 4), 0);
  assert.equal(computeStepLocalProgress(0.25, 1, 4), 0);
  assert.ok(Math.abs(computeStepLocalProgress(0.375, 1, 4) - 0.5) < 1e-9);
  assert.equal(computeStepLocalProgress(0.5, 1, 4), 1);
  assert.equal(computeStepLocalProgress(0.9, 1, 4), 1);
});
