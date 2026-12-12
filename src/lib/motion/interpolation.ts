export function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

export function lerp(start: number, end: number, factor: number): number {
  return start + (end - start) * factor;
}

/**
 * Frame-rate independent exponential smoothing (damping).
 * Produces consistent inertia across 60Hz, 120Hz, and 144Hz refresh rates.
 */
export function damp(
  current: number,
  target: number,
  lambda: number,
  dt: number
): number {
  return lerp(current, target, 1 - Math.exp(-lambda * dt));
}

export function mapRange(
  value: number,
  inMin: number,
  inMax: number,
  outMin: number,
  outMax: number
): number {
  if (inMax === inMin) return outMin;
  const progress = clamp((value - inMin) / (inMax - inMin), 0, 1);
  return outMin + (outMax - outMin) * progress;
}

export interface MagneticOffsetResult {
  x: number;
  y: number;
  normX: number;
  normY: number;
}

/**
 * Calculates clamped magnetic attraction relative to an element's center.
 */
export function computeMagneticOffset(
  pointerX: number,
  pointerY: number,
  rect: DOMRect,
  strength: number,
  maxOffset: number
): MagneticOffsetResult {
  if (rect.width === 0 || rect.height === 0) {
    return { x: 0, y: 0, normX: 0, normY: 0 };
  }

  const centerX = rect.left + rect.width / 2;
  const centerY = rect.top + rect.height / 2;
  const dx = pointerX - centerX;
  const dy = pointerY - centerY;

  const x = clamp(dx * strength, -maxOffset, maxOffset);
  const y = clamp(dy * strength, -maxOffset, maxOffset);

  return {
    x,
    y,
    normX: clamp(dx / (rect.width / 2), -1, 1),
    normY: clamp(dy / (rect.height / 2), -1, 1),
  };
}
