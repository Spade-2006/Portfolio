"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { flushSync } from "react-dom";
import gsap from "gsap";
import type {
  ResolvedTheme,
  Theme,
  ThemeContextValue,
  ThemeTransitionOrigin,
} from "@/types/theme";
import { siteConfig } from "@/config";

const THEME_STORAGE_KEY = siteConfig.themeStorageKey;

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);

interface ViewTransitionHandle {
  finished: Promise<void>;
  ready: Promise<void>;
  skipTransition: () => void;
}

type DocumentWithViewTransition = Document & {
  startViewTransition?: (updateCallback: () => void) => ViewTransitionHandle;
};

function getSystemTheme(): ResolvedTheme {
  if (typeof window === "undefined") return "light";
  return window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
}

function getStoredTheme(): Theme | null {
  if (typeof window === "undefined") return null;
  try {
    return localStorage.getItem(THEME_STORAGE_KEY) as Theme | null;
  } catch {
    return null;
  }
}

function resolveTargetTheme(target: Theme): ResolvedTheme {
  if (target === "system") return getSystemTheme();
  return target;
}

function applyThemeAttributes(resolved: ResolvedTheme): void {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  if (resolved === "dark") {
    root.classList.add("dark");
    root.setAttribute("data-theme", "dark");
  } else {
    root.classList.remove("dark");
    root.setAttribute("data-theme", "light");
  }
}

function subscribe(callback: () => void) {
  if (typeof window === "undefined") return () => {};

  const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
  const handleStorage = (event: StorageEvent) => {
    if (event.key === THEME_STORAGE_KEY) {
      callback();
    }
  };

  window.addEventListener("storage", handleStorage);
  mediaQuery.addEventListener("change", callback);

  return () => {
    window.removeEventListener("storage", handleStorage);
    mediaQuery.removeEventListener("change", callback);
  };
}

export function useIsMounted(): boolean {
  return useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );
}

export function ThemeProvider({
  children,
  defaultTheme = "light",
}: {
  children: React.ReactNode;
  defaultTheme?: Theme;
}) {
  const isMounted = useIsMounted();

  const [theme, setThemeState] = useState<Theme>(() => {
    return getStoredTheme() || defaultTheme;
  });

  const resolvedTheme: ResolvedTheme = useMemo(() => {
    if (!isMounted) return defaultTheme === "dark" ? "dark" : "light";
    if (theme === "system") return getSystemTheme();
    return theme;
  }, [theme, isMounted, defaultTheme]);

  const activeTransitionRef = useRef<ViewTransitionHandle | null>(null);
  const transitionTimerRef = useRef<number | null>(null);
  const transitionSeqRef = useRef(0);
  const sweepHaloRef = useRef<HTMLDivElement>(null);
  const sweepCrestRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isMounted) return;
    applyThemeAttributes(resolvedTheme);
  }, [resolvedTheme, isMounted]);

  useEffect(() => {
    const unsubscribe = subscribe(() => {
      const stored = getStoredTheme();
      if (stored) {
        setThemeState(stored);
      }
    });
    return unsubscribe;
  }, []);

  const triggerSweepOverlay = useCallback(
    (origin: ThemeTransitionOrigin, maxRadius: number, toDark: boolean) => {
      const haloEl = sweepHaloRef.current;
      const crestEl = sweepCrestRef.current;
      if (!haloEl || !crestEl) return;

      gsap.killTweensOf([haloEl, crestEl]);

      // Position centered at origin and expand organically across viewport
      const targetDiameter = maxRadius * 2.15;

      haloEl.style.background = toDark
        ? "radial-gradient(circle, rgba(232, 116, 42, 0.24) 0%, rgba(28, 20, 16, 0.22) 48%, transparent 72%)"
        : "radial-gradient(circle, rgba(242, 181, 68, 0.28) 0%, rgba(194, 65, 12, 0.14) 50%, transparent 72%)";

      crestEl.style.borderColor = toDark
        ? "rgba(232, 116, 42, 0.55)"
        : "rgba(242, 181, 68, 0.65)";

      gsap.fromTo(
        haloEl,
        {
          left: origin.x,
          top: origin.y,
          width: 48,
          height: 48,
          xPercent: -50,
          yPercent: -50,
          scale: 1,
          opacity: 0.9,
        },
        {
          scale: targetDiameter / 48,
          opacity: 0,
          duration: 0.78,
          ease: "power3.out",
          clearProps: "opacity",
        }
      );

      gsap.fromTo(
        crestEl,
        {
          left: origin.x,
          top: origin.y,
          width: 40,
          height: 40,
          xPercent: -50,
          yPercent: -50,
          scale: 0.85,
          rotation: toDark ? -18 : 18,
          opacity: 0.88,
        },
        {
          scale: targetDiameter / 40,
          rotation: toDark ? 24 : -24,
          opacity: 0,
          duration: 0.72,
          ease: "cubic-bezier(0.22, 1, 0.36, 1)",
          clearProps: "opacity",
        }
      );
    },
    []
  );

  const setTheme = useCallback(
    (newTheme: Theme, origin?: ThemeTransitionOrigin) => {
      try {
        localStorage.setItem(THEME_STORAGE_KEY, newTheme);
      } catch {
        // Ignore storage errors in restricted browsing modes
      }

      if (typeof window === "undefined" || typeof document === "undefined") {
        setThemeState(newTheme);
        return;
      }

      const nextResolved = resolveTargetTheme(newTheme);
      const prefersReduced = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;

      // Dispatch gentle environmental leaf breeze reaction
      window.dispatchEvent(
        new CustomEvent("portfolio:theme-breeze", {
          detail: { resolvedTheme: nextResolved },
        })
      );

      // Immediate zero-animation switch for reduced-motion accessibility
      if (prefersReduced) {
        activeTransitionRef.current?.skipTransition();
        setThemeState(newTheme);
        applyThemeAttributes(nextResolved);
        return;
      }

      transitionSeqRef.current += 1;
      const currentSeq = transitionSeqRef.current;

      // Abort any in-flight ViewTransition so rapid toggling never stacks broken frames
      if (activeTransitionRef.current) {
        try {
          activeTransitionRef.current.skipTransition();
        } catch {
          // Ignore already-finished transitions
        }
        activeTransitionRef.current = null;
      }

      if (transitionTimerRef.current !== null) {
        window.clearTimeout(transitionTimerRef.current);
      }

      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const ox = origin?.x ?? vw - 52;
      const oy = origin?.y ?? 32;
      const maxRadius = Math.hypot(
        Math.max(ox, vw - ox),
        Math.max(oy, vh - oy)
      );

      const root = document.documentElement;
      root.style.setProperty("--theme-origin-x", `${ox}px`);
      root.style.setProperty("--theme-origin-y", `${oy}px`);
      root.style.setProperty("--theme-radius", `${Math.ceil(maxRadius)}px`);

      triggerSweepOverlay({ x: ox, y: oy }, maxRadius, nextResolved === "dark");

      const docWithVT = document as DocumentWithViewTransition;

      if (typeof docWithVT.startViewTransition === "function") {
        root.classList.remove("theme-transitioning");
        const vt = docWithVT.startViewTransition(() => {
          flushSync(() => {
            setThemeState(newTheme);
          });
          applyThemeAttributes(nextResolved);
        });

        activeTransitionRef.current = vt;

        vt.ready
          .then(() => {
            if (transitionSeqRef.current !== currentSeq) return;
            document.documentElement.animate(
              {
                clipPath: [
                  `circle(0px at ${ox}px ${oy}px)`,
                  `circle(${Math.ceil(maxRadius)}px at ${ox}px ${oy}px)`,
                ],
              },
              {
                duration: 660,
                easing: "cubic-bezier(0.22, 1, 0.36, 1)",
                pseudoElement: "::view-transition-new(root)",
              }
            );
          })
          .catch(() => {
            // Safely fallback if transition was skipped by rapid subsequent click
          });

        vt.finished.finally(() => {
          if (activeTransitionRef.current === vt) {
            activeTransitionRef.current = null;
          }
        });
      } else {
        // Fallback smooth CSS cross-dissolve paired with GSAP radial amber light sweep
        root.classList.add("theme-transitioning");
        setThemeState(newTheme);
        applyThemeAttributes(nextResolved);
        transitionTimerRef.current = window.setTimeout(() => {
          if (transitionSeqRef.current === currentSeq) {
            root.classList.remove("theme-transitioning");
          }
        }, 420);
      }
    },
    [triggerSweepOverlay]
  );

  const toggleTheme = useCallback(
    (origin?: ThemeTransitionOrigin) => {
      const nextTheme: Theme = resolvedTheme === "dark" ? "light" : "dark";
      setTheme(nextTheme, origin);
    },
    [resolvedTheme, setTheme]
  );

  const value = useMemo(
    () => ({
      theme,
      resolvedTheme,
      setTheme,
      toggleTheme,
    }),
    [theme, resolvedTheme, setTheme, toggleTheme]
  );

  return (
    <ThemeContext.Provider value={value}>
      {children}

      {/* Environmental Radial Light Halo & Organic Leaf-Crest Sweep Overlay */}
      <div
        aria-hidden="true"
        className="fixed inset-0 pointer-events-none z-[9995] overflow-hidden select-none"
      >
        <div
          ref={sweepHaloRef}
          className="fixed rounded-full opacity-0 will-change-transform"
        />
        <div
          ref={sweepCrestRef}
          className="fixed rounded-[62%_38%_62%_38%] border-[1.5px] opacity-0 will-change-transform"
        />
      </div>
    </ThemeContext.Provider>
  );
}

export function useTheme(): ThemeContextValue {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error("useTheme must be used within a ThemeProvider");
  }
  return context;
}
