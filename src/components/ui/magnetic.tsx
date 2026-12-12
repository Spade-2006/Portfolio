"use client";

import React, { useEffect, useRef } from "react";
import {
  CursorVariant,
  attachMagnetic,
  useReducedMotion,
} from "@/lib/motion";

export interface MagneticProps {
  children: React.ReactElement;
  strength?: number;
  maxOffset?: number;
  hoverScale?: number;
  pressScale?: number;
  cursorVariant?: CursorVariant;
  cursorLabel?: string;
  className?: string;
}

/**
 * Interactive magnetic wrapper built on the shared GSAP motion engine.
 * Provides clamped pointer attraction, hover lift, press compression,
 * and automatic custom cursor attraction metadata.
 */
export function Magnetic({
  children,
  strength = 0.24,
  maxOffset = 14,
  hoverScale = 1.018,
  pressScale = 0.968,
  cursorVariant = "button",
  cursorLabel,
  className = "",
}: MagneticProps) {
  const ref = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const el = ref.current;
    if (!el || reducedMotion) return;

    return attachMagnetic(el, {
      strength,
      maxOffset,
      hoverScale,
      pressScale,
    });
  }, [reducedMotion, strength, maxOffset, hoverScale, pressScale]);

  return (
    <div
      ref={ref}
      data-magnetic="true"
      data-cursor={cursorVariant}
      data-cursor-label={cursorLabel}
      data-cursor-magnetic="true"
      className={`inline-block will-change-transform ${className}`}
    >
      {children}
    </div>
  );
}
