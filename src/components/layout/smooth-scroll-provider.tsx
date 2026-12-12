"use client";

import React, { useEffect, useRef } from "react";
import Lenis from "lenis";
import { initGSAP, LENIS_CONFIG, useReducedMotion } from "@/lib/motion";

export interface SmoothScrollProviderProps {
  children: React.ReactNode;
}

function extractSectionHash(href: string | null): string | null {
  if (!href) return null;
  if (href.startsWith("#") && href.length > 1) {
    return href;
  }
  if (href.startsWith("/#") && href.length > 2) {
    return href.slice(1);
  }
  return null;
}

export function SmoothScrollProvider({ children }: SmoothScrollProviderProps) {
  const lenisRef = useRef<Lenis | null>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    document.documentElement.style.scrollPaddingTop = "64px";

    if (reducedMotion) {
      const handleReducedMotionClick = (e: MouseEvent) => {
        if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) {
          return;
        }

        const target = (e.target as HTMLElement).closest("a");
        if (!target) return;

        const href = target.getAttribute("href");

        if (
          (href === "/" || href === "/#hero" || href === "#hero") &&
          typeof window !== "undefined" &&
          window.location.pathname === "/"
        ) {
          e.preventDefault();
          if (document.body.style.overflow === "hidden") {
            document.body.style.overflow = "";
          }
          window.scrollTo({ top: 0, behavior: "auto" });
          if (window.location.hash) {
            window.history.pushState(null, "", "/");
          }
          return;
        }

        const hash = extractSectionHash(href);
        if (!hash) return;

        if (
          typeof window !== "undefined" &&
          window.location.pathname !== "/" &&
          href?.startsWith("/#")
        ) {
          return;
        }

        const element = document.querySelector(hash);
        if (element) {
          e.preventDefault();
          if (document.body.style.overflow === "hidden") {
            document.body.style.overflow = "";
          }
          element.scrollIntoView({ behavior: "auto" });
          if (window.location.hash !== hash) {
            window.history.pushState(null, "", hash);
          }
          (element as HTMLElement).setAttribute("tabindex", "-1");
          (element as HTMLElement).focus({ preventScroll: true });
        }
      };

      const handleReducedScrollTop = () => {
        window.scrollTo({ top: 0, behavior: "auto" });
      };

      document.addEventListener("click", handleReducedMotionClick);
      window.addEventListener("portfolio:scroll-top", handleReducedScrollTop);
      return () => {
        document.documentElement.style.scrollPaddingTop = "";
        document.removeEventListener("click", handleReducedMotionClick);
        window.removeEventListener("portfolio:scroll-top", handleReducedScrollTop);
      };
    }

    const { ScrollTrigger, gsap } = initGSAP();

    const lenis = new Lenis({
      lerp: LENIS_CONFIG.lerp,
      smoothWheel: true,
      wheelMultiplier: LENIS_CONFIG.wheelMultiplier,
      touchMultiplier: LENIS_CONFIG.touchMultiplier,
      orientation: "vertical",
      gestureOrientation: "vertical",
    });

    lenisRef.current = lenis;
    lenis.on("scroll", ScrollTrigger.update);

    const updateTicker = (time: number) => {
      lenis.raf(time * 1000);
    };

    gsap.ticker.add(updateTicker);
    gsap.ticker.lagSmoothing(0);

    // Refresh ScrollTrigger once web fonts settle so trigger offsets are exact
    let fontsCancelled = false;
    if (typeof document !== "undefined" && document.fonts?.ready) {
      document.fonts.ready.then(() => {
        if (!fontsCancelled) {
          ScrollTrigger.refresh();
        }
      });
    }

    const handleAnchorClick = (e: MouseEvent) => {
      if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) {
        return;
      }

      const target = (e.target as HTMLElement).closest("a");
      if (!target) return;

      const href = target.getAttribute("href");

      if (
        (href === "/" || href === "/#hero" || href === "#hero") &&
        typeof window !== "undefined" &&
        window.location.pathname === "/"
      ) {
        e.preventDefault();
        if (document.body.style.overflow === "hidden") {
          document.body.style.overflow = "";
        }
        lenis.scrollTo(0, { duration: 1.05 });
        if (window.location.hash) {
          window.history.pushState(null, "", "/");
        }
        return;
      }

      const hash = extractSectionHash(href);
      if (!hash) return;

      if (
        typeof window !== "undefined" &&
        window.location.pathname !== "/" &&
        href?.startsWith("/#")
      ) {
        return;
      }

      const element = document.querySelector(hash);
      if (element) {
        e.preventDefault();

        if (document.body.style.overflow === "hidden") {
          document.body.style.overflow = "";
        }

        lenis.scrollTo(element as HTMLElement, {
          offset: -64,
          duration: 1.05,
        });

        if (window.location.hash !== hash) {
          window.history.pushState(null, "", hash);
        }

        (element as HTMLElement).setAttribute("tabindex", "-1");
        (element as HTMLElement).focus({ preventScroll: true });
      }
    };

    const handleScrollTop = () => {
      lenis.scrollTo(0, { duration: 1.05 });
      if (window.location.hash) {
        window.history.pushState(null, "", "/");
      }
    };

    document.addEventListener("click", handleAnchorClick);
    window.addEventListener("portfolio:scroll-top", handleScrollTop);

    let initialTimer: ReturnType<typeof setTimeout> | null = null;
    if (typeof window !== "undefined" && window.location.hash) {
      const initialHash = window.location.hash;
      const initialElement = document.querySelector(initialHash);
      if (initialElement) {
        initialTimer = setTimeout(() => {
          lenis.scrollTo(initialElement as HTMLElement, {
            offset: -64,
            immediate: true,
          });
        }, 80);
      }
    }

    const handleHashChange = () => {
      if (typeof window === "undefined") return;
      const currentHash = window.location.hash;
      if (!currentHash) return;
      const element = document.querySelector(currentHash);
      if (element) {
        lenis.scrollTo(element as HTMLElement, {
          offset: -64,
          duration: 1.05,
        });
      }
    };

    window.addEventListener("hashchange", handleHashChange);

    return () => {
      fontsCancelled = true;
      if (initialTimer) {
        clearTimeout(initialTimer);
      }
      document.documentElement.style.scrollPaddingTop = "";
      document.removeEventListener("click", handleAnchorClick);
      window.removeEventListener("portfolio:scroll-top", handleScrollTop);
      window.removeEventListener("hashchange", handleHashChange);
      gsap.ticker.remove(updateTicker);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [reducedMotion]);

  return <>{children}</>;
}
