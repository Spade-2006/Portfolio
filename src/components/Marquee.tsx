"use client";

import { useEffect, useRef } from "react";

const TOP = ["Backend", "侍", "Systems", "道", "DSA", "技", "800+ LeetCode", "動", "TypeScript", "C++", "律", "Node.js"];
const BOTTOM = ["Reading", "読", "Writing", "書", "Poetry", "詩", "Gym", "鍛", "Sports", "競", "Sketching", "描", "Games", "遊", "Music", "音"];

/**
 * Two crossing bands of text. They drift on their own, speed up with scroll
 * velocity, flip direction when you scroll up, and skew with the speed.
 */
export default function Marquee() {
  const sectionRef = useRef<HTMLElement>(null);
  const trackRefs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const tracks = trackRefs.current.filter(Boolean) as HTMLDivElement[];
    const offset = [0, 0];
    let lastY = window.scrollY;
    let speed = 1;
    let visible = false;
    const io = new IntersectionObserver(([en]) => (visible = en.isIntersecting), { rootMargin: "200px" });
    io.observe(sectionRef.current!);

    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      const dt = Math.min(50, now - last) / 16.667;
      last = now;
      const vel = window.scrollY - lastY;
      lastY = window.scrollY;
      if (!visible) return;
      const target = (vel >= 0 ? 1 : -1) * (1 + Math.min(Math.abs(vel) * 0.35, 14));
      speed += (target - speed) * 0.08 * dt;
      tracks.forEach((t, i) => {
        const half = t.scrollWidth / 2;
        offset[i] = (offset[i] + speed * (i ? -0.9 : 1.1) * dt + half) % half;
        const skew = Math.max(-10, Math.min(10, speed * 0.7));
        t.style.transform = `translate3d(${-offset[i]}px, 0, 0) skewX(${(i ? skew : -skew).toFixed(2)}deg)`;
      });
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
    };
  }, []);

  const band = (words: string[], i: number) => (
    <div className={`marquee-band band-${i}`}>
      <div
        className="marquee-track"
        ref={(el) => {
          trackRefs.current[i] = el;
        }}
      >
        {[...words, ...words, ...words, ...words].map((w, k) => (
          <span key={k} className={/[぀-鿿]/.test(w) ? "kanji" : undefined} lang={/[぀-鿿]/.test(w) ? "ja" : undefined}>
            {w}
          </span>
        ))}
      </div>
    </div>
  );

  return (
    <section ref={sectionRef} className="marquee" aria-hidden="true" data-tone="light">
      {band(TOP, 0)}
      {band(BOTTOM, 1)}
    </section>
  );
}
