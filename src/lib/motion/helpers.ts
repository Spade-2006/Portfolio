import gsap from "gsap";
import { EASING, DURATION, STAGGER, SCROLL_TRIGGER } from "./constants";

export interface TextRevealOptions {
  y?: number;
  duration?: number;
  stagger?: number;
  delay?: number;
  ease?: string;
}

/**
 * Creates a staggered entrance reveal animation for text elements (words, lines, or letters).
 */
export function createTextRevealTween(
  targets: gsap.DOMTarget,
  options: TextRevealOptions = {}
): gsap.core.Tween {
  const {
    y = 28,
    duration = DURATION.slow,
    stagger = STAGGER.tight,
    delay = 0,
    ease = EASING.expressive,
  } = options;

  return gsap.from(targets, {
    y,
    opacity: 0,
    stagger,
    duration,
    ease,
    delay,
  });
}

/**
 * Creates a subtle scroll-triggered fade & lift for section headers or blocks.
 */
export function createScrollLiftTween(
  trigger: gsap.DOMTarget,
  targets: gsap.DOMTarget,
  start: string = SCROLL_TRIGGER.sectionStart
): gsap.core.Tween {
  return gsap.from(targets, {
    scrollTrigger: {
      trigger,
      start,
      toggleActions: SCROLL_TRIGGER.toggleActions,
    },
    y: 24,
    opacity: 0,
    duration: DURATION.base,
    ease: EASING.smooth,
  });
}

export interface StaggerRevealOptions {
  y?: number;
  duration?: number;
  stagger?: number;
  ease?: string;
  start?: string;
}

/**
 * Scroll-triggered staggered reveal for lists, cards, or line-by-line blocks.
 */
export function createStaggerRevealTween(
  trigger: gsap.DOMTarget,
  targets: gsap.DOMTarget,
  options: StaggerRevealOptions = {}
): gsap.core.Tween {
  const {
    y = 20,
    duration = DURATION.base,
    stagger = STAGGER.base,
    ease = EASING.smooth,
    start = SCROLL_TRIGGER.blockStart,
  } = options;

  return gsap.from(targets, {
    scrollTrigger: {
      trigger,
      start,
      toggleActions: SCROLL_TRIGGER.toggleActions,
    },
    y,
    opacity: 0,
    stagger,
    duration,
    ease,
  });
}

export interface ParallaxOptions {
  y?: number;
  yPercent?: number;
  scrub?: number | boolean;
  start?: string;
  end?: string;
}

/**
 * Lightweight, GPU-friendly scroll-linked parallax for depth layers.
 */
export function createParallaxTween(
  trigger: gsap.DOMTarget,
  target: gsap.DOMTarget,
  options: ParallaxOptions = {}
): gsap.core.Tween {
  const {
    y,
    yPercent,
    scrub = SCROLL_TRIGGER.scrub,
    start = "top bottom",
    end = "bottom top",
  } = options;

  return gsap.to(target, {
    ...(y !== undefined ? { y } : {}),
    ...(yPercent !== undefined ? { yPercent } : {}),
    ease: EASING.linear,
    scrollTrigger: {
      trigger,
      start,
      end,
      scrub,
    },
  });
}

