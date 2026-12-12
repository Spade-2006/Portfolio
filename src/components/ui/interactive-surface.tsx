"use client";

import React, { useEffect, useRef } from "react";
import {
  CursorVariant,
  attachInteractiveSurface,
  useReducedMotion,
} from "@/lib/motion";

export interface InteractiveSurfaceProps
  extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  maxTiltDeg?: number;
  pressScale?: number;
  enableTilt?: boolean;
  cursorVariant?: CursorVariant;
  cursorLabel?: string;
}

/**
 * Reusable interactive container adding subtle pointer-tracked surface sheen,
 * controlled perspective depth, press feedback, and cursor state hints
 * without mutating layout or conflicting with vertical scroll reveals.
 */
export function InteractiveSurface({
  children,
  className = "",
  maxTiltDeg = 1.5,
  pressScale = 0.992,
  enableTilt = true,
  cursorVariant = "card",
  cursorLabel,
  ...rest
}: InteractiveSurfaceProps) {
  const ref = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const el = ref.current;
    if (!el || reducedMotion) return;

    return attachInteractiveSurface(el, {
      maxTiltDeg,
      pressScale,
      enableTilt,
    });
  }, [reducedMotion, maxTiltDeg, pressScale, enableTilt]);

  return (
    <div
      ref={ref}
      data-interactive-surface="true"
      data-cursor={cursorVariant}
      data-cursor-label={cursorLabel}
      className={`interactive-surface relative will-change-transform ${className}`}
      {...rest}
    >
      {children}
    </div>
  );
}
