"use client";

import { useEffect, useRef } from "react";
import { clamp, smoothstep } from "@/lib/util";
import { isLite, onIntroDone } from "@/lib/intro";

/*
 * The story runs from spring into autumn. Sakura petals drift over the
 * daylight hero; walking the torii path into the night, they give way to
 * falling momiji (maple) that stay through the work and contact sections.
 * Leaves react to the cursor and to scroll speed.
 */

type Kind = 0 | 1; // 0 sakura, 1 maple
/** Dispatch on window with detail {x, y, n?} to throw a handful of leaves from a point. */
export const BURST_EVENT = "season:burst";
export const burstLeaves = (x: number, y: number, n = 24, kind?: "sakura" | "maple") =>
  window.dispatchEvent(new CustomEvent(BURST_EVENT, { detail: { x, y, n, kind } }));

type Flake = {
  x: number;
  y: number;
  vy: number;
  size: number;
  depth: number;
  sway: number;
  swayAmp: number;
  rot: number;
  vrot: number;
  flip: number;
  vflip: number;
  kind: Kind;
  tint: number;
  alpha: number;
  dying: boolean;
  pushX: number;
  pushY: number;
  /** fades while passing over text marked [data-calm] */
  dim: number;
  /** extra leaf from a burst: removed, not recycled, when it leaves the screen */
  burst?: boolean;
};

const SPRITE = 96;
const SAKURA_TINTS = ["#f6c7cc", "#f2b3bb", "#fbe3e4"];
const MAPLE_TINTS = ["#c8361f", "#d4462a", "#e2702b", "#d99a2f", "#a52a1a"];

function sakuraSprite(fill: string) {
  const c = document.createElement("canvas");
  c.width = c.height = SPRITE;
  const g = c.getContext("2d")!;
  const s = SPRITE * 0.86;
  g.translate(SPRITE / 2, SPRITE / 2);
  g.beginPath();
  g.moveTo(0, s * 0.5);
  g.bezierCurveTo(s * 0.5, s * 0.22, s * 0.42, -s * 0.4, s * 0.13, -s * 0.48);
  g.lineTo(0, -s * 0.34);
  g.lineTo(-s * 0.13, -s * 0.48);
  g.bezierCurveTo(-s * 0.42, -s * 0.4, -s * 0.5, s * 0.22, 0, s * 0.5);
  g.closePath();
  const grad = g.createLinearGradient(0, s * 0.5, 0, -s * 0.5);
  grad.addColorStop(0, "#fff4f4");
  grad.addColorStop(0.35, fill);
  grad.addColorStop(1, fill);
  g.fillStyle = grad;
  g.fill();
  g.strokeStyle = "rgba(200,110,120,0.35)";
  g.lineWidth = 1.2;
  g.beginPath();
  g.moveTo(0, s * 0.42);
  g.lineTo(0, -s * 0.2);
  g.stroke();
  return c;
}

function mapleSprite(fill: string) {
  const c = document.createElement("canvas");
  c.width = c.height = SPRITE;
  const g = c.getContext("2d")!;
  const R = SPRITE * 0.46;
  g.translate(SPRITE / 2, SPRITE / 2 - R * 0.08);
  const deg = Math.PI / 180;
  // Seven lobes fanned around the top, longest in the middle (Japanese maple).
  const lobes = [-3, -2, -1, 0, 1, 2, 3].map((k) => ({
    a: (-90 + k * 42) * deg,
    len: [1, 0.93, 0.8, 0.58][Math.abs(k)],
  }));
  const pt = (a: number, r: number): [number, number] => [Math.cos(a) * r * R, Math.sin(a) * r * R];
  g.beginPath();
  const stemA = 90 * deg;
  g.moveTo(...pt(stemA - 0.25, 0.16));
  lobes.forEach(({ a, len }, i) => {
    const prevA = i === 0 ? a - 30 * deg : (a + lobes[i - 1].a) / 2;
    const nextA = i === lobes.length - 1 ? a + 30 * deg : (a + lobes[i + 1].a) / 2;
    if (i === 0) g.lineTo(...pt(prevA, 0.3));
    g.quadraticCurveTo(...pt(a - 9 * deg, len * 0.6), ...pt(a, len));
    g.quadraticCurveTo(...pt(a + 9 * deg, len * 0.6), ...pt(nextA, i === lobes.length - 1 ? 0.3 : 0.34));
  });
  g.lineTo(...pt(stemA + 0.25, 0.16));
  g.closePath();
  const grad = g.createRadialGradient(0, 0, 0, 0, 0, R);
  grad.addColorStop(0, fill);
  grad.addColorStop(1, shade(fill, -0.18));
  g.fillStyle = grad;
  g.fill();
  // veins + stem
  g.strokeStyle = "rgba(60,15,5,0.35)";
  g.lineWidth = 1.1;
  lobes.forEach(({ a, len }) => {
    g.beginPath();
    g.moveTo(0, 0);
    g.lineTo(...pt(a, len * 0.82));
    g.stroke();
  });
  g.lineWidth = 1.8;
  g.beginPath();
  g.moveTo(0, 0);
  g.quadraticCurveTo(R * 0.06, R * 0.4, R * 0.02, R * 0.62);
  g.stroke();
  return c;
}

function shade(hex: string, amt: number) {
  const n = parseInt(hex.slice(1), 16);
  const f = (v: number) => Math.round(clamp(v + v * amt, 0, 255));
  return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`;
}

export default function SeasonFall() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const badgeRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext("2d")!;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const sprites: HTMLCanvasElement[][] = [SAKURA_TINTS.map(sakuraSprite), MAPLE_TINTS.map(mapleSprite)];

    let w = 0, h = 0, dpr = 1;
    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    };
    resize();
    window.addEventListener("resize", resize);

    // How far into autumn we are, from scroll position.
    let autumn = 0;
    let season: Kind = 0;
    const measureSeason = () => {
      const path = document.getElementById("path");
      const y = window.scrollY;
      if (path) {
        const top = path.offsetTop;
        autumn = smoothstep(top + path.offsetHeight * 0.12, top + path.offsetHeight * 0.45, y);
      }
      const max = document.documentElement.scrollHeight - h;
      if (progressRef.current) progressRef.current.style.transform = `scaleX(${max > 0 ? clamp(y / max) : 0})`;
      const next: Kind = autumn > 0.5 ? 1 : 0;
      if (next !== season && badgeRef.current) {
        season = next;
        badgeRef.current.dataset.season = next ? "autumn" : "spring";
      }
      if (badgeRef.current) badgeRef.current.classList.toggle("is-hidden", max > 0 && y > max - 140);
    };
    measureSeason();

    const mobile = w < 760;
    const COUNT = reduced ? 0 : Math.round((mobile ? 20 : 42) * (isLite() ? 0.5 : 1));

    const spawn = (f: Partial<Flake> = {}, top = true): Flake => {
      const kind: Kind = Math.random() < autumn ? 1 : 0;
      const depth = 0.45 + Math.random() * 0.55;
      const base = kind ? 18 + Math.random() * 14 : 10 + Math.random() * 8;
      return {
        x: Math.random() * (w + 200) - 200,
        y: top ? -40 - Math.random() * 80 : Math.random() * h,
        vy: (kind ? 0.55 : 0.45) + Math.random() * 0.7 * depth,
        size: base * depth,
        depth,
        sway: Math.random() * Math.PI * 2,
        swayAmp: 0.4 + Math.random() * 1.1,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * (kind ? 0.04 : 0.03),
        flip: Math.random() * Math.PI * 2,
        vflip: 0.015 + Math.random() * 0.04,
        kind,
        tint: Math.floor(Math.random() * (kind ? MAPLE_TINTS.length : SAKURA_TINTS.length)),
        alpha: 0,
        dying: false,
        pushX: 0,
        pushY: 0,
        dim: 1,
        ...f,
      };
    };

    const flakes: Flake[] = [];
    let mx = -9999, my = -9999;
    const onMove = (e: PointerEvent) => {
      mx = e.clientX;
      my = e.clientY;
    };
    window.addEventListener("pointermove", onMove, { passive: true });

    // Bursts (clicks on the seal, the sakura easter egg): leaves explode outward from a point.
    const onBurst = (e: Event) => {
      if (reduced) return;
      const { x, y, n = 24, kind } = (e as CustomEvent<{ x: number; y: number; n?: number; kind?: "sakura" | "maple" }>).detail;
      const forced: Partial<Flake> = {};
      if (kind) {
        forced.kind = kind === "maple" ? 1 : 0;
        const tints = kind === "maple" ? MAPLE_TINTS : SAKURA_TINTS;
        forced.tint = Math.floor(Math.random() * tints.length);
      }
      const room = 160 - flakes.length;
      for (let i = 0; i < Math.min(n, room); i++) {
        const a = Math.random() * Math.PI * 2;
        const sp = 4 + Math.random() * 9;
        flakes.push(spawn({ ...forced, x, y, alpha: 1, burst: true, pushX: Math.cos(a) * sp, pushY: Math.sin(a) * sp - 4, vrot: (Math.random() - 0.5) * 0.2 }));
      }
      running = true;
    };
    window.addEventListener(BURST_EVENT, onBurst);

    // Start falling only once the doors open.
    let running = false;
    const offIntro = onIntroDone(() => {
      running = true;
      for (let i = 0; i < COUNT; i++) flakes.push(spawn({}, i > COUNT * 0.35));
      // a first gust: everything already on screen starts invisible and fades in
    });

    const calm: [number, number, number, number][] = [];
    let lastY = window.scrollY;
    let wind = 0;
    let last = performance.now();
    let raf = 0;
    let frame = 0;

    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      const dt = Math.min(50, now - last) / 16.667;
      last = now;
      frame++;
      measureSeason();
      // Keep text readable: leaves fade while they cross [data-calm] blocks.
      if (frame % 8 === 0) {
        calm.length = 0;
        document.querySelectorAll<HTMLElement>("[data-calm]").forEach((el) => {
          if (Number(el.style.opacity || 1) < 0.2) return;
          const r = el.getBoundingClientRect();
          if (r.bottom < 0 || r.top > h || r.width === 0) return;
          calm.push([r.left - 18, r.top - 18, r.right + 18, r.bottom + 18]);
        });
      }

      const sy = window.scrollY;
      const vel = sy - lastY;
      lastY = sy;
      // Scroll gusts: leaves lift when you scroll down fast, sink when you scroll up.
      wind += (clamp(vel, -60, 60) * 0.03 - wind) * 0.08 * dt;

      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      if (!running) return;

      const t = now / 1000;
      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i];

        // Occasionally retire flakes from the wrong season so the change is visible.
        if (!f.dying && frame % 20 === i % 20) {
          const wrong = f.kind === 0 ? autumn : 1 - autumn;
          if (Math.random() < wrong * 0.12) f.dying = true;
        }

        f.sway += 0.018 * dt;
        f.rot += f.vrot * dt;
        f.flip += f.vflip * dt;

        const dx = f.x - mx, dy = f.y - my;
        const d2 = dx * dx + dy * dy;
        if (d2 < 130 * 130) {
          const d = Math.sqrt(d2) || 1;
          const force = (1 - d / 130) * 2.4;
          f.pushX += (dx / d) * force;
          f.pushY += (dy / d) * force;
          f.vrot += (Math.random() - 0.5) * 0.01;
        }
        f.pushX *= 0.93;
        f.pushY *= 0.93;

        const breeze = 0.35 + Math.sin(t * 0.3 + f.depth * 4) * 0.25;
        f.x += (breeze + Math.sin(f.sway) * f.swayAmp + f.pushX) * f.depth * dt;
        f.y += (f.vy - wind * f.depth + f.pushY * 0.6 + Math.cos(f.sway * 1.3) * 0.15) * dt;

        f.alpha = f.dying ? f.alpha - 0.025 * dt : Math.min(1, f.alpha + 0.02 * dt);

        if (f.y > h + 50 || f.x > w + 60 || f.x < -260 || f.y < -260 || (f.dying && f.alpha <= 0)) {
          if (f.burst) {
            flakes.splice(i--, 1);
            continue;
          }
          flakes[i] = spawn();
          continue;
        }

        const inCalm = calm.some(([l, t2, r, b]) => f.x > l && f.x < r && f.y > t2 && f.y < b);
        f.dim += ((inCalm ? 0.1 : 1) - f.dim) * 0.12 * dt;
        const img = sprites[f.kind][f.tint];
        const sx = Math.cos(f.flip); // tumbling: squash across the flip axis
        ctx.setTransform(
          Math.cos(f.rot) * sx * dpr,
          Math.sin(f.rot) * sx * dpr,
          -Math.sin(f.rot) * dpr,
          Math.cos(f.rot) * dpr,
          f.x * dpr,
          f.y * dpr,
        );
        ctx.globalAlpha = clamp(f.alpha) * (0.55 + f.depth * 0.45) * f.dim;
        const s = f.size * 1.6;
        ctx.drawImage(img, -s / 2, -s / 2, s, s);
      }
      ctx.globalAlpha = 1;
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      offIntro();
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener(BURST_EVENT, onBurst);
    };
  }, []);

  return (
    <>
      <div className="scroll-progress" aria-hidden="true">
        <div ref={progressRef} />
      </div>
      <canvas ref={canvasRef} className="season-fall" aria-hidden="true" />
      <div ref={badgeRef} className="season-badge mono" data-season="spring" aria-hidden="true">
        <span className="season-kanji" lang="ja">
          <span className="spring">春</span>
          <span className="autumn">秋</span>
        </span>
        <span className="season-word">
          <span className="spring">Spring</span>
          <span className="autumn">Autumn</span>
        </span>
      </div>
    </>
  );
}
