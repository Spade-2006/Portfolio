import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { EASING, DURATION } from "./constants";

let isConfigured = false;

/**
 * Initializes and registers GSAP + ScrollTrigger safely on client-side.
 */
export function initGSAP() {
  if (typeof window === "undefined") {
    return { gsap, ScrollTrigger };
  }

  if (isConfigured) {
    return { gsap, ScrollTrigger };
  }

  gsap.registerPlugin(ScrollTrigger);

  gsap.defaults({
    ease: EASING.smooth,
    duration: DURATION.base,
  });

  ScrollTrigger.config({
    autoRefreshEvents: "visibilitychange,DOMContentLoaded,load,resize",
    ignoreMobileResize: true,
  });

  isConfigured = true;
  return { gsap, ScrollTrigger };
}

export { gsap, ScrollTrigger };
