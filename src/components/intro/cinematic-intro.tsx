"use client";

import React, { useEffect, useId, useRef, useState, useCallback } from "react";
import gsap from "gsap";
import { useTheme } from "@/components/ui/theme-provider";
import { HeroPetal3D, type HeroPetal3DHandle } from "./hero-petal-3d";
import {
  HERO_SAKURA_PETAL_PATH,
  HERO_SAKURA_VEINS,
  SAKURA_MORNING_PALETTE,
  YOZAKURA_PALETTE,
  type SakuraPetal,
  createSakuraPetal,
  drawSakuraPetal,
  getSakuraDpr,
  stepSakuraPetal,
} from "@/lib/sakura-petals";
import {
  EASING,
  initIntroPhaseFromSession,
  markIntroDone,
  markIntroExiting,
  markIntroPending,
  useReducedMotion,
} from "@/lib/motion";

/**
 * Prompt 02/10 — Natural Sakura Petal System:
 * Populates the three Ma depth layers (background, middle, foreground) with
 * sprite-cached cherry blossom petals driven by a single GSAP ticker loop,
 * shared non-periodic wind, theme-aware palettes, and tab-visibility pause.
 */
export function CinematicIntro() {
  const { resolvedTheme } = useTheme();
  const isDarkRef = useRef(resolvedTheme === "dark");
  const reducedMotion = useReducedMotion();
  const uid = useId().replace(/:/g, "");

  const isTransitioningRef = useRef(false);
  const isDismissedRef = useRef(false);

  const [isDismissed, setIsDismissed] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);
  const curtainRef = useRef<HTMLDivElement>(null);
  const bgLayerRef = useRef<HTMLDivElement>(null);
  const midLayerRef = useRef<HTMLDivElement>(null);
  const fgLayerRef = useRef<HTMLDivElement>(null);
  const bgCanvasRef = useRef<HTMLCanvasElement>(null);
  const midCanvasRef = useRef<HTMLCanvasElement>(null);
  const fgCanvasRef = useRef<HTMLCanvasElement>(null);
  const heroPetalVesselRef = useRef<HTMLDivElement>(null);
  const heroPetalPlaneRef = useRef<HTMLDivElement>(null);
  const hero3dRef = useRef<HeroPetal3DHandle>(null);
  const nameRef = useRef<HTMLHeadingElement>(null);
  const taglineRef = useRef<HTMLParagraphElement>(null);
  const skipBtnRef = useRef<HTMLDivElement>(null);
  const timelineRef = useRef<gsap.core.Timeline | null>(null);
  const ctxRef = useRef<gsap.Context | null>(null);
  const retintPetalsRef = useRef<((toDark: boolean) => void) | null>(null);

  useEffect(() => {
    const isDark = resolvedTheme === "dark";
    isDarkRef.current = isDark;
    retintPetalsRef.current?.(isDark);
  }, [resolvedTheme]);

  const handleFinish = useCallback(() => {
    document.body.style.overflow = "";
    try {
      sessionStorage.setItem("portfolio_intro_seen", "true");
    } catch {
      // Ignore storage access errors in private browsing
    }
    markIntroDone();
    isDismissedRef.current = true;
    setIsDismissed(true);
  }, []);

  const handleSkip = useCallback(() => {
    if (isDismissedRef.current || isTransitioningRef.current) {
      return;
    }

    isTransitioningRef.current = true;
    document.body.style.overflow = "";
    markIntroExiting();

    if (containerRef.current) {
      containerRef.current.style.pointerEvents = "none";
    }

    if (timelineRef.current) {
      timelineRef.current.kill();
      timelineRef.current = null;
    }

    if (curtainRef.current) {
      gsap.to(curtainRef.current, {
        opacity: 0,
        duration: 0.55,
        ease: "power3.inOut",
        onComplete: handleFinish,
      });
    } else {
      handleFinish();
    }
  }, [handleFinish]);

  useEffect(() => {
    isTransitioningRef.current = false;
    isDismissedRef.current = false;

    const initialPhase = initIntroPhaseFromSession();
    if (initialPhase === "done") {
      markIntroDone();
      queueMicrotask(() => {
        setIsDismissed(true);
      });
      return;
    }

    markIntroPending();
    document.body.style.overflow = "hidden";

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        handleSkip();
      }
    };
    window.addEventListener("keydown", handleKeyDown);

    const safetyTimer = setTimeout(() => {
      handleSkip();
    }, 15000);

    const bgCanvas = bgCanvasRef.current;
    const midCanvas = midCanvasRef.current;
    const fgCanvas = fgCanvasRef.current;
    const bgCtx = bgCanvas?.getContext("2d", { alpha: true }) ?? null;
    const midCtx = midCanvas?.getContext("2d", { alpha: true }) ?? null;
    const fgCtx = fgCanvas?.getContext("2d", { alpha: true }) ?? null;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = getSakuraDpr();

    const configureCanvas = (
      canvas: HTMLCanvasElement | null,
      ctx: CanvasRenderingContext2D | null
    ) => {
      if (!canvas || !ctx) return;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const handleResize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = getSakuraDpr();
      configureCanvas(bgCanvas, bgCtx);
      configureCanvas(midCanvas, midCtx);
      configureCanvas(fgCanvas, fgCtx);
    };

    configureCanvas(bgCanvas, bgCtx);
    configureCanvas(midCanvas, midCtx);
    configureCanvas(fgCanvas, fgCtx);
    window.addEventListener("resize", handleResize);

    const initialPalette = isDarkRef.current
      ? YOZAKURA_PALETTE
      : SAKURA_MORNING_PALETTE;

    // Restrained static visual state for reduced-motion accessibility
    if (reducedMotion) {
      if (midCtx) {
        const staticCount = width < 640 ? 5 : 9;
        for (let i = 0; i < staticCount; i++) {
          const petal = createSakuraPetal(width, height, "mid", initialPalette, i);
          drawSakuraPetal(midCtx, petal, height, 0.72);
        }
      }

      markIntroDone();
      const rmTimer = setTimeout(() => {
        handleSkip();
      }, 1600);

      return () => {
        clearTimeout(rmTimer);
        clearTimeout(safetyTimer);
        window.removeEventListener("keydown", handleKeyDown);
        window.removeEventListener("resize", handleResize);
        document.body.style.overflow = "";
      };
    }

    const isCompact = width < 768;
    const bgCount = isCompact ? 14 : 24;
    const midCount = isCompact ? 16 : 28;
    const fgCount = isCompact ? 5 : 10;

    const bgPetals: SakuraPetal[] = Array.from({ length: bgCount }, (_, i) =>
      createSakuraPetal(width, height, "bg", initialPalette, i)
    );
    const midPetals: SakuraPetal[] = Array.from({ length: midCount }, (_, i) =>
      createSakuraPetal(width, height, "mid", initialPalette, i + 3)
    );
    const fgPetals: SakuraPetal[] = Array.from({ length: fgCount }, (_, i) =>
      createSakuraPetal(width, height, "fg", initialPalette, i + 7)
    );

    retintPetalsRef.current = (toDark: boolean) => {
      const nextPalette = toDark ? YOZAKURA_PALETTE : SAKURA_MORNING_PALETTE;
      const recolor = (list: SakuraPetal[], offset: number) => {
        for (let i = 0; i < list.length; i++) {
          list[i].color =
            nextPalette.colors[(i + offset) % nextPalette.colors.length];
          list[i].veinColor = nextPalette.veinColor;
        }
      };
      recolor(bgPetals, 0);
      recolor(midPetals, 3);
      recolor(fgPetals, 7);
    };

    const envState = {
      petalOpacity: 0,
    };

    let elapsedSec = 0;
    let isTabVisible = !document.hidden;

    const handleVisibilityChange = () => {
      isTabVisible = !document.hidden;
      if (isTabVisible) {
        timelineRef.current?.resume();
      } else {
        timelineRef.current?.pause();
      }
    };
    document.addEventListener("visibilitychange", handleVisibilityChange);

    const tickPetals = (_time: number, deltaMs: number) => {
      if (!isTabVisible || !bgCtx || !midCtx || !fgCtx) return;

      const dt = Math.min(Math.max(deltaMs / 1000, 0.001), 0.05);
      elapsedSec += dt;

      bgCtx.clearRect(0, 0, width, height);
      midCtx.clearRect(0, 0, width, height);
      fgCtx.clearRect(0, 0, width, height);

      const alpha = envState.petalOpacity;
      if (alpha <= 0.005) return;

      // Smooth shared wind with occasional soft gusts
      const windGust =
        Math.sin(elapsedSec * 0.23) * 0.35 +
        Math.cos(elapsedSec * 0.41) * 0.22 +
        Math.sin(elapsedSec * 0.11) * 0.16;

      for (let i = 0; i < bgPetals.length; i++) {
        stepSakuraPetal(bgPetals[i], elapsedSec, dt, windGust, width, height);
        drawSakuraPetal(bgCtx, bgPetals[i], height, alpha);
      }

      for (let i = 0; i < midPetals.length; i++) {
        stepSakuraPetal(midPetals[i], elapsedSec, dt, windGust, width, height);
        drawSakuraPetal(midCtx, midPetals[i], height, alpha);
      }

      for (let i = 0; i < fgPetals.length; i++) {
        stepSakuraPetal(fgPetals[i], elapsedSec, dt, windGust, width, height);
        drawSakuraPetal(fgCtx, fgPetals[i], height, alpha);
      }

      if (setHeroWindRoll) {
        const settleFactor = Math.max(0, 1 - elapsedSec / 3.55);
        const organicRoll =
          (windGust * 9 + Math.sin(elapsedSec * 1.9) * 3.5) * settleFactor;
        setHeroWindRoll(organicRoll);
      }

      if (setBgWindX) setBgWindX(windGust * 4);
      if (setMidWindX) setMidWindX(windGust * 9);
    };

    gsap.ticker.add(tickPetals);

    const container = containerRef.current;
    const curtain = curtainRef.current;
    const bgLayer = bgLayerRef.current;
    const skipBtn = skipBtnRef.current;
    const heroVessel = heroPetalVesselRef.current;
    const heroPlane = heroPetalPlaneRef.current;
    const nameEl = nameRef.current;
    const taglineEl = taglineRef.current;
    const setHeroWindRoll = heroPlane
      ? gsap.quickSetter(heroPlane, "rotationZ", "deg")
      : null;
    const setBgWindX = bgLayerRef.current
      ? gsap.quickSetter(bgLayerRef.current, "x", "px")
      : null;
    const setMidWindX = midLayerRef.current
      ? gsap.quickSetter(midLayerRef.current, "x", "px")
      : null;

    if (!container || !curtain || !bgLayer) {
      return () => {
        gsap.ticker.remove(tickPetals);
        retintPetalsRef.current = null;
        clearTimeout(safetyTimer);
        window.removeEventListener("keydown", handleKeyDown);
        window.removeEventListener("resize", handleResize);
        document.removeEventListener("visibilitychange", handleVisibilityChange);
        document.body.style.overflow = "";
      };
    }

    const ctx = gsap.context(() => {
      if (heroVessel && heroPlane) {
        gsap.set(heroVessel, {
          x: "-10vw",
          y: "-12vh",
          scale: 0.34,
          rotationZ: -12,
          opacity: 0,
        });
        gsap.set(heroPlane, {
          rotationX: 16,
          rotationY: -28,
          rotationZ: 0,
        });
      }
      if (nameEl) {
        gsap.set(nameEl, { opacity: 0, y: 8 });
      }
      if (taglineEl) {
        gsap.set(taglineEl, { opacity: 0, y: 5 });
      }

      const tl = gsap.timeline({
        defaults: { ease: EASING.smooth },
        onComplete: handleFinish,
      });
      timelineRef.current = tl;

      tl.fromTo(
        bgLayer,
        { opacity: 0 },
        { opacity: 1, duration: 0.6, ease: "power2.out" },
        0
      )
        .to(envState, { petalOpacity: 1, duration: 0.65, ease: "power2.out" }, 0)
        .fromTo(
          ".intro-skip-btn",
          { opacity: 0, y: -6 },
          { opacity: 1, y: 0, duration: 0.5, ease: "power2.out" },
          0.3
        );

      // Coupled aerodynamic S-curve flight -> natural 360° turn -> soft camera-lens rest
      const flight = { p: 0, opacity: 0 };
      const applyFlightPose = () => {
        const p = flight.p;
        const arc = Math.sin(p * Math.PI);
        hero3dRef.current?.setPose({
          x: -1.4 * (1 - p) + arc * 0.42,
          y: 0.9 * (1 - p) + 0.05 * p - arc * 0.16,
          z: -2.2 * (1 - p) + 0.4 * p,
          rotX: 0.35 * (1 - p) + 0.04 * p + arc * 0.28,
          rotY: -0.5 * (1 - p) + Math.PI * 2 * p,
          rotZ: -0.22 * (1 - p) + arc * 0.18,
          scale: 0.42 * (1 - p) + 1.45 * p,
          opacity: flight.opacity,
        });
      };
      applyFlightPose();

      tl.to(
        flight,
        {
          opacity: 0.98,
          duration: 0.75,
          ease: "power1.out",
          onUpdate: applyFlightPose,
        },
        0.15
      )
        .to(
          flight,
          {
            p: 1,
            duration: 3.5,
            ease: "power2.inOut",
            onUpdate: applyFlightPose,
          },
          0.15
        );

      // Quiet fade-in for name & tagline only after the damped 3D petal has settled
      if (nameEl) {
        tl.to(
          nameEl,
          {
            opacity: 1,
            y: 0,
            duration: 0.55,
            ease: "power2.out",
          },
          4.05
        );
      }

      if (taglineEl) {
        tl.to(
          taglineEl,
          {
            opacity: 1,
            y: 0,
            duration: 0.5,
            ease: "power2.out",
          },
          4.4
        );
      }

      // Brief hold, then dissolve into homepage (~6.0s total)
      tl.to({}, { duration: 0.45 }, ">")
        .call(
          () => {
            isTransitioningRef.current = true;
            document.body.style.overflow = "";
            if (container) container.style.pointerEvents = "none";
            markIntroExiting();
          },
          [],
          ">"
        )
        .to(skipBtn, { opacity: 0, y: -6, duration: 0.3, ease: "power2.out" }, "<")
        .to(envState, { petalOpacity: 0, duration: 0.65, ease: "power2.out" }, "<")
        .to(
          curtain,
          { opacity: 0, duration: 0.75, ease: "power2.inOut" },
          "<"
        );
    }, container);

    ctxRef.current = ctx;

    return () => {
      gsap.ticker.remove(tickPetals);
      retintPetalsRef.current = null;
      clearTimeout(safetyTimer);
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("resize", handleResize);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      document.body.style.overflow = "";
      if (ctxRef.current) {
        ctxRef.current.revert();
        ctxRef.current = null;
      }
      timelineRef.current = null;
    };
  }, [handleFinish, handleSkip, reducedMotion]);

  if (isDismissed) {
    return null;
  }

  const frontGradId = `${uid}-hero-petal-front`;
  const backGradId = `${uid}-hero-petal-back`;
  const baseBlushId = `${uid}-hero-petal-blush`;

  return (
    <div
      id="cinematic-intro"
      ref={containerRef}
      className="fixed inset-0 z-[9999] w-screen h-dvh overflow-hidden select-none pointer-events-auto bg-[var(--intro-bg)] text-[var(--intro-text)]"
      aria-label="Portfolio Introduction"
      role="dialog"
      aria-modal="true"
    >
      <div ref={curtainRef} className="relative w-full h-full overflow-hidden">
        {/* LAYER 1 — Background Atmosphere + Distant Sakura Petals */}
        <div
          ref={bgLayerRef}
          className="intro-stage-element absolute inset-0 pointer-events-none z-0 bg-[var(--intro-bg)]"
          aria-hidden="true"
        >
          <div
            className="absolute inset-0"
            style={{ background: "var(--intro-ambient-wash)" }}
          />
          <div
            className="absolute inset-0 opacity-[0.018]"
            style={{
              backgroundImage:
                "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.78' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")",
            }}
          />
          <div
            className="absolute inset-0"
            style={{ background: "var(--intro-edge-shade)" }}
          />
          {/* Organic Japanese Sakura Branch Silhouette */}
          <svg
            viewBox="0 0 640 440"
            className="absolute -top-4 -left-4 w-[58vw] max-w-[540px] opacity-45 pointer-events-none"
            style={{ filter: "blur(0.6px)" }}
            fill="none"
          >
            {/* Primary tapered bough */}
            <path
              d="M-12,32 C58,54 112,86 178,108 C242,130 302,142 368,166 C428,188 476,204 532,216 C480,210 422,196 360,174 C294,151 232,140 168,118 C102,96 48,66 -12,48 Z"
              fill="var(--intro-text)"
              fillOpacity="0.38"
            />
            {/* Secondary ascending & descending twigs */}
            <path
              d="M158,106 C204,76 254,52 318,34 M276,138 C326,118 378,106 436,96 M218,128 C252,162 284,188 326,214"
              stroke="var(--intro-text)"
              strokeOpacity="0.34"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
            {/* Real notched 5-petal sakura blossom clusters */}
            {[
              { x: 318, y: 34, s: 0.9, r: 12 },
              { x: 436, y: 96, s: 1.05, r: -18 },
              { x: 532, y: 216, s: 0.85, r: 24 },
              { x: 326, y: 214, s: 0.78, r: -8 },
              { x: 242, y: 60, s: 0.72, r: 32 },
            ].map((b, idx) => (
              <g
                key={idx}
                transform={`translate(${b.x}, ${b.y}) rotate(${b.r}) scale(${b.s})`}
              >
                {[0, 72, 144, 216, 288].map((deg) => (
                  <path
                    key={deg}
                    d="M0,-1 C3.2,-6 4.6,-10.5 1.8,-13.2 L0,-11.4 L-1.8,-13.2 C-4.6,-10.5 -3.2,-6 0,-1 Z"
                    transform={`rotate(${deg})`}
                    fill="var(--intro-petal)"
                    fillOpacity="0.78"
                  />
                ))}
                <circle cx="0" cy="0" r="2.1" fill="var(--intro-primary)" fillOpacity="0.6" />
              </g>
            ))}
          </svg>
          <canvas
            ref={bgCanvasRef}
            className="absolute inset-0 pointer-events-none"
          />
        </div>

        {/* LAYER 2 — Middle Atmospheric Depth (Primary Falling Sakura Petals) */}
        <div
          ref={midLayerRef}
          className="absolute inset-0 pointer-events-none z-[2]"
          aria-hidden="true"
        >
          <canvas
            ref={midCanvasRef}
            className="absolute inset-0 pointer-events-none"
          />
        </div>

        {/* LAYER 3 — Foreground Depth (Close-Up Petals + Independent Hero Petal) */}
        <div
          ref={fgLayerRef}
          className="absolute inset-0 pointer-events-none z-[10] flex items-center justify-center"
          style={{ perspective: "1400px" }}
          aria-hidden="true"
        >
          <canvas
            ref={fgCanvasRef}
            className="absolute inset-0 pointer-events-none"
          />
          <HeroPetal3D ref={hero3dRef} isDark={resolvedTheme === "dark"} />

          {/* Fallback / Hidden SVG vessel */}
          <div
            ref={heroPetalVesselRef}
            className="hidden"
            aria-hidden="true"
          >
            <div
              ref={heroPetalPlaneRef}
              className="relative w-full h-full will-change-transform"
              style={{ transformStyle: "preserve-3d" }}
            >
              {/* FRONT SURFACE (Adaxial) */}
              <svg
                viewBox="0 0 320 380"
                className="absolute inset-0 w-full h-full overflow-visible"
                style={{ backfaceVisibility: "hidden" }}
              >
                <defs>
                  <linearGradient id={frontGradId} x1="25%" y1="5%" x2="75%" y2="95%">
                    <stop offset="0%" stopColor="var(--intro-surface)" stopOpacity="0.97" />
                    <stop offset="38%" stopColor="var(--intro-petal)" stopOpacity="0.94" />
                    <stop offset="78%" stopColor="var(--intro-petal)" stopOpacity="0.88" />
                    <stop offset="100%" stopColor="var(--intro-primary)" stopOpacity="0.46" />
                  </linearGradient>
                  <radialGradient id={baseBlushId} cx="50%" cy="88%" r="42%">
                    <stop offset="0%" stopColor="var(--intro-primary)" stopOpacity="0.36" />
                    <stop offset="55%" stopColor="var(--intro-primary)" stopOpacity="0.1" />
                    <stop offset="100%" stopColor="var(--intro-petal)" stopOpacity="0" />
                  </radialGradient>
                  <linearGradient id={`${frontGradId}-cup`} x1="12%" y1="18%" x2="88%" y2="82%">
                    <stop offset="0%" stopColor="var(--intro-surface)" stopOpacity="0.34" />
                    <stop offset="46%" stopColor="var(--intro-petal)" stopOpacity="0" />
                    <stop offset="100%" stopColor="var(--intro-text)" stopOpacity="0.06" />
                  </linearGradient>
                  <filter id={`${frontGradId}-grain`} x="0%" y="0%" width="100%" height="100%">
                    <feTurbulence type="fractalNoise" baseFrequency="0.65" numOctaves="3" seed="7" result="noise" />
                    <feColorMatrix type="saturate" values="0" in="noise" result="mono" />
                    <feComponentTransfer in="mono" result="soft">
                      <feFuncA type="linear" slope="0.06" />
                    </feComponentTransfer>
                    <feComposite in="soft" in2="SourceGraphic" operator="in" />
                  </filter>
                </defs>

                <path
                  d={HERO_SAKURA_PETAL_PATH}
                  fill={`url(#${frontGradId})`}
                  stroke="var(--intro-border)"
                  strokeOpacity="0.35"
                  strokeWidth="0.8"
                />
                <path d={HERO_SAKURA_PETAL_PATH} fill={`url(#${baseBlushId})`} />
                <path d={HERO_SAKURA_PETAL_PATH} fill={`url(#${frontGradId}-cup)`} />
                <path
                  d={HERO_SAKURA_PETAL_PATH}
                  fill="var(--intro-text)"
                  filter={`url(#${frontGradId}-grain)`}
                  opacity="0.55"
                />

                <g fill="none" stroke="var(--intro-primary)" strokeLinecap="round">
                  <path d={HERO_SAKURA_VEINS.central} strokeOpacity="0.24" strokeWidth="1.15" />
                  <path d={HERO_SAKURA_VEINS.left} strokeOpacity="0.15" strokeWidth="0.85" />
                  <path d={HERO_SAKURA_VEINS.right} strokeOpacity="0.15" strokeWidth="0.85" />
                  <path d="M160,248 C134,205 112,162 96,118" strokeOpacity="0.09" strokeWidth="0.65" />
                  <path d="M160,248 C186,205 208,162 224,118" strokeOpacity="0.09" strokeWidth="0.65" />
                </g>
              </svg>

              {/* REVERSE SURFACE (Abaxial) */}
              <svg
                viewBox="0 0 320 380"
                className="absolute inset-0 w-full h-full overflow-visible"
                style={{
                  backfaceVisibility: "hidden",
                  transform: "rotateY(180deg)",
                }}
              >
                <defs>
                  <linearGradient id={backGradId} x1="20%" y1="10%" x2="80%" y2="90%">
                    <stop offset="0%" stopColor="var(--intro-petal)" stopOpacity="0.88" />
                    <stop offset="55%" stopColor="var(--intro-surface)" stopOpacity="0.92" />
                    <stop offset="100%" stopColor="var(--intro-border)" stopOpacity="0.85" />
                  </linearGradient>
                </defs>

                <path
                  d={HERO_SAKURA_PETAL_PATH}
                  fill={`url(#${backGradId})`}
                  stroke="var(--intro-border)"
                  strokeOpacity="0.7"
                  strokeWidth="1.2"
                />
                <g fill="none" stroke="var(--intro-muted)" strokeLinecap="round">
                  <path d={HERO_SAKURA_PETAL_PATH ? HERO_SAKURA_VEINS.central : ""} strokeOpacity="0.28" strokeWidth="1.45" />
                  <path d={HERO_SAKURA_VEINS.left} strokeOpacity="0.18" strokeWidth="1.0" />
                  <path d={HERO_SAKURA_VEINS.right} strokeOpacity="0.18" strokeWidth="1.0" />
                </g>
              </svg>
            </div>
          </div>

          {/* Refined Display Name & Minimal Tagline Centered On Top of the Landed 3D Petal */}
          <div className="absolute inset-0 z-[12] flex flex-col items-center justify-center pointer-events-none px-6">
            <h1
              ref={nameRef}
              className="mt-4 text-center text-3xl sm:text-5xl md:text-6xl font-normal tracking-[-0.015em] leading-tight select-none will-change-transform"
              style={{
                fontFamily: "var(--font-jp-display), serif",
                color: "var(--intro-text)",
              }}
            >
              Satyansh Acharya
            </h1>
            <p
              ref={taglineRef}
              className="mt-2.5 text-center text-[10px] sm:text-xs font-normal uppercase tracking-[0.22em] select-none will-change-transform"
              style={{
                fontFamily: "var(--font-jp-sans), sans-serif",
                color: "var(--intro-muted)",
              }}
            >
              SOFTWARE ENGINEER &amp; DEVELOPER
            </p>
          </div>
        </div>

        {/* Accessible Skip Control */}
        <div
          ref={skipBtnRef}
          className="intro-skip-btn absolute top-6 right-6 sm:top-10 sm:right-10 z-30"
        >
          <button
            id="skip-intro-btn"
            type="button"
            data-cursor="button"
            data-cursor-label="SKIP"
            data-interactive-press="true"
            onClick={handleSkip}
            className="font-jp-sans group flex items-center gap-2 px-4 py-2 rounded-full border border-[var(--intro-border)] bg-[var(--intro-surface)]/85 hover:border-[var(--intro-primary)] transition-colors duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--intro-primary)]"
            aria-label="Skip cinematic introduction"
          >
            <span className="text-[11px] font-medium tracking-[0.2em] uppercase text-[var(--intro-muted)] group-hover:text-[var(--intro-primary)] transition-colors">
              SKIP INTRO
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
