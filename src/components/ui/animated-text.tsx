"use client";

import React, { useEffect, useRef } from "react";
import { EASING, SCROLL_TRIGGER, gsap, initGSAP, useReducedMotion } from "@/lib/motion";

export interface MaskedHeadingProps {
  as?: "h1" | "h2" | "h3" | "h4" | "p" | "div";
  text: string;
  className?: string;
  wordClassName?: string;
}

/**
 * MaskedHeading
 * Accessible word-by-word masked reveal heading.
 * Preserves screen reader accessibility with `aria-label` while splitting words
 * into masked overflow-hidden containers for GSAP animations.
 */
export function MaskedHeading({
  as: Tag = "h2",
  text,
  className = "",
  wordClassName = "",
}: MaskedHeadingProps) {
  const words = text.split(" ");

  return (
    <Tag className={className} aria-label={text}>
      {words.map((word, i) => (
        <span
          key={i}
          className="inline-block overflow-hidden mr-[0.22em] align-top"
          aria-hidden="true"
        >
          <span className={`inline-block will-change-transform ${wordClassName}`}>
            {word}
          </span>
        </span>
      ))}
    </Tag>
  );
}

export interface EditorialKickerProps {
  text: string;
  className?: string;
  charClassName?: string;
}

/**
 * EditorialKicker
 * Character-level animation for short editorial tags and kickers.
 * Retains single string accessibility for assistive technologies.
 */
export function EditorialKicker({
  text,
  className = "",
  charClassName = "",
}: EditorialKickerProps) {
  const chars = Array.from(text);

  return (
    <span className={`inline-block select-none ${className}`} aria-label={text}>
      {chars.map((char, i) => (
        <span
          key={i}
          className={`inline-block will-change-transform ${charClassName}`}
          aria-hidden="true"
        >
          {char === " " ? "\u00A0" : char}
        </span>
      ))}
    </span>
  );
}

export interface NumericCounterProps {
  value: number;
  padZero?: boolean;
  className?: string;
  duration?: number;
}

/**
 * NumericCounter
 * Refined numeric counting/rolling effect for genuine statistics and indices.
 * SSR-safe, zero CLS, and respects reduced-motion.
 */
export function NumericCounter({
  value,
  padZero = false,
  className = "",
  duration = 1.0,
}: NumericCounterProps) {
  const reducedMotion = useReducedMotion();
  const counterRef = useRef<HTMLSpanElement>(null);
  const formattedTarget = padZero && value < 10 ? `0${value}` : `${value}`;

  useEffect(() => {
    if (reducedMotion || !counterRef.current) return;
    initGSAP();

    const el = counterRef.current;
    const obj = { val: 0 };
    el.textContent = padZero && value < 10 ? "00" : "0";

    const tween = gsap.to(obj, {
      scrollTrigger: {
        trigger: el,
        start: SCROLL_TRIGGER.footerStart,
        toggleActions: SCROLL_TRIGGER.toggleActions,
      },
      val: value,
      duration,
      ease: EASING.delicate,
      onUpdate: () => {
        const rounded = Math.round(obj.val);
        el.textContent = padZero && rounded < 10 ? `0${rounded}` : `${rounded}`;
      },
    });

    return () => {
      tween.scrollTrigger?.kill();
      tween.kill();
    };
  }, [value, padZero, duration, reducedMotion]);

  return (
    <span ref={counterRef} className={className}>
      {formattedTarget}
    </span>
  );
}
