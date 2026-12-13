"use client";

import { useEffect, useRef } from "react";

/*
 * An ink-drop cursor: a dot that follows exactly and a ring that trails it.
 * Over links and buttons the ring swells (with an optional label from
 * data-cursor). Elements marked [data-magnetic] lean toward the pointer.
 * Also publishes the pointer position as --mx / --my (-1..1) on <html> so
 * CSS can parallax things. Fine pointers only.
 */
export default function Cursor() {
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const html = document.documentElement;
    const dot = dotRef.current!;
    const ring = ringRef.current!;
    const label = labelRef.current!;
    html.classList.add("has-cursor");

    let x = -100, y = -100, rx = -100, ry = -100;
    let shown = false;
    let magnet: HTMLElement | null = null;

    const onMove = (e: PointerEvent) => {
      x = e.clientX;
      y = e.clientY;
      if (!shown) {
        shown = true;
        rx = x;
        ry = y;
        html.classList.add("cursor-on");
      }
      html.style.setProperty("--mx", ((x / window.innerWidth) * 2 - 1).toFixed(3));
      html.style.setProperty("--my", ((y / window.innerHeight) * 2 - 1).toFixed(3));

      const t = (e.target as HTMLElement | null)?.closest<HTMLElement>("a, button, [data-cursor], .chip, .ema");
      ring.classList.toggle("is-hover", !!t);
      const text = t?.dataset.cursor ?? "";
      if (label.textContent !== text) label.textContent = text;
      ring.classList.toggle("has-label", !!text);

      const m = (e.target as HTMLElement | null)?.closest<HTMLElement>("[data-magnetic]") ?? null;
      if (magnet && magnet !== m) magnet.style.transform = "";
      magnet = m;
      if (m && !reduced) {
        const r = m.getBoundingClientRect();
        const dx = x - (r.left + r.width / 2);
        const dy = y - (r.top + r.height / 2);
        m.style.transform = `translate(${dx * 0.25}px, ${dy * 0.35}px)`;
      }
    };
    const onLeave = () => html.classList.remove("cursor-on");
    const onEnter = () => shown && html.classList.add("cursor-on");
    const onDown = () => ring.classList.add("is-down");
    const onUp = () => ring.classList.remove("is-down");

    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerleave", onLeave);
    document.addEventListener("pointerenter", onEnter);
    window.addEventListener("pointerdown", onDown);
    window.addEventListener("pointerup", onUp);

    let raf = 0;
    const tick = () => {
      raf = requestAnimationFrame(tick);
      rx += (x - rx) * 0.18;
      ry += (y - ry) * 0.18;
      dot.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      ring.style.transform = `translate3d(${rx}px, ${ry}px, 0)`;
    };
    tick();

    return () => {
      cancelAnimationFrame(raf);
      html.classList.remove("has-cursor", "cursor-on");
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", onLeave);
      document.removeEventListener("pointerenter", onEnter);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
    };
  }, []);

  return (
    <>
      <div ref={ringRef} className="cursor-ring" aria-hidden="true">
        <span ref={labelRef} className="mono" />
      </div>
      <div ref={dotRef} className="cursor-dot" aria-hidden="true" />
    </>
  );
}
