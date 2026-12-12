"use client";

import React, { useId, useRef } from "react";
import { useIsMounted, useTheme } from "@/components/ui/theme-provider";

export interface ThemeToggleProps {
  className?: string;
  showLabel?: boolean;
}

/**
 * Celestial autumn theme toggle featuring a morphing sun-to-crescent-moon SVG,
 * rotating solar/orbital crown, tactile press compression, and toggle-origin
 * coordinate reporting for the radial theme transition.
 */
export function ThemeToggle({
  className = "",
  showLabel = false,
}: ThemeToggleProps) {
  const { resolvedTheme, toggleTheme } = useTheme();
  const mounted = useIsMounted();
  const buttonRef = useRef<HTMLButtonElement>(null);
  const maskId = useId();

  if (!mounted) {
    return (
      <button
        type="button"
        className={`inline-flex items-center justify-center w-10 h-10 p-2 rounded-lg border border-[var(--border)] bg-[var(--surface)] text-[var(--foreground)] opacity-70 cursor-pointer transition-colors duration-200 ${className}`}
        aria-label="Toggle theme"
        disabled
      >
        <span className="w-5 h-5 block" aria-hidden="true" />
        {showLabel && <span className="ml-2 text-sm font-medium">Theme</span>}
      </button>
    );
  }

  const isDark = resolvedTheme === "dark";

  const handleToggle = (e: React.MouseEvent<HTMLButtonElement>) => {
    const btn = buttonRef.current;
    if (btn) {
      const rect = btn.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        toggleTheme({
          x: rect.left + rect.width / 2,
          y: rect.top + rect.height / 2,
        });
        return;
      }
    }

    if (e.clientX || e.clientY) {
      toggleTheme({ x: e.clientX, y: e.clientY });
      return;
    }

    toggleTheme();
  };

  return (
    <button
      ref={buttonRef}
      type="button"
      onClick={handleToggle}
      data-cursor="button"
      data-cursor-label={isDark ? "DAWN" : "DUSK"}
      data-interactive-press="true"
      aria-pressed={isDark}
      aria-label={isDark ? "Switch to light theme" : "Switch to dark theme"}
      title={isDark ? "Switch to light theme" : "Switch to dark theme"}
      className={`group relative overflow-hidden inline-flex items-center justify-center p-2.5 rounded-lg border border-[var(--border)] bg-[var(--surface)] hover:bg-[var(--surface-hover)] text-[var(--foreground)] hover:text-[var(--primary)] hover:border-[var(--primary)]/60 shadow-[var(--shadow-subtle)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)] transition-[background-color,border-color,color,box-shadow,transform] duration-300 cursor-pointer ${className}`}
    >
      {/* Subtle Autumn Halo Glow Inside Toggle */}
      <span
        className={`pointer-events-none absolute inset-0 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-300 ${
          isDark
            ? "bg-[radial-gradient(circle_at_center,rgba(242,181,68,0.18),transparent_72%)]"
            : "bg-[radial-gradient(circle_at_center,rgba(194,65,12,0.14),transparent_72%)]"
        }`}
        aria-hidden="true"
      />

      {/* Custom Morphing Celestial SVG */}
      <span
        className="relative z-10 w-5 h-5 flex items-center justify-center transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:rotate-12 group-active:scale-90"
        aria-hidden="true"
      >
        <svg
          viewBox="0 0 24 24"
          className="w-5 h-5 overflow-visible"
          fill="none"
        >
          <defs>
            <mask id={maskId}>
              <rect x="0" y="0" width="24" height="24" fill="white" />
              <circle
                cx={isDark ? 16.5 : 27}
                cy={isDark ? 8 : 2}
                r="6.2"
                fill="black"
                className="transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
              />
            </mask>
          </defs>

          {/* Outer Rotating Celestial Crown (Sun Rays morphing cleanly out in Dark Mode) */}
          <g
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            className="origin-center transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
            style={{
              transform: isDark
                ? "rotate(65deg) scale(0.35)"
                : "rotate(0deg) scale(1)",
              opacity: isDark ? 0 : 1,
            }}
          >
            <line x1="12" y1="2" x2="12" y2="4.2" />
            <line x1="12" y1="19.8" x2="12" y2="22" />
            <line x1="4.93" y1="4.93" x2="6.49" y2="6.49" />
            <line x1="17.51" y1="17.51" x2="19.07" y2="19.07" />
            <line x1="2" y1="12" x2="4.2" y2="12" />
            <line x1="19.8" y1="12" x2="22" y2="12" />
            <line x1="4.93" y1="19.07" x2="6.49" y2="17.51" />
            <line x1="17.51" y1="6.49" x2="19.07" y2="4.93" />
          </g>

          {/* Central Morphing Sun / Crescent Moon Core */}
          <circle
            cx="12"
            cy="12"
            r={isDark ? 7.4 : 4.7}
            fill="currentColor"
            mask={`url(#${maskId})`}
            className="origin-center transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
            style={{
              transform: isDark ? "rotate(-18deg)" : "rotate(0deg)",
            }}
          />

          {/* Warm Harvest Star Accent (Appears beside Crescent in Dark Mode) */}
          <path
            d="M19 4.2 L19.6 5.6 L21 6.2 L19.6 6.8 L19 8.2 L18.4 6.8 L17 6.2 L18.4 5.6 Z"
            fill="var(--accent)"
            className="origin-center transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
            style={{
              transform: isDark ? "scale(1) rotate(0deg)" : "scale(0) rotate(-45deg)",
              opacity: isDark ? 1 : 0,
            }}
          />
        </svg>
      </span>

      {showLabel && (
        <span className="relative z-10 ml-2 text-sm font-medium">
          {isDark ? "Light Mode" : "Dark Mode"}
        </span>
      )}
    </button>
  );
}
