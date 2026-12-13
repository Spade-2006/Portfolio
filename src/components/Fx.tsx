"use client";

import { useEffect, useRef, useState } from "react";
import { burstLeaves } from "@/components/SeasonFall";
import { isLite } from "@/lib/intro";

const EGG = "sakura";

/**
 * Site-wide small delights:
 * - an ink splash (and a few leaves) wherever you click
 * - a vermilion brush trail behind the cursor
 * - scroll-velocity skew published as --skew
 * - a back-to-top ring that fills with scroll progress
 * - a tab title that calls you back, a console note for developers
 * - type "sakura" anywhere for a storm of petals
 */
export default function Fx() {
  const trailRef = useRef<HTMLCanvasElement>(null);
  const ringRef = useRef<SVGCircleElement>(null);
  const topRef = useRef<HTMLAnchorElement>(null);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const fine = window.matchMedia("(pointer: fine)").matches;
    const lite = isLite();
    const root = document.documentElement;
    const cleanups: (() => void)[] = [];
    const on = <K extends keyof WindowEventMap>(type: K, fn: (e: WindowEventMap[K]) => void, opts?: AddEventListenerOptions) => {
      window.addEventListener(type, fn, opts);
      cleanups.push(() => window.removeEventListener(type, fn, opts));
    };

    // ---- Ink splash on click -------------------------------------------------
    if (!reduced) {
      on("pointerdown", (e) => {
        if (e.button !== 0) return;
        const splash = document.createElement("span");
        splash.className = "ink-splash";
        splash.style.left = `${e.clientX}px`;
        splash.style.top = `${e.clientY}px`;
        const dark = (e.target as HTMLElement).closest?.("[data-tone='dark'], .about, .work, .flyover");
        if (dark) splash.classList.add("on-dark");
        for (let i = 0; i < 9; i++) {
          const d = document.createElement("i");
          const a = (i / 9) * Math.PI * 2 + Math.random() * 0.5;
          const r = 22 + Math.random() * 34;
          d.style.setProperty("--x", `${Math.cos(a) * r}px`);
          d.style.setProperty("--y", `${Math.sin(a) * r}px`);
          d.style.setProperty("--s", `${0.4 + Math.random() * 0.9}`);
          splash.appendChild(d);
        }
        document.body.appendChild(splash);
        window.setTimeout(() => splash.remove(), 900);
        // Clicks on empty space shake a few leaves loose.
        if (!(e.target as HTMLElement).closest?.("a, button, input, canvas, [data-cursor]")) {
          burstLeaves(e.clientX, e.clientY, 5);
        }
      });
    }

    // ---- Brush trail ---------------------------------------------------------
    const canvas = trailRef.current;
    let raf = 0;
    if (canvas && fine && !reduced && !lite) {
      const ctx = canvas.getContext("2d")!;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const size = () => {
        canvas.width = window.innerWidth * dpr;
        canvas.height = window.innerHeight * dpr;
      };
      size();
      on("resize", size);
      const pts: { x: number; y: number; t: number }[] = [];
      on("pointermove", (e) => pts.push({ x: e.clientX, y: e.clientY, t: performance.now() }), { passive: true });
      const draw = () => {
        raf = requestAnimationFrame(draw);
        const now = performance.now();
        while (pts.length && now - pts[0].t > 420) pts.shift();
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        if (pts.length < 2) return;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        for (let i = 1; i < pts.length; i++) {
          const a = pts[i - 1], b = pts[i];
          const life = 1 - (now - b.t) / 420;
          const speed = Math.min(Math.hypot(b.x - a.x, b.y - a.y), 60);
          // Brushes go thin when fast, fat when slow, and taper at the tail.
          ctx.lineWidth = Math.max(0.6, (7 - speed * 0.09) * life);
          ctx.strokeStyle = `rgba(212, 70, 42, ${0.55 * life})`;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
      };
      draw();
    }

    // ---- Scroll: velocity skew + back-to-top ring -----------------------------
    let lastY = window.scrollY;
    let skew = 0;
    let sraf = 0;
    const CIRC = 2 * Math.PI * 20;
    const loop = () => {
      sraf = requestAnimationFrame(loop);
      const y = window.scrollY;
      const v = y - lastY;
      lastY = y;
      const target = reduced ? 0 : Math.max(-6, Math.min(6, v * 0.12));
      skew += (target - skew) * 0.12;
      if (Math.abs(skew) < 0.01) skew = 0;
      root.style.setProperty("--skew", `${skew.toFixed(2)}deg`);
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const p = max > 0 ? y / max : 0;
      if (ringRef.current) ringRef.current.style.strokeDashoffset = String(CIRC * (1 - p));
      topRef.current?.classList.toggle("is-on", y > window.innerHeight * 1.5);
    };
    loop();

    // ---- Tab title -------------------------------------------------------------
    const title = document.title;
    const onVis = () => {
      document.title = document.hidden ? "戻ってきて… · come back ✿" : title;
    };
    document.addEventListener("visibilitychange", onVis);
    cleanups.push(() => document.removeEventListener("visibilitychange", onVis));

    // ---- Easter egg ------------------------------------------------------------
    let typed = "";
    let toastTimer = 0;
    on("keydown", (e) => {
      if ((e.target as HTMLElement).closest?.("input, textarea, [contenteditable]")) return;
      if (e.key.length !== 1) return;
      typed = (typed + e.key.toLowerCase()).slice(-EGG.length);
      if (typed !== EGG) return;
      typed = "";
      const w = window.innerWidth;
      for (let i = 0; i < 6; i++) {
        window.setTimeout(() => burstLeaves(w * (0.1 + Math.random() * 0.8), window.innerHeight * (0.2 + Math.random() * 0.5), 22, "sakura"), i * 140);
      }
      setToast("春が来た — spring is here ✿");
      window.clearTimeout(toastTimer);
      toastTimer = window.setTimeout(() => setToast(null), 2600);
    });
    cleanups.push(() => window.clearTimeout(toastTimer));

    // ---- A note for whoever opens devtools -------------------------------------
    if (!(window as unknown as { __hi?: boolean }).__hi) {
      (window as unknown as { __hi?: boolean }).__hi = true;
      console.log(
        "%c侍 %cSatyansh Acharya%c\nBackend & systems · CSE @ LPU\nYou opened devtools — you're my kind of person.\nType \"sakura\" anywhere on the page. Then email me: acharyasatyansh@gmail.com",
        "font: 700 28px serif; color: #d4462a",
        "font: 700 18px serif; color: #efe9df; background:#0d0c0b; padding:2px 8px",
        "font: 12px monospace; color: #8a8178",
      );
    }

    return () => {
      cancelAnimationFrame(raf);
      cancelAnimationFrame(sraf);
      document.title = title;
      cleanups.forEach((f) => f());
    };
  }, []);

  return (
    <>
      <canvas ref={trailRef} className="brush-trail" aria-hidden="true" />
      <a ref={topRef} href="#top" className="to-top" aria-label="Back to top" data-magnetic>
        <svg viewBox="0 0 48 48" aria-hidden="true">
          <circle cx="24" cy="24" r="20" className="to-top-track" />
          <circle ref={ringRef} cx="24" cy="24" r="20" className="to-top-ring" />
        </svg>
        <span aria-hidden="true">↑</span>
      </a>
      <div className={`egg-toast${toast ? " is-on" : ""}`} role="status" lang="ja">
        {toast}
      </div>
    </>
  );
}
