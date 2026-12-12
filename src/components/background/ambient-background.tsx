"use client";

import React, { useEffect, useRef } from "react";
import { useTheme } from "@/components/ui/theme-provider";
import {
  consumeIntroLeafHandoff,
  useIntroReady,
  useReducedMotion,
} from "@/lib/motion";
import {
  AutumnLeaf,
  DARK_LEAF_PALETTE,
  LIGHT_LEAF_PALETTE,
  createAutumnLeaf,
  drawAutumnLeaf,
  getLeafDpr,
  stepAutumnLeaf,
} from "@/lib/autumn-leaves";

export interface AmbientBackgroundProps {
  leafCount?: number;
  foregroundLeafCount?: number;
  emberCount?: number;
  className?: string;
}

interface EmberMote {
  x: number;
  y: number;
  radius: number;
  speedY: number;
  speedX: number;
  opacity: number;
  targetOpacity: number;
  color: string;
}

const DARK_EMBER_COLORS = [
  "rgba(232, 116, 42, 0.34)",
  "rgba(242, 181, 68, 0.28)",
  "rgba(245, 230, 211, 0.18)",
];

export function AmbientBackground({
  leafCount = 16,
  foregroundLeafCount = 8,
  emberCount = 18,
  className = "",
}: AmbientBackgroundProps) {
  const bgCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const fgCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const { resolvedTheme } = useTheme();
  const isDarkRef = useRef(resolvedTheme === "dark");
  const reducedMotion = useReducedMotion();
  const introReady = useIntroReady();

  useEffect(() => {
    isDarkRef.current = resolvedTheme === "dark";
  }, [resolvedTheme]);

  useEffect(() => {
    // Defer background leaves loop until intro lifts so intro gets 100% of main thread/GPU
    if (!introReady && !reducedMotion) return;

    const bgCanvas = bgCanvasRef.current;
    const fgCanvas = fgCanvasRef.current;
    if (!bgCanvas || !fgCanvas) return;

    const bgCtx = bgCanvas.getContext("2d", { alpha: true });
    const fgCtx = fgCanvas.getContext("2d", { alpha: true });
    if (!bgCtx || !fgCtx) return;

    const initialPalette = isDarkRef.current
      ? DARK_LEAF_PALETTE
      : LIGHT_LEAF_PALETTE;

    let animationFrameId: number | null = null;
    let isRunning = false;
    let isTabVisible = !document.hidden;
    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = getLeafDpr();

    // Scale density smoothly for smaller / lower-powered screens
    const isCompactViewport = width < 768;
    const effectiveBgCount = isCompactViewport ? Math.min(leafCount, 9) : leafCount;
    const effectiveFgCount = isCompactViewport ? Math.min(foregroundLeafCount, 3) : foregroundLeafCount;
    const effectiveEmberCount = isCompactViewport ? Math.min(emberCount, 12) : emberCount;

    const configureCanvas = (canvas: HTMLCanvasElement, ctx: CanvasRenderingContext2D) => {
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    configureCanvas(bgCanvas, bgCtx);
    configureCanvas(fgCanvas, fgCtx);

    // Adopt live intro leaf states when available so falling leaves continue seamlessly
    const handoff = consumeIntroLeafHandoff();
    const handoffBg = handoff
      ? handoff.leaves.filter((l) => l.depth !== "near")
      : [];
    const handoffFg = handoff
      ? handoff.leaves.filter((l) => l.depth === "near")
      : [];

    // Reused leaf & ember arrays (zero per-frame allocation)
    const bgLeaves: AutumnLeaf[] = Array.from({ length: effectiveBgCount }, (_, i) => {
      const inherited = handoffBg[i];
      if (inherited) {
        return {
          ...inherited,
          color: initialPalette.colors[i % initialPalette.colors.length],
          veinColor: initialPalette.veinColor,
        };
      }
      return createAutumnLeaf({
        width,
        height,
        depth: i % 3 === 0 ? "mid" : "far",
        palette: initialPalette,
        expressive: false,
        index: i,
      });
    });

    // Foreground depth layer: larger, crisper mid/near leaves still strictly behind content (z-[5])
    const fgLeaves: AutumnLeaf[] = Array.from({ length: effectiveFgCount }, (_, i) => {
      const inherited = handoffFg[i];
      if (inherited) {
        return {
          ...inherited,
          color: initialPalette.colors[(i + 2) % initialPalette.colors.length],
          veinColor: initialPalette.veinColor,
        };
      }
      return createAutumnLeaf({
        width,
        height,
        depth: i % 2 === 0 ? "near" : "mid",
        palette: initialPalette,
        expressive: false,
        edgeOnly: false,
        index: i + 3,
      });
    });

    const embers: EmberMote[] = Array.from({ length: effectiveEmberCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      radius: Math.random() * 1.4 + 0.65,
      speedY: -(Math.random() * 10 + 3.5),
      speedX: (Math.random() - 0.5) * 9,
      opacity: Math.random() * 0.22 + 0.06,
      targetOpacity: Math.random() * 0.26 + 0.08,
      color: DARK_EMBER_COLORS[Math.floor(Math.random() * DARK_EMBER_COLORS.length)],
    }));

    const drawStaticReducedFrame = () => {
      bgCtx.clearRect(0, 0, width, height);
      fgCtx.clearRect(0, 0, width, height);
      const staticCount = Math.min(6, bgLeaves.length);
      for (let i = 0; i < staticCount; i++) {
        drawAutumnLeaf(bgCtx, bgLeaves[i], height, 0.72);
      }
    };

    const handleResize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = getLeafDpr();
      configureCanvas(bgCanvas, bgCtx);
      configureCanvas(fgCanvas, fgCtx);
      if (reducedMotion) {
        drawStaticReducedFrame();
      }
    };

    window.addEventListener("resize", handleResize);

    let themeWindImpulse = handoff ? handoff.windImpulse : 0;
    let emberMasterAlpha = isDarkRef.current ? 1 : 0;

    const applyThemePalette = (toDark: boolean) => {
      const nextPalette = toDark ? DARK_LEAF_PALETTE : LIGHT_LEAF_PALETTE;
      for (let i = 0; i < bgLeaves.length; i++) {
        bgLeaves[i].color =
          nextPalette.colors[i % nextPalette.colors.length];
        bgLeaves[i].veinColor = nextPalette.veinColor;
      }
      for (let i = 0; i < fgLeaves.length; i++) {
        fgLeaves[i].color =
          nextPalette.colors[(i + 2) % nextPalette.colors.length];
        fgLeaves[i].veinColor = nextPalette.veinColor;
      }
    };

    const handleThemeBreeze = (e: Event) => {
      const detail = (e as CustomEvent<{ resolvedTheme?: string }>).detail;
      const toDark = detail?.resolvedTheme === "dark";
      applyThemePalette(toDark);
      themeWindImpulse = toDark ? -0.78 : 0.78;
      if (reducedMotion) {
        drawStaticReducedFrame();
      }
    };
    window.addEventListener("portfolio:theme-breeze", handleThemeBreeze);

    if (reducedMotion) {
      drawStaticReducedFrame();
      return () => {
        window.removeEventListener("resize", handleResize);
        window.removeEventListener("portfolio:theme-breeze", handleThemeBreeze);
      };
    }

    let lastScrollY = window.scrollY;
    let pendingScrollDelta = 0;
    const handleScroll = () => {
      const currentY = window.scrollY;
      pendingScrollDelta += currentY - lastScrollY;
      lastScrollY = currentY;
    };
    window.addEventListener("scroll", handleScroll, { passive: true });

    let pointerWind = 0;
    let lastPointerX: number | null = null;
    const handlePointerMove = (e: PointerEvent) => {
      if (lastPointerX !== null) {
        const dx = Math.max(-18, Math.min(18, e.clientX - lastPointerX));
        pointerWind = Math.max(-0.45, Math.min(0.45, pointerWind + dx * 0.012));
      }
      lastPointerX = e.clientX;
    };
    window.addEventListener("pointermove", handlePointerMove, { passive: true });

    let lastTimestamp = performance.now();
    let elapsedSec = 0;

    const stopLoop = () => {
      isRunning = false;
      if (animationFrameId !== null) {
        cancelAnimationFrame(animationFrameId);
        animationFrameId = null;
      }
    };

    const startLoop = () => {
      if (isRunning || !isTabVisible) return;
      isRunning = true;
      lastTimestamp = performance.now();
      animationFrameId = requestAnimationFrame(render);
    };

    const handleVisibilityChange = () => {
      isTabVisible = !document.hidden;
      if (isTabVisible) {
        lastScrollY = window.scrollY;
        pendingScrollDelta = 0;
        startLoop();
      } else {
        stopLoop();
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);

    const render = (now: number) => {
      if (!isRunning || !isTabVisible) return;

      const dt = Math.min(Math.max((now - lastTimestamp) / 1000, 0.001), 0.05);
      lastTimestamp = now;
      elapsedSec += dt;

      // Smoothly clamp scroll parallax impulse so fast anchor jumps never fling leaves
      const clampedScroll = Math.max(-24, Math.min(24, pendingScrollDelta));
      pendingScrollDelta = 0;

      bgCtx.clearRect(0, 0, width, height);
      fgCtx.clearRect(0, 0, width, height);

      // Smoothly decay pointer wind and theme-switch breeze back toward zero
      pointerWind *= Math.pow(0.28, dt);
      themeWindImpulse *= Math.pow(0.2, dt);

      const isDarkNow = isDarkRef.current;
      emberMasterAlpha +=
        ((isDarkNow ? 1 : 0) - emberMasterAlpha) * Math.min(1, 3.2 * dt);

      // Gentle non-periodic ambient breeze + subtle pointer/theme wind interaction
      const windGust =
        Math.sin(elapsedSec * 0.26) * 0.35 +
        Math.cos(elapsedSec * 0.43) * 0.22 +
        pointerWind +
        themeWindImpulse;

      if (emberMasterAlpha > 0.01) {
        for (let i = 0; i < embers.length; i++) {
          const p = embers[i];
          p.x += (p.speedX + windGust * 6) * dt;
          p.y += p.speedY * dt;

          if (p.x < 0) p.x = width;
          else if (p.x > width) p.x = 0;
          if (p.y < 0) p.y = height;
          else if (p.y > height) p.y = 0;

          p.opacity += (p.targetOpacity - p.opacity) * Math.min(1, 2.2 * dt);
          if (Math.abs(p.targetOpacity - p.opacity) < 0.03) {
            p.targetOpacity = Math.random() * 0.26 + 0.08;
          }

          bgCtx.globalAlpha = p.opacity * emberMasterAlpha;
          bgCtx.fillStyle = p.color;
          bgCtx.beginPath();
          bgCtx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
          bgCtx.fill();
        }
        bgCtx.globalAlpha = 1;
      }

      const bgOpacityScale = isDarkNow ? 1.08 : 0.96;
      for (let i = 0; i < bgLeaves.length; i++) {
        const leaf = bgLeaves[i];
        stepAutumnLeaf(leaf, elapsedSec, dt, windGust, width, height, false, clampedScroll);
        drawAutumnLeaf(bgCtx, leaf, height, bgOpacityScale);
      }

      const fgOpacityScale = width < 768 ? 0.85 : isDarkNow ? 1.05 : 0.95;
      for (let i = 0; i < fgLeaves.length; i++) {
        const leaf = fgLeaves[i];
        stepAutumnLeaf(leaf, elapsedSec, dt, windGust * 1.15, width, height, false, clampedScroll);
        drawAutumnLeaf(fgCtx, leaf, height, fgOpacityScale);
      }

      if (isRunning && isTabVisible) {
        animationFrameId = requestAnimationFrame(render);
      }
    };

    startLoop();

    return () => {
      stopLoop();
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("portfolio:theme-breeze", handleThemeBreeze);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [reducedMotion, introReady, leafCount, foregroundLeafCount, emberCount]);

  return (
    <>
      <canvas
        ref={bgCanvasRef}
        aria-hidden="true"
        className={`fixed inset-0 pointer-events-none z-0 select-none overflow-hidden transition-opacity duration-500 ${className}`}
      />
      <canvas
        ref={fgCanvasRef}
        aria-hidden="true"
        className={`fixed inset-0 pointer-events-none z-[5] select-none overflow-hidden transition-opacity duration-500 ${className}`}
      />
    </>
  );
}
