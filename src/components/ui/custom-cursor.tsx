"use client";

import React, { useEffect, useRef, useSyncExternalStore } from "react";
import {
  CursorVariant,
  EASING,
  clamp,
  damp,
  getCursorState,
  gsap,
  initGSAP,
  isFinePointerDevice,
  resetCursorState,
  resolveCursorTarget,
  setCursorState,
  subscribeClickPulse,
  subscribeCursorState,
  triggerClickPulse,
  useReducedMotion,
} from "@/lib/motion";

const PULSE_POOL_SIZE = 6;

interface RingMetrics {
  size: number;
  borderRadius: number;
  scale: number;
  borderOpacity: number;
  fillOpacity: number;
  coreScale: number;
  trailOpacity: number;
}

const VARIANT_METRICS: Record<CursorVariant, RingMetrics> = {
  default: {
    size: 34,
    borderRadius: 999,
    scale: 1,
    borderOpacity: 0.55,
    fillOpacity: 0,
    coreScale: 1,
    trailOpacity: 0.16,
  },
  button: {
    size: 46,
    borderRadius: 999,
    scale: 1.08,
    borderOpacity: 0.92,
    fillOpacity: 0.14,
    coreScale: 0.5,
    trailOpacity: 0.22,
  },
  link: {
    size: 54,
    borderRadius: 999,
    scale: 1,
    borderOpacity: 0.85,
    fillOpacity: 0.18,
    coreScale: 0,
    trailOpacity: 0.12,
  },
  image: {
    size: 62,
    borderRadius: 6,
    scale: 1,
    borderOpacity: 0.9,
    fillOpacity: 0.22,
    coreScale: 0,
    trailOpacity: 0.1,
  },
  card: {
    size: 44,
    borderRadius: 999,
    scale: 1,
    borderOpacity: 0.68,
    fillOpacity: 0.08,
    coreScale: 0.6,
    trailOpacity: 0.18,
  },
  drag: {
    size: 62,
    borderRadius: 999,
    scale: 1,
    borderOpacity: 0.9,
    fillOpacity: 0.2,
    coreScale: 0,
    trailOpacity: 0.14,
  },
  text: {
    size: 20,
    borderRadius: 999,
    scale: 0.72,
    borderOpacity: 0.18,
    fillOpacity: 0,
    coreScale: 0.45,
    trailOpacity: 0,
  },
};

const subscribePointerMedia = (callback: () => void) => {
  if (typeof window === "undefined") return () => {};
  const mediaQuery = window.matchMedia("(hover: hover) and (pointer: fine)");
  mediaQuery.addEventListener("change", callback);
  return () => mediaQuery.removeEventListener("change", callback);
};

const getFinePointerSnapshot = () => isFinePointerDevice();
const getFinePointerServerSnapshot = () => false;

/**
 * Desktop-only context-aware custom cursor system driven via GSAP ticker and
 * direct DOM transforms (zero React re-renders during pointer movement).
 * Automatically disabled on touch devices and when prefers-reduced-motion is active.
 */
export function CustomCursor() {
  const reducedMotion = useReducedMotion();
  const hasFinePointer = useSyncExternalStore(
    subscribePointerMedia,
    getFinePointerSnapshot,
    getFinePointerServerSnapshot
  );
  const enabled = hasFinePointer && !reducedMotion;

  const rootRef = useRef<HTMLDivElement>(null);
  const coreRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const trailRef = useRef<HTMLDivElement>(null);
  const badgeRef = useRef<HTMLSpanElement>(null);
  const pulseRefs = useRef<(HTMLSpanElement | null)[]>([]);

  useEffect(() => {
    if (!enabled) {
      document.documentElement.classList.remove("has-custom-cursor");
      resetCursorState();
      return;
    }

    const rootEl = rootRef.current;
    const coreEl = coreRef.current;
    const ringEl = ringRef.current;
    const trailEl = trailRef.current;
    const badgeEl = badgeRef.current;

    if (!rootEl || !coreEl || !ringEl || !trailEl || !badgeEl) return;

    initGSAP();

    // Pointer physics state (mutated inside ticker without React renders)
    let pointerX = -120;
    let pointerY = -120;
    let coreX = -120;
    let coreY = -120;
    let ringX = -120;
    let ringY = -120;
    let trailX = -120;
    let trailY = -120;
    let prevPointerX = -120;
    let prevPointerY = -120;

    let isVisible = false;
    let isPressed = false;
    let currentVariant: CursorVariant = "default";
    let pulseIndex = 0;

    const coreSetX = gsap.quickSetter(coreEl, "x", "px");
    const coreSetY = gsap.quickSetter(coreEl, "y", "px");
    const ringSetX = gsap.quickSetter(ringEl, "x", "px");
    const ringSetY = gsap.quickSetter(ringEl, "y", "px");
    const trailSetX = gsap.quickSetter(trailEl, "x", "px");
    const trailSetY = gsap.quickSetter(trailEl, "y", "px");
    const trailSetScaleX = gsap.quickSetter(trailEl, "scaleX");
    const trailSetScaleY = gsap.quickSetter(trailEl, "scaleY");
    const trailSetRot = gsap.quickSetter(trailEl, "rotation", "deg");

    const applyVariantVisuals = (
      variant: CursorVariant,
      label: string | null,
      pressed: boolean
    ) => {
      const metrics = VARIANT_METRICS[variant];
      const pressRingFactor = pressed ? 0.84 : 1;
      const pressCoreFactor = pressed ? 0.65 : 1;

      gsap.to(ringEl, {
        width: metrics.size,
        height: metrics.size,
        borderRadius: metrics.borderRadius,
        scale: metrics.scale * pressRingFactor,
        borderColor: `rgba(var(--cursor-rgb), ${metrics.borderOpacity})`,
        backgroundColor: `rgba(var(--cursor-rgb), ${metrics.fillOpacity})`,
        duration: pressed ? 0.14 : 0.34,
        ease: pressed ? EASING.delicate : EASING.smooth,
        overwrite: "auto",
      });

      gsap.to(coreEl, {
        scale: metrics.coreScale * pressCoreFactor,
        duration: pressed ? 0.12 : 0.24,
        ease: EASING.delicate,
        overwrite: "auto",
      });

      gsap.to(trailEl, {
        opacity: isVisible ? metrics.trailOpacity : 0,
        duration: 0.3,
        ease: EASING.smooth,
        overwrite: "auto",
      });

      if (label && variant !== "default" && variant !== "text") {
        badgeEl.textContent = label;
        gsap.to(badgeEl, {
          opacity: 1,
          scale: pressed ? 0.92 : 1,
          duration: 0.22,
          ease: EASING.smooth,
          overwrite: "auto",
        });
      } else {
        gsap.to(badgeEl, {
          opacity: 0,
          scale: 0.78,
          duration: 0.16,
          ease: EASING.delicate,
          overwrite: "auto",
        });
      }
    };

    const showCursor = (x: number, y: number) => {
      if (!isVisible) {
        isVisible = true;
        pointerX = x;
        pointerY = y;
        coreX = x;
        coreY = y;
        ringX = x;
        ringY = y;
        trailX = x;
        trailY = y;
        prevPointerX = x;
        prevPointerY = y;

        document.documentElement.classList.add("has-custom-cursor");
        gsap.to(rootEl, {
          opacity: 1,
          duration: 0.24,
          ease: EASING.smooth,
          overwrite: "auto",
        });
        applyVariantVisuals(
          getCursorState().variant,
          getCursorState().label,
          isPressed
        );
      }
    };

    const hideCursor = () => {
      if (!isVisible) return;
      isVisible = false;
      isPressed = false;
      resetCursorState();
      gsap.to(rootEl, {
        opacity: 0,
        duration: 0.2,
        ease: EASING.delicate,
        overwrite: "auto",
      });
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") {
        hideCursor();
        return;
      }
      pointerX = e.clientX;
      pointerY = e.clientY;
      showCursor(pointerX, pointerY);
    };

    const onPointerOver = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      setCursorState(resolveCursorTarget(e.target));
    };

    const onPointerDown = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      isPressed = true;
      pointerX = e.clientX;
      pointerY = e.clientY;
      showCursor(pointerX, pointerY);

      const state = getCursorState();
      applyVariantVisuals(state.variant, state.label, true);
      triggerClickPulse(
        e.clientX,
        e.clientY,
        state.variant === "link" || state.variant === "card"
          ? "accent"
          : "primary"
      );
    };

    const onPointerUp = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      isPressed = false;
      const state = getCursorState();
      applyVariantVisuals(state.variant, state.label, false);
    };

    // Pooled click pulse animation (zero DOM insertion/removal)
    const unsubscribePulse = subscribeClickPulse(({ x, y, accent }) => {
      const pulseEl = pulseRefs.current[pulseIndex];
      pulseIndex = (pulseIndex + 1) % PULSE_POOL_SIZE;
      if (!pulseEl) return;

      pulseEl.style.borderColor =
        accent === "accent" ? "var(--accent)" : "var(--primary)";

      gsap.killTweensOf(pulseEl);
      gsap.fromTo(
        pulseEl,
        {
          x,
          y,
          scale: 0.28,
          opacity: 0.72,
        },
        {
          scale: 1.75,
          opacity: 0,
          duration: 0.48,
          ease: EASING.expressive,
        }
      );
    });

    const unsubscribeState = subscribeCursorState((state) => {
      currentVariant = state.variant;
      applyVariantVisuals(state.variant, state.label, isPressed);
    });

    const tick = (_time: number, deltaTimeMs: number) => {
      if (!isVisible) return;

      const dt = Math.min(Math.max(deltaTimeMs / 1000, 0.001), 0.05);
      const state = getCursorState();

      // Magnetic attraction nudges target center toward interactive anchor
      let ringTargetX = pointerX;
      let ringTargetY = pointerY;
      let coreTargetX = pointerX;
      let coreTargetY = pointerY;

      if (state.magneticElement && state.magneticPull > 0) {
        const rect = state.magneticElement.getBoundingClientRect();
        if (rect.width > 0 && rect.height > 0) {
          const cx = rect.left + rect.width / 2;
          const cy = rect.top + rect.height / 2;
          const pull = state.magneticPull;
          ringTargetX = pointerX + (cx - pointerX) * (pull * 1.15);
          ringTargetY = pointerY + (cy - pointerY) * (pull * 1.15);
          coreTargetX = pointerX + (cx - pointerX) * (pull * 0.42);
          coreTargetY = pointerY + (cy - pointerY) * (pull * 0.42);
        }
      }

      coreX = damp(coreX, coreTargetX, 44, dt);
      coreY = damp(coreY, coreTargetY, 44, dt);
      ringX = damp(ringX, ringTargetX, 15, dt);
      ringY = damp(ringY, ringTargetY, 15, dt);
      trailX = damp(trailX, pointerX, 8.5, dt);
      trailY = damp(trailY, pointerY, 8.5, dt);

      coreSetX(coreX);
      coreSetY(coreY);
      ringSetX(ringX);
      ringSetY(ringY);
      trailSetX(trailX);
      trailSetY(trailY);

      // Subtle motion stretch along trajectory for fluid organic trail
      const vx = pointerX - prevPointerX;
      const vy = pointerY - prevPointerY;
      prevPointerX = damp(prevPointerX, pointerX, 18, dt);
      prevPointerY = damp(prevPointerY, pointerY, 18, dt);

      const speed = Math.hypot(vx, vy);
      if (speed > 0.6 && currentVariant !== "text") {
        const stretch = clamp(speed * 0.006, 0, 0.24);
        const angle = (Math.atan2(vy, vx) * 180) / Math.PI;
        trailSetScaleX(1 + stretch);
        trailSetScaleY(1 - stretch * 0.45);
        trailSetRot(angle);
      } else {
        trailSetScaleX(1);
        trailSetScaleY(1);
      }
    };

    gsap.ticker.add(tick);
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    document.addEventListener("pointerover", onPointerOver, { passive: true });
    window.addEventListener("pointerdown", onPointerDown, { passive: true });
    window.addEventListener("pointerup", onPointerUp, { passive: true });
    window.addEventListener("touchstart", hideCursor, { passive: true });
    document.documentElement.addEventListener("mouseleave", hideCursor);
    window.addEventListener("blur", hideCursor);

    return () => {
      gsap.ticker.remove(tick);
      unsubscribePulse();
      unsubscribeState();
      window.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("pointerover", onPointerOver);
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("touchstart", hideCursor);
      document.documentElement.removeEventListener("mouseleave", hideCursor);
      window.removeEventListener("blur", hideCursor);
      document.documentElement.classList.remove("has-custom-cursor");
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <div
      ref={rootRef}
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none z-[9999] overflow-hidden opacity-0 select-none"
    >
      {/* Pooled Click Feedback Rings */}
      {Array.from({ length: PULSE_POOL_SIZE }).map((_, idx) => (
        <span
          key={`cursor-pulse-${idx}`}
          ref={(node) => {
            pulseRefs.current[idx] = node;
          }}
          className="fixed top-0 left-0 w-10 h-10 -ml-5 -mt-5 rounded-full border border-[var(--primary)] opacity-0 will-change-transform"
        />
      ))}

      {/* Subtle Leaf-Silhouetted Velocity-Responsive Trailing Aura */}
      <div
        ref={trailRef}
        className="fixed top-0 left-0 w-6 h-6 -ml-3 -mt-3 rounded-[75%_15%_75%_15%] bg-[var(--accent)] opacity-0 will-change-transform"
      />

      {/* Smooth Inertia Context Ring */}
      <div
        ref={ringRef}
        className="fixed top-0 left-0 -translate-x-1/2 -translate-y-1/2 w-[34px] h-[34px] rounded-full border flex items-center justify-center will-change-transform"
        style={{
          borderColor: "rgba(var(--cursor-rgb), 0.55)",
        }}
      >
        <span
          ref={badgeRef}
          className="text-[9px] font-mono font-semibold tracking-[0.14em] uppercase text-[var(--foreground)] opacity-0 leading-none select-none"
        />
      </div>

      {/* Precision Cursor Core */}
      <div
        ref={coreRef}
        className="fixed top-0 left-0 w-2 h-2 -ml-1 -mt-1 rounded-full bg-[var(--primary)] shadow-[0_0_0_1px_var(--background)] will-change-transform"
      />
    </div>
  );
}
