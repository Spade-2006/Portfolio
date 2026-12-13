const GLYPHS = "ABCDEFGHJKLMNPQRSTUVWXYZ0123456789#%&*+=<>/\\{}[]";
const running = new WeakMap<HTMLElement, number>();

/**
 * Decode effect: characters cycle through random glyphs and lock into place
 * left to right. The final text is kept in data-text so it can replay.
 */
export function scramble(el: HTMLElement, duration = 700) {
  const final = el.dataset.text ?? el.textContent ?? "";
  el.dataset.text = final;
  cancelAnimationFrame(running.get(el) ?? 0);
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    el.textContent = final;
    return;
  }
  const lockAt = Array.from(final, (_, i) => (i / final.length) * duration * 0.65 + Math.random() * duration * 0.35);
  const t0 = performance.now();
  let lastSwap = 0;
  const tick = (now: number) => {
    const t = now - t0;
    if (t - lastSwap > 45 || t >= duration) {
      lastSwap = t;
      let out = "";
      for (let i = 0; i < final.length; i++) {
        const c = final[i];
        out += c === " " || t >= lockAt[i] ? c : GLYPHS[(Math.random() * GLYPHS.length) | 0];
      }
      el.textContent = out;
    }
    if (t < duration) running.set(el, requestAnimationFrame(tick));
    else el.textContent = final;
  };
  running.set(el, requestAnimationFrame(tick));
}
