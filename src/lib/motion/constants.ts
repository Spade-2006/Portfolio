/**
 * Shared Motion Constants, Easings, and Scroll Choreography Presets
 * Tailored for a warm, editorial autumn aesthetic — fluid, calm, and cohesive.
 */

export const EASING = {
  // Smooth editorial entrances & exits (no aggressive spring overshoot)
  smooth: "power3.out",
  expressive: "power4.out",
  delicate: "power2.out",
  inOut: "power3.inOut",
  softInOut: "sine.inOut",
  linear: "none",
} as const;

export const DURATION = {
  instant: 0.16,
  fast: 0.35,
  base: 0.68,
  slow: 0.92,
  luxurious: 1.25,
} as const;

export const STAGGER = {
  char: 0.012,
  word: 0.026,
  tight: 0.045,
  base: 0.085,
  relaxed: 0.14,
} as const;

export const SCROLL_TRIGGER = {
  sectionStart: "top 86%",
  blockStart: "top 88%",
  footerStart: "top 92%",
  toggleActions: "play none none none",
  // Tight scrub keeps scroll-linked parallax responsive alongside Lenis smoothing
  scrub: 0.3,
} as const;

export const LENIS_CONFIG = {
  lerp: 0.09,
  wheelMultiplier: 0.92,
  touchMultiplier: 1.35,
} as const;
