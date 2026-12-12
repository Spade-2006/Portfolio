"use client";

import React, { useRef } from "react";
import Link from "next/link";
import { useGSAP } from "@gsap/react";
import { ArrowUpRight } from "lucide-react";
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
import { AboutVisual } from "@/components/sections/about-visual";

export interface AboutSectionProps {
  className?: string;
}

// Factual, first-person core headline for kinetic typography reveal
const HEADLINE_TEXT =
  "I am a computer science student bridging the gap between rigorous systems thinking and expressive digital craft.";

export function AboutSection({ className = "" }: AboutSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const reducedMotion = useReducedMotion();

  const headlineWords = HEADLINE_TEXT.split(" ");

  useGSAP(
    () => {
      if (reducedMotion || !sectionRef.current) return;
      initGSAP();

      // 1. Header & Lead Narrative Choreography
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: sectionRef.current,
          start: SCROLL_TRIGGER.sectionStart,
          toggleActions: SCROLL_TRIGGER.toggleActions,
          invalidateOnRefresh: true,
        },
        defaults: { ease: EASING.smooth },
      });

      tl.from(".about-masthead", {
        opacity: 0,
        y: -10,
        duration: 0.55,
      })
        .from(
          ".about-kicker-char",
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
          ".about-hero-word",
          {
            yPercent: 105,
            opacity: 0,
            duration: 0.76,
            stagger: STAGGER.word,
            ease: EASING.expressive,
          },
          "-=0.38"
        )
        .from(
          ".about-narrative",
          {
            opacity: 0,
            y: 16,
            duration: 0.68,
            stagger: 0.1,
          },
          "-=0.5"
        )
        .from(
          ".about-visual-wrap",
          {
            opacity: 0,
            scale: 0.97,
            duration: 0.72,
            ease: EASING.delicate,
          },
          "-=0.55"
        );

      // 2. Focused Pillars Sequence
      gsap.from(".about-pillar-item", {
        scrollTrigger: {
          trigger: ".about-pillars-column",
          start: SCROLL_TRIGGER.sectionStart,
          toggleActions: SCROLL_TRIGGER.toggleActions,
          invalidateOnRefresh: true,
        },
        opacity: 0,
        y: 26,
        duration: 0.82,
        stagger: 0.16,
        ease: EASING.smooth,
      });

      // 3. Editorial Colophon
      gsap.from(".about-colophon", {
        scrollTrigger: {
          trigger: ".about-colophon",
          start: SCROLL_TRIGGER.footerStart,
          toggleActions: SCROLL_TRIGGER.toggleActions,
          invalidateOnRefresh: true,
        },
        opacity: 0,
        y: 18,
        duration: 0.72,
        ease: EASING.smooth,
      });

      // 4. Tight Scroll-Linked Parallax on Background Architectural Numeral
      gsap.to(".about-bg-numeral", {
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top bottom",
          end: "bottom top",
          scrub: SCROLL_TRIGGER.scrub,
          invalidateOnRefresh: true,
        },
        y: 72,
        ease: "none",
      });
    },
    { scope: sectionRef, dependencies: [reducedMotion] }
  );

  return (
    <section
      ref={sectionRef}
      id="about"
      aria-label="About Satyansh Acharya"
      className={`relative py-24 md:py-32 lg:py-40 overflow-hidden border-t border-[var(--border)] bg-[var(--background)] ${className}`}
    >
      {/* Decorative Architectural Section Numeral (Background Scroll Parallax) */}
      <div
        className="about-bg-numeral absolute -top-12 md:-top-20 right-4 md:right-12 lg:right-24 text-[13rem] md:text-[20rem] lg:text-[26rem] font-serif font-light leading-none select-none pointer-events-none text-[var(--accent)]/[0.05] dark:text-[var(--accent)]/[0.08] transition-colors"
        aria-hidden="true"
      >
        01
      </div>

      <Container>
        {/* Editorial Top Masthead Bar */}
        <header className="about-masthead border-b border-[var(--border)] pb-4 mb-12 md:mb-16">
          <div className="flex flex-wrap items-center justify-between gap-4 text-xs font-mono tracking-widest uppercase">
            <div className="flex items-center gap-2.5 text-[var(--accent)] font-semibold">
              <span
                className="w-2 h-2 rounded-full bg-[var(--accent)] animate-pulse"
                aria-hidden="true"
              />
              <span>SECTION // <NumericCounter value={1} padZero /></span>
            </div>

            <div className="hidden sm:block text-[var(--muted-foreground)]">
              ESSAY ON COMPUTING & CRAFT
            </div>

            <div className="text-[var(--accent-secondary)] font-medium">
              LPU // B.TECH CSE
            </div>
          </div>
        </header>

        {/* Kinetic Hero Statement */}
        <div className="max-w-4xl mb-16 md:mb-24 relative z-10">
          <EditorialKicker
            text="[ PERSONAL DISPATCH ]"
            className="about-dispatch-tag text-xs sm:text-sm font-mono uppercase tracking-widest text-[var(--accent-secondary)] font-semibold mb-4"
            charClassName="about-kicker-char"
          />
          <h2
            className="text-display-xl font-normal tracking-tight text-[var(--foreground)] leading-[1.12]"
            aria-label={HEADLINE_TEXT}
          >
            {headlineWords.map((word, idx) => (
              <span
                key={idx}
                className="inline-block overflow-hidden mr-[0.24em] align-top"
              >
                <span className="about-hero-word inline-block will-change-transform">
                  {word}
                </span>
              </span>
            ))}
          </h2>
        </div>

        {/* Asymmetric Magazine Spread (12-Column Grid) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start relative z-10">
          {/* Left Column: Narrative Essay, Interactive Matrix, and Field Notes (5 Cols) */}
          <div className="lg:col-span-5 flex flex-col gap-12">
            {/* Lead Narrative Block with Editorial Drop Cap */}
            <div className="about-narrative flex flex-col gap-5 text-body text-[var(--muted-foreground)] leading-relaxed">
              <p className="text-[var(--foreground)] text-body-lg font-normal leading-relaxed first-letter:text-5xl first-letter:font-serif first-letter:font-bold first-letter:text-[var(--accent)] first-letter:float-left first-letter:mr-3 first-letter:leading-none">
                I am an undergraduate Computer Science student at Lovely
                Professional University and an aspiring Software Engineer. My
                fascination with software began with an urge to understand what
                happens beneath clean abstractions — how structured data,
                distributed protocols, and micro-interactions coalesce into
                experiences that feel seamless and human.
              </p>
              <p>
                In a landscape frequently driven by buzzwords, I prioritize
                first-principles clarity. I enjoy dissecting complex engineering
                constraints, writing maintainable code, and exploring how modern
                web architectures can be both mathematically sound and visually
                delightful.
              </p>
            </div>

            {/* Interactive Generative Artwork */}
            <div
              className="about-visual-wrap flex flex-col gap-3"
              data-cursor="drag"
              data-cursor-label="INTERACT"
            >
              <AboutVisual />
              <div className="flex items-center justify-between text-[11px] font-mono text-[var(--muted-foreground)] px-1">
                <span>[ FIG. 01 // KINEMATIC COMPASS ]</span>
                <span className="text-[var(--accent)] font-medium">
                  INTERACTIVE MATRIX
                </span>
              </div>
            </div>

            {/* Editorial Marginalia / Footnotes */}
            <div className="about-narrative border-t border-[var(--border)] pt-6 flex flex-col gap-4">
              <span className="text-[11px] font-mono tracking-wider uppercase text-[var(--accent-secondary)] font-semibold">
                MARGINAL NOTE // PHILOSOPHY
              </span>
              <blockquote className="border-l-2 border-[var(--accent)] pl-4 font-serif italic text-lg text-[var(--foreground)] leading-relaxed">
                &ldquo;Simplicity is not the lack of ambition; it is the
                hard-won clarity that emerges after understanding every layer of
                a problem.&rdquo;
              </blockquote>
            </div>
          </div>

          {/* Right Column: Three Focused Pillars of Practice (7 Cols with Hairline Divider) */}
          <div className="about-pillars-column lg:col-span-7 flex flex-col gap-12 lg:pl-10 lg:border-l lg:border-[var(--border)]">
            {/* Pillar 01: Full-Stack Architecture */}
            <article className="about-pillar-item flex flex-col gap-4 pb-10 border-b border-[var(--border)] last:border-b-0">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono uppercase tracking-widest text-[var(--accent)] font-semibold">
                  01 / SYSTEMS & ARCHITECTURE
                </span>
                <span className="text-xs font-mono text-[var(--muted-foreground)]">
                  FULL-STACK DISCIPLINE
                </span>
              </div>

              <h3 className="text-h2 font-semibold text-[var(--foreground)] tracking-tight">
                From Resilient Backends to Responsive Frontends
              </h3>

              <p className="text-body text-[var(--muted-foreground)] leading-relaxed">
                I approach software as an interconnected system. I value knowing
                how relational schemas, API contracts, and serverless runtime
                environments communicate with client-side React and Next.js
                components — ensuring low latency, predictable state flow, and
                unbroken user journeys.
              </p>

              <div className="flex flex-wrap gap-2 pt-2">
                {[
                  "TypeScript",
                  "Next.js & React",
                  "REST & Serverless",
                  "PostgreSQL / Schemas",
                  "State Architecture",
                ].map((tag) => (
                  <span
                    key={tag}
                    className="text-xs font-mono px-3 py-1 bg-[var(--surface)] border border-[var(--border)] text-[var(--foreground)] rounded-none"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </article>

            {/* Pillar 02: Algorithmic Problem Solving */}
            <article className="about-pillar-item flex flex-col gap-4 pb-10 border-b border-[var(--border)] last:border-b-0">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono uppercase tracking-widest text-[var(--accent-secondary)] font-semibold">
                  02 / FIRST PRINCIPLES
                </span>
                <span className="text-xs font-mono text-[var(--muted-foreground)]">
                  CORE COMPUTER SCIENCE
                </span>
              </div>

              <h3 className="text-h2 font-semibold text-[var(--foreground)] tracking-tight">
                Decomposing Complexity into Deterministic Logic
              </h3>

              <p className="text-body text-[var(--muted-foreground)] leading-relaxed">
                Foundational computer science forms the backbone of my thinking.
                I enjoy tackling algorithmic problems by isolating invariant
                properties, evaluating time and space complexity trade-offs, and
                writing clean solutions that stand up against rigorous edge
                cases.
              </p>

              <div className="flex flex-wrap gap-2 pt-2">
                {[
                  "Data Structures",
                  "Algorithmic Analysis",
                  "Complexity (Big-O)",
                  "System Invariants",
                  "Problem Decomposition",
                ].map((tag) => (
                  <span
                    key={tag}
                    className="text-xs font-mono px-3 py-1 bg-[var(--surface)] border border-[var(--border)] text-[var(--foreground)] rounded-none"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </article>

            {/* Pillar 03: Creative Technology & Craft */}
            <article className="about-pillar-item flex flex-col gap-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono uppercase tracking-widest text-[var(--accent)] font-semibold">
                  03 / CRAFT & INTERACTION
                </span>
                <span className="text-xs font-mono text-[var(--muted-foreground)]">
                  CREATIVE TECHNOLOGY
                </span>
              </div>

              <h3 className="text-h2 font-semibold text-[var(--foreground)] tracking-tight">
                Where Mathematical Rigor Meets Human Touch
              </h3>

              <p className="text-body text-[var(--muted-foreground)] leading-relaxed">
                Software should feel responsive and alive. I spend time
                refining typography, kinetic motion curves, and
                micro-interactions using tools like GSAP and Three.js — creating
                digital spaces that feel natural, tactile, and memorable rather
                than sterile or template-driven.
              </p>

              <div className="flex flex-wrap gap-2 pt-2">
                {[
                  "GSAP & ScrollTrigger",
                  "Interactive Three.js",
                  "Fluid Typography",
                  "Micro-Interactions",
                  "Editorial UI Design",
                ].map((tag) => (
                  <span
                    key={tag}
                    className="text-xs font-mono px-3 py-1 bg-[var(--surface)] border border-[var(--border)] text-[var(--foreground)] rounded-none"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </article>
          </div>
        </div>

        {/* Editorial Colophon / Current Stance */}
        <footer className="about-colophon mt-16 md:mt-24 pt-8 border-t border-[var(--border)]">
          <InteractiveSurface
            enableTilt={false}
            pressScale={1}
            cursorVariant="card"
            className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 p-6 sm:p-8 bg-[var(--surface)] border border-[var(--border)] shadow-[var(--shadow-card)] overflow-hidden"
          >
            <div className="flex flex-col gap-1 max-w-xl">
              <span className="text-xs font-mono uppercase tracking-widest text-[var(--primary)] font-semibold">
                CURRENT TRAJECTORY
              </span>
              <p className="text-body-sm text-[var(--foreground)] font-medium">
                Seeking software engineering opportunities and collaborations
                focused on high engineering standards, thoughtful architecture,
                and creative problem-solving.
              </p>
            </div>

            <Magnetic
              strength={0.22}
              maxOffset={10}
              cursorVariant="link"
              cursorLabel="WORKS"
            >
              <Link
                href="#projects"
                className="inline-flex items-center gap-2 text-xs sm:text-sm font-mono tracking-wider uppercase font-semibold text-[var(--accent)] hover:text-[var(--accent-hover)] transition-colors group shrink-0"
              >
                <span>Explore Selected Works</span>
                <ArrowUpRight
                  className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  aria-hidden="true"
                />
              </Link>
            </Magnetic>
          </InteractiveSurface>
        </footer>
      </Container>
    </section>
  );
}
