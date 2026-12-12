"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { siteConfig } from "@/config";
import { Magnetic } from "@/components/ui/magnetic";
import { ThemeToggle } from "@/components/ui/theme-toggle";

export function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [activeSection, setActiveSection] = useState<string>("");

  // Track active section via throttled rAF using viewport coordinates
  useEffect(() => {
    const sectionIds = ["about", "skills", "projects", "education", "contact"];
    let rafId: number | null = null;

    const updateActive = () => {
      rafId = null;
      const anchorY = 160;
      let current = "";
      for (const id of sectionIds) {
        const element = document.getElementById(id);
        if (element) {
          const rect = element.getBoundingClientRect();
          if (rect.top <= anchorY && rect.bottom > anchorY) {
            current = `/#${id}`;
          }
        }
      }
      setActiveSection((prev) => (prev === current ? prev : current));
    };

    const handleScroll = () => {
      if (rafId === null) {
        rafId = requestAnimationFrame(updateActive);
      }
    };

    updateActive();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", handleScroll);
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
      }
    };
  }, []);

  // Close mobile menu on Escape key press
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen) {
        setIsOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen]);

  // Lock body scroll when mobile menu is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  const closeMenu = useCallback(() => {
    setIsOpen(false);
  }, []);

  return (
    <header className="sticky top-0 z-40 w-full border-b border-[var(--border)] bg-[var(--background)]/85 backdrop-blur-md transition-colors duration-200">
      <div className="mx-auto flex h-16 max-w-[var(--max-content-width)] items-center justify-between px-[var(--container-padding-x)]">
        {/* Brand Text */}
        <Link
          href="/"
          onClick={closeMenu}
          className="group inline-flex items-baseline gap-2 text-base font-semibold tracking-tight text-[var(--foreground)] hover:text-[var(--primary)] transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)] rounded-[var(--radius-sm)]"
        >
          <span className="font-cursive text-[1.6rem] font-bold leading-none">
            Satyansh
          </span>
          <span className="font-serif text-xs font-semibold uppercase tracking-[0.22em] text-[var(--primary)] leading-none">
            ACHARYA
          </span>
        </Link>

        {/* Desktop Navigation Links */}
        <nav
          className="hidden md:flex items-center gap-1 lg:gap-2"
          aria-label="Main Navigation"
        >
          {siteConfig.navItems.map((item) => {
            const isActive = activeSection === item.href;
            return (
              <Magnetic
                key={item.href}
                strength={0.14}
                maxOffset={6}
                hoverScale={1.02}
                cursorVariant="link"
                cursorLabel="JUMP"
              >
                <Link
                  href={item.href}
                  className={`group relative inline-block px-3 py-1.5 text-sm font-medium transition-colors duration-200 rounded-[var(--radius-sm)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)] ${
                    isActive
                      ? "text-[var(--foreground)]"
                      : "text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
                  }`}
                >
                  <span>{item.label}</span>
                  {/* Animated active-section indicator */}
                  <span
                    className={`absolute bottom-0 left-2.5 right-2.5 h-[2px] rounded-full bg-[var(--primary)] transition-all duration-300 ease-out pointer-events-none ${
                      isActive
                        ? "opacity-100 scale-x-100"
                        : "opacity-0 scale-x-0 group-hover:opacity-45 group-hover:scale-x-75"
                    }`}
                    aria-hidden="true"
                  />
                </Link>
              </Magnetic>
            );
          })}
        </nav>

        {/* Desktop Controls */}
        <div className="hidden md:flex items-center gap-3">
          <Magnetic
            strength={0.2}
            maxOffset={8}
            cursorVariant="button"
            cursorLabel="THEME"
          >
            <ThemeToggle />
          </Magnetic>
        </div>

        {/* Mobile Header Actions */}
        <div className="flex md:hidden items-center gap-2">
          <ThemeToggle />
          <button
            type="button"
            data-interactive-press="true"
            onClick={() => setIsOpen((prev) => !prev)}
            aria-expanded={isOpen}
            aria-controls="mobile-navigation"
            aria-label={isOpen ? "Close main menu" : "Open main menu"}
            className="inline-flex items-center justify-center p-2 rounded-lg border border-[var(--border)] bg-[var(--surface)] text-[var(--foreground)] hover:bg-[var(--surface-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] cursor-pointer transition-colors duration-150"
          >
            {isOpen ? (
              // Close (X) Icon
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="w-5 h-5"
                aria-hidden="true"
              >
                <path d="M18 6 6 18" />
                <path d="m6 6 12 12" />
              </svg>
            ) : (
              // Hamburger Icon
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="w-5 h-5"
                aria-hidden="true"
              >
                <line x1="4" x2="20" y1="12" y2="12" />
                <line x1="4" x2="20" y1="6" y2="6" />
                <line x1="4" x2="20" y1="18" y2="18" />
              </svg>
            )}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Dropdown */}
      {isOpen && (
        <div
          id="mobile-navigation"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile Navigation Menu"
          className="md:hidden border-b border-[var(--border)] bg-[var(--background)] px-[var(--container-padding-x)] py-4 shadow-[var(--shadow-card)] animate-in fade-in slide-in-from-top-2 duration-200"
        >
          <nav className="flex flex-col gap-1.5" aria-label="Mobile Links">
            {siteConfig.navItems.map((item, index) => {
              const isActive = activeSection === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={closeMenu}
                  style={{ animationDelay: `${index * 40}ms` }}
                  className={`flex items-center justify-between px-3 py-2.5 text-base font-medium rounded-[var(--radius-md)] transition-all duration-150 animate-in fade-in slide-in-from-left-2 ${
                    isActive
                      ? "bg-[var(--surface)] text-[var(--primary)] font-semibold border border-[var(--border)]"
                      : "text-[var(--foreground)] hover:bg-[var(--surface)] hover:text-[var(--primary)]"
                  }`}
                >
                  <span>{item.label}</span>
                  <span
                    className={`text-xs transition-transform duration-200 ${
                      isActive
                        ? "text-[var(--primary)] translate-x-1"
                        : "text-[var(--muted-foreground)] opacity-50"
                    }`}
                    aria-hidden="true"
                  >
                    →
                  </span>
                </Link>
              );
            })}
          </nav>
        </div>
      )}
    </header>
  );
}

