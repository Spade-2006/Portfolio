"use client";

import { useEffect, useRef, useState } from "react";
import { isIntroDone, markIntroDone } from "@/lib/intro";
import Signature from "@/components/Signature";

/*
 * Opening: an ink-black screen, a brush ensō drawn in vermilion around 道
 * ("the path"), a fountain pen writes the name in cursive, a hanko seal
 * stamps it, a terminal answers `whoami`, and the screen slides open like
 * shoji doors onto spring. Plays once per session; any key, click or scroll
 * skips it.
 */

const SIGN_AT = 650; // ms: pen starts writing
const SIGN_FOR = 1400;
const OPEN_AT = 3100; // ms: shoji doors start sliding
const OPEN_FOR = 1250;

// Deterministic "random" so server and client markup match.
const petals = Array.from({ length: 16 }, (_, i) => {
  const r = (n: number) => ((Math.sin(i * 12.9898 + n * 78.233) * 43758.5453) % 1 + 1) % 1;
  return {
    left: `${(r(1) * 100).toFixed(1)}%`,
    delay: `${(r(2) * 3).toFixed(2)}s`,
    dur: `${(5 + r(3) * 3).toFixed(2)}s`,
    size: `${(8 + r(4) * 9).toFixed(1)}px`,
    drift: `${(40 + r(5) * 120).toFixed(0)}px`,
  };
});

const WHOAMI = "backend & systems engineer · CSE @ LPU";

export default function Intro() {
  const [mounted, setMounted] = useState(true);
  const [writing, setWriting] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const skipRef = useRef<() => void>(() => {});

  useEffect(() => {
    // Repeat visit / reduced motion: CSS already hides the overlay.
    if (isIntroDone()) return;
    const el = ref.current!;
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";
    window.scrollTo(0, 0);

    const timers: number[] = [];
    let opened = false;
    const open = (fast: boolean) => {
      if (opened) return;
      opened = true;
      timers.forEach(clearTimeout);
      el.classList.add("is-opening");
      if (fast) el.classList.add("is-fast");
      // Let the doors start moving before the hero text begins to rise.
      timers.push(window.setTimeout(markIntroDone, fast ? 50 : 250));
      timers.push(window.setTimeout(() => setMounted(false), fast ? 700 : OPEN_FOR));
    };

    el.classList.add("is-playing");
    timers.push(window.setTimeout(() => setWriting(true), SIGN_AT));
    timers.push(window.setTimeout(() => open(false), OPEN_AT));

    const skip = () => open(true);
    skipRef.current = skip;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Tab") return;
      skip();
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("wheel", skip, { passive: true });
    window.addEventListener("touchmove", skip, { passive: true });

    return () => {
      timers.forEach(clearTimeout);
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("wheel", skip);
      window.removeEventListener("touchmove", skip);
    };
  }, []);

  if (!mounted) return null;

  return (
    <div ref={ref} className="intro" aria-hidden="true" onClick={() => skipRef.current()}>
      <div className="intro-door left" />
      <div className="intro-door right" />

      <div className="intro-petals">
        {petals.map((p, i) => (
          <i
            key={i}
            style={
              {
                left: p.left,
                "--delay": p.delay,
                "--dur": p.dur,
                "--size": p.size,
                "--drift": p.drift,
              } as React.CSSProperties
            }
          />
        ))}
      </div>

      <div className="intro-stage">
        <p className="intro-season mono">
          <span lang="ja">春</span> spring <b>→</b> <span lang="ja">秋</span> autumn
        </p>

        <div className="intro-mark">
          <svg className="intro-enso" viewBox="0 0 200 200">
            <defs>
              <filter id="brush" x="-10%" y="-10%" width="120%" height="120%">
                <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="7" />
                <feDisplacementMap in="SourceGraphic" scale="5" />
              </filter>
            </defs>
            <path className="stroke main" pathLength={1} d="M145 46.4 A70 70 0 1 1 118.1 32.4" filter="url(#brush)" />
            <path className="stroke dry" pathLength={1} d="M143 50 A66 66 0 1 1 116 37" filter="url(#brush)" />
          </svg>
          <span className="intro-kanji" lang="ja">道</span>
        </div>

        <div className="intro-sign">
          <Signature start={writing} duration={SIGN_FOR} />
          <span className="intro-seal" lang="ja">サ</span>
        </div>

        <p className="intro-term mono">
          <span className="prompt">~ $</span>{" "}
          <span className="type cmd" style={{ "--n": 6 } as React.CSSProperties}>whoami</span>
          <br />
          <span className="type out" style={{ "--n": WHOAMI.length } as React.CSSProperties}>{WHOAMI}</span>
          <i className="caret" />
        </p>
      </div>

      <span className="intro-skip mono">click or scroll to skip</span>
    </div>
  );
}
