import gsap from "gsap";
import { EASING } from "./constants";
import { clamp, computeMagneticOffset } from "./interpolation";

export interface ClickPulseEvent {
  x: number;
  y: number;
  accent?: "primary" | "accent";
}

type ClickPulseListener = (event: ClickPulseEvent) => void;

const clickPulseListeners = new Set<ClickPulseListener>();

export function subscribeClickPulse(listener: ClickPulseListener): () => void {
  clickPulseListeners.add(listener);
  return () => {
    clickPulseListeners.delete(listener);
  };
}

/**
 * Emits a visual click pulse at viewport coordinates to subscribed cursor/feedback layers.
 */
export function triggerClickPulse(
  x: number,
  y: number,
  accent: "primary" | "accent" = "primary"
): void {
  const payload: ClickPulseEvent = { x, y, accent };
  clickPulseListeners.forEach((listener) => listener(payload));
}

/**
 * Detects whether the user currently interacts with a fine hover-capable pointer.
 */
export function isFinePointerDevice(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(hover: hover) and (pointer: fine)").matches;
}

export interface MagneticOptions {
  strength?: number;
  maxOffset?: number;
  hoverScale?: number;
  pressScale?: number;
  duration?: number;
}

/**
 * Attaches smooth GSAP-powered magnetic pointer attraction, hover lift,
 * and click compression directly to a DOM element with zero React re-renders.
 */
export function attachMagnetic(
  el: HTMLElement,
  options: MagneticOptions = {}
): () => void {
  const {
    strength = 0.24,
    maxOffset = 14,
    hoverScale = 1.018,
    pressScale = 0.968,
    duration = 0.52,
  } = options;

  if (!isFinePointerDevice()) {
    return () => {};
  }

  const xTo = gsap.quickTo(el, "x", { duration, ease: EASING.smooth });
  const yTo = gsap.quickTo(el, "y", { duration, ease: EASING.smooth });
  const scaleTo = gsap.quickTo(el, "scale", {
    duration: 0.28,
    ease: EASING.delicate,
  });

  let cachedRect: DOMRect | null = null;
  let isHovered = false;

  const onPointerEnter = (e: PointerEvent) => {
    if (e.pointerType === "touch") return;
    isHovered = true;
    cachedRect = el.getBoundingClientRect();
    scaleTo(hoverScale);
  };

  const onPointerMove = (e: PointerEvent) => {
    if (e.pointerType === "touch") return;
    if (!cachedRect) cachedRect = el.getBoundingClientRect();
    const { x, y } = computeMagneticOffset(
      e.clientX,
      e.clientY,
      cachedRect,
      strength,
      maxOffset
    );
    xTo(x);
    yTo(y);
  };

  const onPointerDown = (e: PointerEvent) => {
    if (e.pointerType === "touch") return;
    scaleTo(pressScale);
  };

  const onPointerUp = (e: PointerEvent) => {
    if (e.pointerType === "touch") return;
    scaleTo(isHovered ? hoverScale : 1);
  };

  const reset = () => {
    isHovered = false;
    cachedRect = null;
    xTo(0);
    yTo(0);
    scaleTo(1);
  };

  el.addEventListener("pointerenter", onPointerEnter, { passive: true });
  el.addEventListener("pointermove", onPointerMove, { passive: true });
  el.addEventListener("pointerdown", onPointerDown, { passive: true });
  el.addEventListener("pointerup", onPointerUp, { passive: true });
  el.addEventListener("pointerleave", reset, { passive: true });
  el.addEventListener("blur", reset, { passive: true });

  return () => {
    el.removeEventListener("pointerenter", onPointerEnter);
    el.removeEventListener("pointermove", onPointerMove);
    el.removeEventListener("pointerdown", onPointerDown);
    el.removeEventListener("pointerup", onPointerUp);
    el.removeEventListener("pointerleave", reset);
    el.removeEventListener("blur", reset);
    gsap.killTweensOf(el);
    gsap.set(el, { clearProps: "transform" });
  };
}

export interface InteractiveSurfaceOptions {
  maxTiltDeg?: number;
  pressScale?: number;
  enableTilt?: boolean;
}

/**
 * Attaches restrained pointer tracking, CSS highlight coordinates (--pointer-x, --pointer-y),
 * subtle tilt, and click compression to card/panel surfaces without interfering with vertical scroll reveals.
 */
export function attachInteractiveSurface(
  el: HTMLElement,
  options: InteractiveSurfaceOptions = {}
): () => void {
  const {
    maxTiltDeg = 1.6,
    pressScale = 0.992,
    enableTilt = true,
  } = options;

  if (!isFinePointerDevice()) {
    return () => {};
  }

  gsap.set(el, { transformPerspective: 1100 });

  const rotXTo = enableTilt
    ? gsap.quickTo(el, "rotateX", { duration: 0.65, ease: EASING.smooth })
    : null;
  const rotYTo = enableTilt
    ? gsap.quickTo(el, "rotateY", { duration: 0.65, ease: EASING.smooth })
    : null;
  const scaleTo = gsap.quickTo(el, "scale", {
    duration: 0.28,
    ease: EASING.delicate,
  });

  let rect: DOMRect | null = null;

  const updatePointerCss = (clientX: number, clientY: number) => {
    if (!rect) rect = el.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;

    const px = clamp(((clientX - rect.left) / rect.width) * 100, 0, 100);
    const py = clamp(((clientY - rect.top) / rect.height) * 100, 0, 100);

    el.style.setProperty("--pointer-x", `${px.toFixed(1)}%`);
    el.style.setProperty("--pointer-y", `${py.toFixed(1)}%`);

    if (rotXTo && rotYTo) {
      const nx = (px / 100 - 0.5) * 2;
      const ny = (py / 100 - 0.5) * 2;
      rotXTo(-ny * maxTiltDeg);
      rotYTo(nx * maxTiltDeg);
    }
  };

  const onPointerEnter = (e: PointerEvent) => {
    if (e.pointerType === "touch") return;
    rect = el.getBoundingClientRect();
    el.style.setProperty("--pointer-active", "1");
    updatePointerCss(e.clientX, e.clientY);
  };

  const onPointerMove = (e: PointerEvent) => {
    if (e.pointerType === "touch") return;
    updatePointerCss(e.clientX, e.clientY);
  };

  const onPointerDown = (e: PointerEvent) => {
    if (e.pointerType === "touch") return;
    // Only compress surface when not interacting with a nested button/link directly
    const target = e.target as Element | null;
    if (target?.closest("a, button, input, textarea")) return;
    scaleTo(pressScale);
  };

  const onPointerUp = () => {
    scaleTo(1);
  };

  const reset = () => {
    rect = null;
    el.style.setProperty("--pointer-active", "0");
    if (rotXTo) rotXTo(0);
    if (rotYTo) rotYTo(0);
    scaleTo(1);
  };

  el.addEventListener("pointerenter", onPointerEnter, { passive: true });
  el.addEventListener("pointermove", onPointerMove, { passive: true });
  el.addEventListener("pointerdown", onPointerDown, { passive: true });
  el.addEventListener("pointerup", onPointerUp, { passive: true });
  el.addEventListener("pointerleave", reset, { passive: true });

  return () => {
    el.removeEventListener("pointerenter", onPointerEnter);
    el.removeEventListener("pointermove", onPointerMove);
    el.removeEventListener("pointerdown", onPointerDown);
    el.removeEventListener("pointerup", onPointerUp);
    el.removeEventListener("pointerleave", reset);
    el.style.removeProperty("--pointer-active");
    el.style.removeProperty("--pointer-x");
    el.style.removeProperty("--pointer-y");
    gsap.killTweensOf(el, "rotateX,rotateY,scale");
    gsap.set(el, { clearProps: "rotateX,rotateY,scale,transformPerspective" });
  };
}
