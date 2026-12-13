"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import { isIntroDone, onIntroDone } from "@/lib/intro";

export default function SmoothScroll() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const lenis = new Lenis({ autoRaf: true, lerp: 0.09, anchors: true });
    // Hold the page still while the opening plays.
    if (!isIntroDone()) lenis.stop();
    const off = onIntroDone(() => lenis.start());
    return () => {
      off();
      lenis.destroy();
    };
  }, []);
  return null;
}
