/**
 * Pure scroll-progress math helpers for the KilatPos scrollytelling stage.
 */

export function clamp01(value: number): number {
  if (!Number.isFinite(value)) return 0;
  if (value <= 0) return 0;
  if (value >= 1) return 1;
  return value;
}

/**
 * Maps normalized scroll progress [0, 1] onto a discrete step index [0, totalSteps - 1].
 */
export function computeActiveStep(progress: number, totalSteps: number): number {
  if (!Number.isFinite(totalSteps) || totalSteps <= 1) return 0;
  const clamped = clamp01(progress);
  const count = Math.floor(totalSteps);
  if (clamped >= 1) return count - 1;
  return Math.min(count - 1, Math.max(0, Math.floor(clamped * count)));
}

/**
 * Maps normalized scroll progress [0, 1] into [0, 1] progress within a single chapter slice.
 */
export function computeStepLocalProgress(
  progress: number,
  stepIndex: number,
  totalSteps: number
): number {
  if (!Number.isFinite(totalSteps) || totalSteps <= 1) return clamp01(progress);
  const count = Math.floor(totalSteps);
  const slice = 1 / count;
  const start = stepIndex * slice;
  return clamp01((clamp01(progress) - start) / slice);
}
