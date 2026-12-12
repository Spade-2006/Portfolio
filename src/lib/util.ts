export const PAPER: [number, number, number] = [239, 233, 223];
export const INK: [number, number, number] = [13, 12, 11];

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));

export const smoothstep = (a: number, b: number, v: number) => {
  const t = clamp((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};

export const mixColor = (a: [number, number, number], b: [number, number, number], t: number) =>
  `rgb(${Math.round(a[0] + (b[0] - a[0]) * t)}, ${Math.round(a[1] + (b[1] - a[1]) * t)}, ${Math.round(
    a[2] + (b[2] - a[2]) * t,
  )})`;

/** 0 when the section's top reaches the top of the viewport, 1 when its bottom reaches the bottom. */
export const sectionProgress = (el: HTMLElement) => {
  const r = el.getBoundingClientRect();
  const total = r.height - window.innerHeight;
  return total <= 0 ? 0 : clamp(-r.top / total);
};

export const isWebGLAvailable = () => {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
};
