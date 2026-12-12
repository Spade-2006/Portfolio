"use client";

import React, { useRef } from "react";
import Link from "next/link";
import { useGSAP } from "@gsap/react";
import { ExternalLink } from "lucide-react";
import {
  EASING,
  SCROLL_TRIGGER,
  STAGGER,
  gsap,
  initGSAP,
  useReducedMotion,
} from "@/lib/motion";
import { Container } from "@/components/ui/container";
import { InteractiveSurface } from "@/components/ui/interactive-surface";
import { MaskedHeading, EditorialKicker, NumericCounter } from "@/components/ui/animated-text";
import { PROJECTS_DATA, type Project } from "@/data/projects";
import { Magnetic } from "@/components/ui/magnetic";
import {
  AlgoVerseVisual,
  DisciplinedVisual,
  AFMotionVisual,
  SoloSaathiVisual,
} from "@/components/sections/project-visuals";

export interface ProjectsSectionProps {
  className?: string;
}

export function ProjectsSection({ className = "" }: ProjectsSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const reducedMotion = useReducedMotion();

  const featuredProject =
    PROJECTS_DATA.find((p) => p.featured) || PROJECTS_DATA[0];
  const disciplinedProject =
    PROJECTS_DATA.find((p) => p.id === "disciplined-af") || PROJECTS_DATA[1];
  const afMotionProject =
    PROJECTS_DATA.find((p) => p.id === "af-motion") || PROJECTS_DATA[2];
  const soloSaathiProject =
    PROJECTS_DATA.find((p) => p.id === "solosaathi-circle") || PROJECTS_DATA[3];

  useGSAP(
    () => {
      if (reducedMotion || !sectionRef.current) return;
      initGSAP();

      const headerTl = gsap.timeline({
        scrollTrigger: {
          trigger: sectionRef.current,
          start: SCROLL_TRIGGER.sectionStart,
          toggleActions: SCROLL_TRIGGER.toggleActions,
          invalidateOnRefresh: true,
        },
        defaults: { ease: EASING.smooth },
      });

      headerTl
        .from(".projects-masthead", {
          opacity: 0,
          y: -10,
          duration: 0.55,
        })
        .from(
          ".projects-kicker-char",
          {
            opacity: 0,
            y: 4,
            duration: 0.3,
            stagger: STAGGER.char,
            ease: EASING.delicate,
          },
          "-=0.4"
        )
        .from(
          ".projects-heading-word",
          {
            opacity: 0,
            yPercent: 105,
            duration: 0.78,
            stagger: STAGGER.word,
            ease: EASING.expressive,
          },
          "-=0.38"
        )
        .from(
          ".projects-lead-para",
          {
            opacity: 0,
            y: 12,
            duration: 0.65,
            ease: EASING.smooth,
          },
          "-=0.5"
        );

      // Flagship AlgoVerse reveal
      gsap.from(".flagship-spread", {
        scrollTrigger: {
          trigger: ".flagship-spread",
          start: SCROLL_TRIGGER.sectionStart,
          toggleActions: SCROLL_TRIGGER.toggleActions,
          invalidateOnRefresh: true,
        },
        opacity: 0,
        y: 28,
        duration: 0.88,
        ease: EASING.smooth,
      });

      // Disciplined AF reveal
      gsap.from(".disciplined-spread", {
        scrollTrigger: {
          trigger: ".disciplined-spread",
          start: SCROLL_TRIGGER.sectionStart,
          toggleActions: SCROLL_TRIGGER.toggleActions,
          invalidateOnRefresh: true,
        },
        opacity: 0,
        y: 28,
        duration: 0.85,
        ease: EASING.smooth,
      });

      // Supporting asymmetric projects pair
      gsap.from(".supporting-pair-item", {
        scrollTrigger: {
          trigger: ".supporting-pair-grid",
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

      // Tight scroll-linked parallax on project visual containers
      gsap.to(".project-parallax-visual", {
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top bottom",
          end: "bottom top",
          scrub: SCROLL_TRIGGER.scrub,
          invalidateOnRefresh: true,
        },
        y: -16,
        ease: "none",
      });
    },
    { scope: sectionRef, dependencies: [reducedMotion] }
  );

  const renderProjectLinks = (project: Project) => {
    const hasLive = Boolean(project.links?.live);
    const hasGithub = Boolean(project.links?.github);

    if (!hasLive && !hasGithub) {
      return (
        <div className="flex items-center gap-2 text-[11px] font-mono text-[var(--muted-foreground)]">
          <span className="w-1.5 h-1.5 rounded-full bg-[var(--border-hover)]" />
          <span>CODEBASE ARCHIVED // IN ACTIVE DEVELOPMENT</span>
        </div>
      );
    }

    return (
      <div className="flex items-center gap-4">
        {hasLive && (
          <Magnetic strength={0.28} cursorVariant="link" cursorLabel="LIVE">
            <Link
              href={project.links!.live!}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Launch ${project.title} live application`}
              className="inline-flex items-center gap-1.5 text-xs font-mono uppercase tracking-wider font-semibold text-[var(--accent)] hover:text-[var(--accent-hover)] transition-colors group"
            >
              <span>Launch Live</span>
              <ExternalLink
                className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                aria-hidden="true"
              />
            </Link>
          </Magnetic>
        )}
        {hasGithub && (
          <Magnetic strength={0.28} cursorVariant="link" cursorLabel="CODE">
            <Link
              href={project.links!.github!}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`View ${project.title} source code on GitHub`}
              className="inline-flex items-center gap-1.5 text-xs font-mono uppercase tracking-wider font-semibold text-[var(--muted-foreground)] hover:text-[var(--foreground)] transition-colors group"
            >
              <svg
                className="w-3.5 h-3.5"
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
              <span>Source</span>
            </Link>
          </Magnetic>
        )}
      </div>
    );
  };

  return (
    <section
      ref={sectionRef}
      id="projects"
      aria-label="Selected Projects"
      className={`relative py-24 md:py-32 lg:py-40 overflow-hidden border-t border-[var(--border)] bg-[var(--background)] ${className}`}
    >
      <Container>
        {/* Technical Masthead Bar */}
        <header className="projects-masthead border-b border-[var(--border)] pb-4 mb-12 md:mb-16">
          <div className="flex flex-wrap items-center justify-between gap-4 text-xs font-mono tracking-widest uppercase">
            <div className="flex items-center gap-2.5 text-[var(--accent)] font-semibold">
              <span
                className="w-2 h-2 rounded-full bg-[var(--accent)] animate-pulse"
                aria-hidden="true"
              />
              <span>SECTION // <NumericCounter value={3} padZero /></span>
            </div>

            <div className="hidden sm:block text-[var(--muted-foreground)]">
              WORKS &amp; DIGITAL ARTIFACTS
            </div>

            <div className="text-[var(--accent-secondary)] font-medium">
              STATUS // <NumericCounter value={4} padZero /> VERIFIED BUILDS
            </div>
          </div>
        </header>

        {/* Section Header */}
        <div className="max-w-4xl mb-16 md:mb-24">
          <EditorialKicker
            text="[ PORTFOLIO ARCHIVE ]"
            className="text-xs sm:text-sm font-mono uppercase tracking-widest text-[var(--accent-secondary)] font-semibold mb-3"
            charClassName="projects-kicker-char"
          />
          <MaskedHeading
            as="h2"
            text="Engineering interactive platforms, algorithmic tools, and creative digital experiences."
            className="text-h1 tracking-tight text-[var(--foreground)] leading-[1.12]"
            wordClassName="projects-heading-word"
          />
          <p className="projects-lead-para text-body text-[var(--muted-foreground)] leading-relaxed mt-4 max-w-2xl">
            A showcase of digital products spanning algorithmic visualization,
            3D wellness systems, animation tooling, and community platforms.
          </p>
        </div>

        {/* ================================================================= */}
        {/* 1. FLAGSHIP PROJECT: ALGOVERSE (Dominant Visual Presence)          */}
        {/* ================================================================= */}
        <InteractiveSurface
          enableTilt={false}
          pressScale={1}
          cursorVariant="card"
          className="flagship-spread relative p-6 sm:p-10 lg:p-14 border border-[var(--border)] bg-[var(--card)] shadow-[var(--shadow-card)] mb-14 md:mb-20 overflow-hidden group hover:border-[var(--primary)]/55 transition-colors duration-300"
        >
          {/* Subtle Ambient Radial Highlight */}
          <div
            className="absolute -top-28 -right-28 w-[420px] h-[420px] rounded-full opacity-80 pointer-events-none"
            style={{
              background:
                "radial-gradient(circle, var(--accent-subtle) 0%, transparent 70%)",
            }}
            aria-hidden="true"
          />

          {/* Flagship Meta Header */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border)] pb-5 mb-8 text-xs font-mono">
            <div className="flex items-center gap-2.5 text-[var(--primary)] font-semibold uppercase tracking-wider">
              <span className="w-2 h-2 rounded-full bg-[var(--primary)]" />
              <span>{featuredProject.category}</span>
            </div>

            <div className="flex items-center gap-3">
              <span className="px-2.5 py-0.5 bg-[var(--surface-subtle)] border border-[var(--border)] text-[var(--foreground)] uppercase tracking-wider">
                {featuredProject.badgeText}
              </span>
              <span className="text-[var(--muted-foreground)]">01 / 04</span>
            </div>
          </div>

          {/* Main Flagship Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            {/* Left 6 Cols: Information & Architecture Breakdown */}
            <div className="lg:col-span-6 flex flex-col gap-6">
              <div className="flex flex-col gap-2">
                <span className="text-xs font-mono text-[var(--accent)] uppercase tracking-wider font-semibold">
                  FLAGSHIP PLATFORM // CORE RELEASE
                </span>
                <h3 className="text-display-xl font-bold tracking-tight text-[var(--foreground)]">
                  <span className="editorial-hover-underline">
                    {featuredProject.title}
                  </span>
                </h3>
                <p className="text-base sm:text-lg font-medium text-[var(--foreground)]/80 leading-snug">
                  {featuredProject.tagline}
                </p>
              </div>

              <p className="text-body text-[var(--muted-foreground)] leading-relaxed">
                {featuredProject.description}
              </p>

              {/* Factual Architectural Highlights */}
              <div className="flex flex-col gap-3 py-3 border-y border-[var(--border)] text-xs font-mono text-[var(--foreground)]">
                <div className="flex items-start gap-2.5">
                  <span className="text-[var(--primary)] font-bold">01 //</span>
                  <span>
                    Interactive graph &amp; tree traversal execution with
                    step-by-step state inspection.
                  </span>
                </div>
                <div className="flex items-start gap-2.5">
                  <span className="text-[var(--accent)] font-bold">
                    02 //
                  </span>
                  <span>
                    Asymptotic complexity visualization (Big-O bounds) for
                    searching and sorting algorithms.
                  </span>
                </div>
                <div className="flex items-start gap-2.5">
                  <span className="text-[var(--primary)] font-bold">03 //</span>
                  <span>
                    Client-side state simulation built with React and TypeScript
                    for deterministic playback.
                  </span>
                </div>
              </div>

              {/* Technology Tags */}
              <div className="flex flex-wrap gap-2 pt-1">
                {featuredProject.tags.map((tag) => (
                  <span
                    key={tag}
                    className="text-xs font-mono px-3 py-1 bg-[var(--surface-subtle)] text-[var(--foreground)] border border-[var(--border)]"
                  >
                    {tag}
                  </span>
                ))}
              </div>

              {/* Verified Links or Status Indicator */}
              <div className="pt-2">{renderProjectLinks(featuredProject)}</div>
            </div>

            {/* Right 6 Cols: Interactive Graph & Algorithm Execution Canvas */}
            <div className="lg:col-span-6 flex flex-col gap-3 project-parallax-visual">
              <div
                className="overflow-hidden transition-shadow duration-300 ease-out group-hover:shadow-[var(--shadow-card)]"
                data-cursor="drag"
                data-cursor-label="EXPLORE"
              >
                <AlgoVerseVisual />
              </div>
              <div className="flex items-center justify-between text-[11px] font-mono text-[var(--muted-foreground)] px-1">
                <span>[ FIG. 01 // DSA EXECUTION ENGINE ]</span>
                <span className="text-[var(--primary)] font-medium">
                  INTERACTIVE STATE MACHINE
                </span>
              </div>
            </div>
          </div>
        </InteractiveSurface>

        {/* ================================================================= */}
        {/* 2. PROJECT 02: DISCIPLINED AF (3D & Fitness Experience)           */}
        {/* ================================================================= */}
        <InteractiveSurface
          enableTilt={false}
          pressScale={1}
          cursorVariant="card"
          className="disciplined-spread p-6 sm:p-10 border border-[var(--primary)]/40 bg-[var(--card)] shadow-[var(--shadow-card)] mb-14 md:mb-20 hover:border-[var(--primary)] transition-colors duration-300 relative overflow-hidden group"
        >
          {/* Subtle Ambient Ember Radial Floor */}
          <div
            className="absolute -top-28 -left-28 w-[420px] h-[420px] rounded-full opacity-80 pointer-events-none"
            style={{
              background:
                "radial-gradient(circle, var(--primary-subtle) 0%, transparent 70%)",
            }}
            aria-hidden="true"
          />

          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border)] pb-4 mb-8 text-xs font-mono relative z-10">
            <span className="text-[var(--primary)] font-bold uppercase tracking-wider">
              {disciplinedProject.category}
            </span>
            <div className="flex items-center gap-3">
              <span className="px-2.5 py-0.5 bg-[var(--surface-subtle)] border border-[var(--border)] text-[var(--foreground)] uppercase tracking-wider">
                {disciplinedProject.badgeText}
              </span>
              <span className="text-[var(--muted-foreground)]">02 / 04</span>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            {/* Visual (5 Cols) */}
            <div className="lg:col-span-5 order-2 lg:order-1 project-parallax-visual">
              <div
                className="overflow-hidden transition-shadow duration-300 ease-out group-hover:shadow-[var(--shadow-card)]"
                data-cursor="drag"
                data-cursor-label="EXPLORE"
              >
                <DisciplinedVisual />
              </div>
              <div className="flex items-center justify-between text-[11px] font-mono text-[var(--muted-foreground)] mt-2 px-1">
                <span>[ FIG. 02 // 3D ISOMETRIC MESH ]</span>
                <span className="text-[var(--accent)] font-medium">
                  PHYSIQUE &amp; LOAD TRACKING
                </span>
              </div>
            </div>

            {/* Details (7 Cols) */}
            <div className="lg:col-span-7 order-1 lg:order-2 flex flex-col gap-5">
              <div className="flex flex-col gap-1.5">
                <span className="text-xs font-mono text-[var(--accent)] uppercase tracking-wider font-semibold">
                  3D INTERFACE // HEALTH TECH
                </span>
                <h3 className="text-h2 font-bold tracking-tight text-[var(--foreground)]">
                  <span className="editorial-hover-underline">
                    {disciplinedProject.title}
                  </span>
                </h3>
                <p className="text-base font-medium text-[var(--foreground)]/80">
                  {disciplinedProject.tagline}
                </p>
              </div>

              <p className="text-body text-[var(--muted-foreground)] leading-relaxed">
                {disciplinedProject.description}
              </p>

              <div className="flex flex-wrap gap-2 pt-2">
                {disciplinedProject.tags.map((tag) => (
                  <span
                    key={tag}
                    className="text-xs font-mono px-3 py-1 bg-[var(--surface-subtle)] text-[var(--foreground)] border border-[var(--border)]"
                  >
                    {tag}
                  </span>
                ))}
              </div>

              <div className="pt-2">{renderProjectLinks(disciplinedProject)}</div>
            </div>
          </div>
        </InteractiveSurface>

        {/* ================================================================= */}
        {/* 3 & 4. ASYMMETRIC SUPPORTING PAIR: AF MOTION & SOLOSAATHI CIRCLE  */}
        {/* ================================================================= */}
        <div className="supporting-pair-grid grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 items-stretch">
          {/* AF Motion */}
          <InteractiveSurface
            maxTiltDeg={1.4}
            pressScale={0.994}
            cursorVariant="card"
            className="supporting-pair-item p-6 sm:p-8 border border-[var(--border)] bg-[var(--card)] shadow-[var(--shadow-card)] flex flex-col justify-between hover:border-[var(--accent)]/55 transition-colors duration-300 group overflow-hidden"
          >
            <div className="flex flex-col gap-6">
              <div className="flex items-center justify-between border-b border-[var(--border)] pb-3 text-xs font-mono">
                <span className="text-[var(--accent)] font-semibold uppercase tracking-wider">
                  {afMotionProject.category}
                </span>
                <span className="text-[var(--muted-foreground)]">03 / 04</span>
              </div>

              <div className="flex flex-col gap-1.5">
                <h3 className="text-h3 font-bold tracking-tight text-[var(--foreground)]">
                  <span className="editorial-hover-underline">
                    {afMotionProject.title}
                  </span>
                </h3>
                <p className="text-xs font-mono text-[var(--primary)]">
                  {afMotionProject.tagline}
                </p>
              </div>

              <div
                className="overflow-hidden transition-shadow duration-300 ease-out group-hover:shadow-[var(--shadow-card)]"
                data-cursor="drag"
                data-cursor-label="EXPLORE"
              >
                <AFMotionVisual />
              </div>

              <p className="text-body-sm text-[var(--muted-foreground)] leading-relaxed">
                {afMotionProject.description}
              </p>
            </div>

            <div className="flex flex-col gap-4 pt-6 border-t border-[var(--border)] mt-6">
              <div className="flex flex-wrap gap-1.5">
                {afMotionProject.tags.map((tag) => (
                  <span
                    key={tag}
                    className="text-[11px] font-mono px-2.5 py-1 bg-[var(--surface-subtle)] text-[var(--foreground)] border border-[var(--border)]"
                  >
                    {tag}
                  </span>
                ))}
              </div>
              {renderProjectLinks(afMotionProject)}
            </div>
          </InteractiveSurface>

          {/* SoloSaathi Circle */}
          <InteractiveSurface
            maxTiltDeg={1.4}
            pressScale={0.994}
            cursorVariant="card"
            className="supporting-pair-item p-6 sm:p-8 border border-[var(--border)] bg-[var(--card)] shadow-[var(--shadow-card)] flex flex-col justify-between hover:border-[var(--primary)]/55 transition-colors duration-300 group overflow-hidden"
          >
            <div className="flex flex-col gap-6">
              <div className="flex items-center justify-between border-b border-[var(--border)] pb-3 text-xs font-mono">
                <span className="text-[var(--primary)] font-semibold uppercase tracking-wider">
                  {soloSaathiProject.category}
                </span>
                <span className="text-[var(--muted-foreground)]">04 / 04</span>
              </div>

              <div className="flex flex-col gap-1.5">
                <h3 className="text-h3 font-bold tracking-tight text-[var(--foreground)]">
                  <span className="editorial-hover-underline">
                    {soloSaathiProject.title}
                  </span>
                </h3>
                <p className="text-xs font-mono text-[var(--accent)]">
                  {soloSaathiProject.tagline}
                </p>
              </div>

              <div
                className="overflow-hidden transition-shadow duration-300 ease-out group-hover:shadow-[var(--shadow-card)]"
                data-cursor="drag"
                data-cursor-label="EXPLORE"
              >
                <SoloSaathiVisual />
              </div>

              <p className="text-body-sm text-[var(--muted-foreground)] leading-relaxed">
                {soloSaathiProject.description}
              </p>
            </div>

            <div className="flex flex-col gap-4 pt-6 border-t border-[var(--border)] mt-6">
              <div className="flex flex-wrap gap-1.5">
                {soloSaathiProject.tags.map((tag) => (
                  <span
                    key={tag}
                    className="text-[11px] font-mono px-2.5 py-1 bg-[var(--surface-subtle)] text-[var(--foreground)] border border-[var(--border)]"
                  >
                    {tag}
                  </span>
                ))}
              </div>
              {renderProjectLinks(soloSaathiProject)}
            </div>
          </InteractiveSurface>
        </div>
      </Container>
    </section>
  );
}
