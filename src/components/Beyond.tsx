"use client";

import { useEffect, useRef } from "react";
import { beyond } from "@/data/content";
import { clamp, sectionProgress } from "@/lib/util";

/*
 * 余暇 — off the clock. Interests hang as ema (shrine wish plaques) from one
 * long rope. The section pins while you scroll and the rope slides past
 * sideways; the rope sags between pins and wobbles with speed, and each
 * plaque swings on its cord. The cursor knocks plaques as it passes.
 */
export default function Beyond() {
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLUListElement>(null);
  const ropeRef = useRef<SVGPathElement>(null);
  const ropeSvgRef = useRef<SVGSVGElement>(null);
  const countRef = useRef<HTMLSpanElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const emaRefs = useRef<(HTMLLIElement | null)[]>([]);

  useEffect(() => {
    const section = sectionRef.current!;
    const track = trackRef.current!;
    const rope = ropeRef.current!;
    const ropeSvg = ropeSvgRef.current!;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const plaques = emaRefs.current.filter(Boolean) as HTMLLIElement[];
    const state = plaques.map((_, i) => ({ a: 0, v: 0, phase: i * 1.7 }));

    // Pin positions along the track (centre of each plaque), in track pixels.
    let pins: number[] = [];
    let trackW = 0;
    const measure = () => {
      pins = plaques.map((p) => p.offsetLeft + p.offsetWidth / 2);
      trackW = track.scrollWidth;
      ropeSvg.setAttribute("viewBox", `0 0 ${trackW} 80`);
      ropeSvg.style.width = `${trackW}px`;
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(track);

    const onEnter = plaques.map((el, i) => (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      state[i].v += (e.clientX < r.left + r.width / 2 ? 1 : -1) * 0.9;
    });
    plaques.forEach((el, i) => el.addEventListener("pointerenter", onEnter[i]));

    let visible = false;
    const io = new IntersectionObserver(([en]) => (visible = en.isIntersecting), { rootMargin: "100px" });
    io.observe(section);

    let x = 0;
    let lastX = 0;
    let sag = 18;
    let sagV = 0;
    let last = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      const dt = Math.min(50, now - last) / 16.667;
      last = now;
      if (!visible) return;

      const p = sectionProgress(section);
      const max = Math.max(0, trackW - window.innerWidth);
      const target = p * max;
      x += (target - x) * (reduced ? 1 : Math.min(1, 0.14 * dt));
      track.style.transform = `translate3d(${-x}px, 0, 0)`;
      ropeSvg.style.transform = `translate3d(${-x}px, 0, 0)`;
      const vx = x - lastX;
      lastX = x;

      // which plaque is nearest the middle of the screen
      const mid = x + window.innerWidth / 2;
      let near = 0;
      pins.forEach((px, i) => {
        if (Math.abs(px - mid) < Math.abs(pins[near] - mid)) near = i;
      });
      if (countRef.current) {
        const txt = `${String(near + 1).padStart(2, "0")} / ${String(plaques.length).padStart(2, "0")}`;
        if (countRef.current.textContent !== txt) countRef.current.textContent = txt;
      }
      if (barRef.current) barRef.current.style.transform = `scaleX(${clamp(p)})`;

      // Rope: a spring-damped sag that deepens and wobbles with speed.
      const sagTarget = 16 + Math.min(Math.abs(vx) * 1.4, 22);
      sagV += ((sagTarget - sag) * 0.08 - sagV * 0.12) * dt;
      sag += sagV * dt;
      // Pinned at y=10 above each plaque; the free ends droop a little lower.
      const endY = 10 + sag * 0.6;
      const xs = [0, ...pins, trackW];
      const ys = xs.map((_, i) => (i === 0 || i === xs.length - 1 ? endY : 10));
      let d = `M0 ${endY.toFixed(1)}`;
      for (let i = 1; i < xs.length; i++) {
        const cx = (xs[i - 1] + xs[i]) / 2;
        const cy = Math.max(ys[i - 1], ys[i]) + sag * 2;
        d += ` Q${cx.toFixed(1)} ${cy.toFixed(1)} ${xs[i].toFixed(1)} ${ys[i].toFixed(1)}`;
      }
      rope.setAttribute("d", d);

      if (reduced) return;
      state.forEach((s, i) => {
        const breeze = Math.sin(now / 1000 * 0.9 + s.phase) * 0.012;
        s.v += (-s.a * 0.035 + breeze - clamp(vx, -40, 40) * 0.012) * dt;
        s.v *= Math.pow(0.95, dt);
        s.a += s.v * dt;
        plaques[i].style.setProperty("--swing", `${(s.a * 9).toFixed(3)}deg`);
      });
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      plaques.forEach((el, i) => el.removeEventListener("pointerenter", onEnter[i]));
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      className="beyond"
      id="beyond"
      aria-label="Outside tech"
      data-tone="light"
      style={{ "--count": beyond.length } as React.CSSProperties}
    >
      <div className="beyond-sticky">
        <header className="beyond-head">
          <div>
            <p className="mono kicker" data-reveal>
              <span lang="ja">余暇</span> — Off the clock
            </p>
            <h2 className="section-title" data-reveal="lines">
              <span className="line" style={{ "--d": "0.08s" } as React.CSSProperties}>
                <span>When I&apos;m not</span>
              </span>
              <span className="line" style={{ "--d": "0.16s" } as React.CSSProperties}>
                <span>
                  writing <em>code</em>.
                </span>
              </span>
            </h2>
          </div>
          <div className="beyond-meta mono" data-reveal style={{ "--d": "0.3s" } as React.CSSProperties}>
            <span ref={countRef}>01 / {String(beyond.length).padStart(2, "0")}</span>
            <div className="beyond-bar">
              <div ref={barRef} />
            </div>
            <span className="beyond-hint">scroll to walk the rope →</span>
          </div>
        </header>

        <div className="beyond-rack">
          <svg ref={ropeSvgRef} className="beyond-rope" height="80" preserveAspectRatio="none" aria-hidden="true">
            <defs>
              <pattern id="twist" width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(60)">
                <rect width="12" height="12" fill="#b8321f" />
                <rect width="4" height="12" fill="#8e2414" />
              </pattern>
            </defs>
            <path ref={ropeRef} d="M0 10" fill="none" stroke="url(#twist)" strokeWidth="9" strokeLinecap="round" />
          </svg>
          <ul ref={trackRef} className="beyond-ema">
            {beyond.map((b, i) => (
              <li
                key={b.title}
                ref={(el) => {
                  emaRefs.current[i] = el;
                }}
                className="ema"
                style={{ "--tilt": `${(i % 2 ? 1 : -1) * (1.5 + (i % 3))}deg`, "--drop": `${(i % 3) * 18}px` } as React.CSSProperties}
              >
                <div className="ema-hang">
                  <span className="ema-cord" aria-hidden="true" />
                  <div className="ema-board">
                    <span className="ema-no mono">{String(i + 1).padStart(2, "0")}</span>
                    <span className="ema-kanji" lang="ja" aria-hidden="true">{b.kanji}</span>
                    <h3>{b.title}</h3>
                    <p>{b.line}</p>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
