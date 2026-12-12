"use client";

import React, { useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { useGSAP } from "@gsap/react";
import { ArrowUp, Check, Copy, ExternalLink, Mail } from "lucide-react";
import {
  EASING,
  SCROLL_TRIGGER,
  STAGGER,
  gsap,
  initGSAP,
  useReducedMotion,
} from "@/lib/motion";
import { Container } from "@/components/ui/container";
import { Magnetic } from "@/components/ui/magnetic";
import { InteractiveSurface } from "@/components/ui/interactive-surface";
import { EditorialKicker, NumericCounter } from "@/components/ui/animated-text";
import { ContactSignal } from "@/components/sections/contact-signal";
import { siteConfig } from "@/config";

export interface ContactSectionProps {
  className?: string;
}

function subscribeYear() {
  return () => {};
}

function getYearSnapshot(): number {
  return new Date().getFullYear();
}

function getServerYearSnapshot(): number {
  return 2026;
}

const HEADLINE_WORDS = ["Have", "something", "worth", "building?"];

export function ContactSection({ className = "" }: ContactSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const [copied, setCopied] = useState(false);

  const reducedMotion = useReducedMotion();

  const currentYear = useSyncExternalStore(
    subscribeYear,
    getYearSnapshot,
    getServerYearSnapshot
  );

  useGSAP(
    () => {
      if (reducedMotion || !sectionRef.current) return;
      initGSAP();

      const heroTl = gsap.timeline({
        scrollTrigger: {
          trigger: sectionRef.current,
          start: SCROLL_TRIGGER.sectionStart,
          toggleActions: SCROLL_TRIGGER.toggleActions,
          invalidateOnRefresh: true,
        },
        defaults: { ease: EASING.smooth },
      });

      heroTl
        .from(".contact-masthead", {
          opacity: 0,
          y: -10,
          duration: 0.55,
        })
        .from(
          ".contact-kicker-char",
          {
            opacity: 0,
            y: 4,
            duration: 0.28,
            stagger: STAGGER.char,
            ease: EASING.delicate,
          },
          "-=0.4"
        )
        .from(
          ".contact-headline-word",
          {
            yPercent: 105,
            opacity: 0,
            duration: 0.76,
            stagger: STAGGER.tight,
            ease: EASING.expressive,
          },
          "-=0.38"
        )
        .from(
          ".contact-lead-text",
          {
            opacity: 0,
            y: 14,
            duration: 0.65,
            stagger: 0.08,
            ease: EASING.smooth,
          },
          "-=0.48"
        )
        .from(
          ".contact-signal-wrap",
          {
            opacity: 0,
            scale: 0.97,
            duration: 0.7,
            ease: EASING.delicate,
          },
          "-=0.5"
        )
        .from(
          ".contact-actions-row",
          {
            opacity: 0,
            y: 12,
            duration: 0.6,
            ease: EASING.smooth,
          },
          "-=0.4"
        );

      gsap.from(".contact-footer-wrap", {
        scrollTrigger: {
          trigger: ".contact-footer-wrap",
          start: SCROLL_TRIGGER.footerStart,
          toggleActions: SCROLL_TRIGGER.toggleActions,
          invalidateOnRefresh: true,
        },
        opacity: 0,
        y: 20,
        duration: 0.78,
        ease: EASING.smooth,
      });
    },
    { scope: sectionRef, dependencies: [reducedMotion] }
  );

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(siteConfig.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2400);
    } catch {
      // Graceful fallback
    }
  };

  const handleScrollToTop = () => {
    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("portfolio:scroll-top"));
    }
  };

  return (
    <section
      ref={sectionRef}
      id="contact"
      aria-label="Contact and Communication"
      className={`relative pt-24 md:pt-32 lg:pt-40 pb-12 overflow-hidden border-t border-[var(--border)] bg-[var(--background)] ${className}`}
    >
      <Container>
        {/* Technical Masthead Bar */}
        <header className="contact-masthead border-b border-[var(--border)] pb-4 mb-14 md:mb-20">
          <div className="flex flex-wrap items-center justify-between gap-4 text-xs font-mono tracking-widest uppercase">
            <div className="flex items-center gap-2.5 text-[var(--accent)] font-semibold">
              <span
                className="w-2 h-2 rounded-full bg-[var(--accent)] animate-pulse"
                aria-hidden="true"
              />
              <span>SECTION // <NumericCounter value={5} padZero /></span>
            </div>

            <div className="hidden sm:block text-[var(--muted-foreground)]">
              DISPATCH // FINAL TRANSMISSION
            </div>

            <div className="text-[var(--accent-secondary)] font-medium">
              STATUS // INBOX OPEN
            </div>
          </div>
        </header>

        {/* ================================================================= */}
        {/* 1. EDITORIAL CLOSING HERO SPREAD                                  */}
        {/* ================================================================= */}
        <div className="flex flex-col gap-12 md:gap-16 mb-24 md:mb-32">
          {/* Headline & Subhead */}
          <div className="flex flex-col gap-6 max-w-4xl">
            <EditorialKicker
              text="[ DIRECT TRANSMISSION ]"
              className="text-xs sm:text-sm font-mono uppercase tracking-widest text-[var(--accent-secondary)] font-semibold"
              charClassName="contact-kicker-char"
            />

            {/* Oversized Word-Level Kinetic Headline */}
            <h2 className="text-display-xl sm:text-[4rem] lg:text-[5.25rem] font-bold tracking-tight text-[var(--foreground)] leading-[1.05]">
              {HEADLINE_WORDS.map((word, idx) => (
                <span
                  key={idx}
                  className="inline-block overflow-hidden mr-[0.22em] align-top"
                >
                  <span className="contact-headline-word inline-block will-change-transform">
                    {word}
                  </span>
                </span>
              ))}
            </h2>

            <p className="contact-lead-text text-body-lg text-[var(--muted-foreground)] leading-relaxed max-w-2xl">
              I am actively seeking software engineering opportunities,
              internships, and collaborative development projects where
              thoughtful systems architecture, algorithmic problem solving, and
              clean execution are valued.
            </p>
          </div>

          {/* Large Visually Prominent Email Display */}
          <InteractiveSurface
            enableTilt={false}
            pressScale={1}
            cursorVariant="card"
            className="contact-lead-text p-8 sm:p-12 lg:p-16 border border-[var(--border)] bg-[var(--card)] shadow-[var(--shadow-card)] relative overflow-hidden flex flex-col justify-between gap-8 group hover:border-[var(--primary)]/50 transition-colors duration-300"
          >
            {/* Subtle Ambient Glow */}
            <div
              className="absolute -bottom-28 -right-28 w-96 h-96 rounded-full opacity-85 pointer-events-none"
              style={{
                background:
                  "radial-gradient(circle, var(--primary-subtle) 0%, transparent 70%)",
              }}
              aria-hidden="true"
            />

            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border)] pb-4 text-xs font-mono">
              <span className="text-[var(--accent)] font-semibold uppercase tracking-wider">
                PRIMARY CARRIER ADDRESS
              </span>
              <span className="text-[var(--muted-foreground)] uppercase">
                ENCRYPTED DIRECT CHANNEL
              </span>
            </div>

            {/* Email Headline */}
            <div className="flex flex-col gap-2">
              <span className="text-[11px] font-mono uppercase tracking-widest text-[var(--muted-foreground)]">
                CLICK TO LAUNCH CLIENT OR COPY BELOW
              </span>
              <a
                href={`mailto:${siteConfig.email}`}
                data-cursor="link"
                data-cursor-label="MAIL"
                className="text-h2 sm:text-display-xl font-mono text-[var(--foreground)] hover:text-[var(--accent)] transition-colors break-all leading-tight font-medium"
              >
                <span className="editorial-hover-underline">
                  {siteConfig.email}
                </span>
              </a>
            </div>

            {/* Interactive Signal Visual */}
            <div
              className="contact-signal-wrap my-2"
              data-cursor="drag"
              data-cursor-label="SIGNAL"
            >
              <ContactSignal />
            </div>

            {/* CTA Buttons Row: Magnetic Mailto + Magnetic Copy */}
            <div className="contact-actions-row flex flex-wrap items-center gap-4 pt-4 border-t border-[var(--border)]">
              {/* Primary Email CTA with Magnetic Effect */}
              <Magnetic strength={0.28} cursorVariant="button" cursorLabel="MAIL">
                <a
                  href={`mailto:${siteConfig.email}`}
                  className="group inline-flex items-center gap-2.5 h-12 px-7 text-xs sm:text-sm font-mono tracking-wider uppercase font-semibold bg-[var(--primary)] text-[var(--primary-foreground)] hover:bg-[var(--primary-hover)] transition-[background-color,border-color,color,box-shadow] duration-200 border border-[var(--primary)] shadow-[var(--shadow-subtle)]"
                >
                  <Mail className="w-4 h-4 transition-transform duration-200 group-hover:scale-110" aria-hidden="true" />
                  <span>Send an Email</span>
                </a>
              </Magnetic>

              {/* Secondary Copy Button with Magnetic Effect */}
              <Magnetic strength={0.24} cursorVariant="button" cursorLabel="COPY">
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  className="group inline-flex items-center gap-2.5 h-12 px-6 text-xs sm:text-sm font-mono tracking-wider uppercase font-semibold bg-[var(--surface-subtle)] text-[var(--foreground)] border border-[var(--accent)]/60 hover:border-[var(--accent)] hover:bg-[var(--accent-subtle)] transition-[background-color,border-color,color,box-shadow] duration-200 cursor-pointer"
                  aria-label="Copy email address to clipboard"
                >
                  {copied ? (
                    <>
                      <Check className="w-4 h-4 text-[var(--primary)] animate-in zoom-in-50 duration-200" aria-hidden="true" />
                      <span className="text-[var(--primary)] font-bold">
                        Copied to Clipboard!
                      </span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4 text-[var(--muted-foreground)] transition-transform duration-200 group-hover:rotate-6" aria-hidden="true" />
                      <span>Copy Email</span>
                    </>
                  )}
                </button>
              </Magnetic>

              {/* Verified GitHub Channel Link */}
              <Magnetic strength={0.25} cursorVariant="link" cursorLabel="GITHUB">
                <Link
                  href={siteConfig.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Visit Satyansh Acharya's GitHub profile"
                  className="group inline-flex items-center gap-2.5 h-12 px-6 text-xs sm:text-sm font-mono tracking-wider uppercase font-semibold text-[var(--muted-foreground)] hover:text-[var(--foreground)] border border-transparent hover:border-[var(--border)] hover:bg-[var(--surface-subtle)] transition-all duration-200"
                >
                  <svg
                    className="w-4 h-4 transition-transform duration-200 group-hover:rotate-12"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
                    <path d="M9 18c-4.51 2-5-2-7-2" />
                  </svg>
                  <span>GitHub Profile</span>
                  <ExternalLink className="w-3.5 h-3.5 ml-0.5 opacity-70 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
                </Link>
              </Magnetic>
            </div>
          </InteractiveSurface>
        </div>

        {/* ================================================================= */}
        {/* 2. CUSTOM EDITORIAL FOOTER TRANSITION                             */}
        {/* ================================================================= */}
        <footer className="contact-footer-wrap pt-10 border-t border-[var(--border)] flex flex-col gap-8">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start justify-between">
            {/* Identity & Colophon */}
            <div className="md:col-span-6 flex flex-col gap-2">
              <div className="inline-flex items-baseline gap-2.5">
                <span className="text-3xl font-bold font-cursive tracking-normal text-[var(--foreground)] leading-tight">
                  Satyansh
                </span>
                <span className="text-sm font-medium font-serif uppercase tracking-[0.26em] text-[var(--primary)] leading-tight">
                  ACHARYA
                </span>
              </div>
              <p className="text-xs font-mono text-[var(--muted-foreground)] leading-relaxed max-w-md">
                B.Tech in Computer Science and Engineering. Dedicated to
                systems thinking, algorithmic problem-solving, and thoughtful
                digital experiences.
              </p>
            </div>

            {/* Tech Stack Identity */}
            <div className="md:col-span-4 flex flex-col gap-1.5 text-xs font-mono text-[var(--muted-foreground)]">
              <span className="text-[var(--foreground)] font-semibold uppercase tracking-wider">
                PORTFOLIO IDENTITY
              </span>
              <p>Next.js 16 · React 19 · TypeScript</p>
              <p>Tailwind CSS v4 · Native Three.js · GSAP</p>
            </div>

            {/* Back to Top Magnetic Action */}
            <div className="md:col-span-2 flex md:justify-end">
              <Magnetic strength={0.38} cursorVariant="button" cursorLabel="TOP">
                <button
                  type="button"
                  onClick={handleScrollToTop}
                  className="inline-flex items-center gap-2 text-xs font-mono tracking-widest uppercase text-[var(--accent)] hover:text-[var(--accent-hover)] transition-colors p-2 -mr-2 cursor-pointer group"
                  aria-label="Scroll back to top of page"
                >
                  <span>BACK TO TOP</span>
                  <ArrowUp
                    className="w-4 h-4 transition-transform group-hover:-translate-y-1"
                    aria-hidden="true"
                  />
                </button>
              </Magnetic>
            </div>
          </div>

          {/* Copyright & Telemetry Bar */}
          <div className="flex flex-wrap items-center justify-between gap-4 pt-6 border-t border-[var(--border)] text-[11px] font-mono text-[var(--muted-foreground)]">
            <div>
              &copy; {currentYear} Satyansh Acharya. All rights reserved.
            </div>

            <div className="flex items-center gap-4">
              <Link
                href={siteConfig.github}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[var(--foreground)] transition-colors"
              >
                github.com/Spade-2006
              </Link>
              <span>•</span>
              <span className="text-[var(--accent-secondary)]">
                VERIFIED ARCHIVE
              </span>
            </div>
          </div>
        </footer>
      </Container>
    </section>
  );
}
