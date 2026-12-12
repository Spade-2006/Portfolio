"use client";

import React, { useRef } from "react";
import { useGSAP } from "@gsap/react";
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

export interface EducationSectionProps {
  className?: string;
}

// 6 Core Coursework Focus Areas (Preserved exactly, presented as an academic ledger)
const COURSEWORK_LEDGER = [
  {
    code: "CS.101",
    name: "Data Structures & Algorithms",
    focus: "Trees, graphs, dynamic programming & asymptotic complexity (Big-O)",
  },
  {
    code: "CS.102",
    name: "Object-Oriented Programming",
    focus: "Polymorphism, encapsulation, abstraction & architectural modularity",
  },
  {
    code: "CS.103",
    name: "Database Management Systems",
    focus: "Relational modeling, normalization, indexing & ACID transactions",
  },
  {
    code: "CS.104",
    name: "Operating Systems",
    focus: "Process scheduling, memory virtualization, concurrency & system calls",
  },
  {
    code: "CS.105",
    name: "Computer Networks",
    focus: "TCP/IP stack, socket architecture, HTTP protocol & routing logic",
  },
  {
    code: "CS.106",
    name: "Software Engineering",
    focus: "System lifecycle modeling, design patterns, testing & clean code",
  },
];

// 3 Learning Milestones (Preserved from existing project information)
const LEARNING_MILESTONES = [
  {
    station: "01",
    tag: "THEORETICAL MASTERY",
    title: "Algorithmic Problem Solving & Complexity Discipline",
    body: "Consistent practice in data structures and algorithmic patterns — developing intuitive understanding of time and space complexity trade-offs, edge-case resilience, and writing clean, verifiable solutions from first principles.",
    focusPillar: "Data Structures // Algorithms // Complexity",
  },
  {
    station: "02",
    tag: "SYSTEM IMPLEMENTATION",
    title: "Translating Theoretical Concepts into Full-Stack Execution",
    body: "Bridging abstract university computing principles into production software — architecting reactive web systems, stateful algorithm visualizers (AlgoVerse), and exploring 3D frontend interface paradigms.",
    focusPillar: "Web Architecture // React & Next.js // Systems",
  },
  {
    station: "03",
    tag: "ENGINEERING DISCIPLINE",
    title: "Code Quality, Performance & Clean Architecture",
    body: "Adopting strict static TypeScript typing, modular architectural boundaries, responsive typography systems, and fluid motion choreography with minimal overhead and zero unnecessary dependencies.",
    focusPillar: "Clean Code // TypeScript // Modular Systems",
  },
];

export function EducationSection({ className = "" }: EducationSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const timelineLineRef = useRef<HTMLDivElement>(null);

  const reducedMotion = useReducedMotion();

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
        .from(".education-masthead", {
          opacity: 0,
          y: -10,
          duration: 0.55,
        })
        .from(
          ".education-kicker-char",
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
          ".education-heading-word",
          {
            opacity: 0,
            yPercent: 105,
            duration: 0.76,
            stagger: STAGGER.word,
            ease: EASING.expressive,
          },
          "-=0.38"
        )
        .from(
          ".education-lead-para",
          {
            opacity: 0,
            y: 12,
            duration: 0.65,
            ease: EASING.smooth,
          },
          "-=0.5"
        )
        .from(
          ".university-anchor",
          {
            opacity: 0,
            y: 18,
            duration: 0.75,
            ease: EASING.smooth,
          },
          "-=0.48"
        )
        .from(
          ".coursework-item",
          {
            opacity: 0,
            y: 12,
            duration: 0.5,
            stagger: 0.035,
            ease: EASING.smooth,
          },
          "-=0.48"
        );

      gsap.from(".timeline-station", {
        scrollTrigger: {
          trigger: ".timeline-container",
          start: SCROLL_TRIGGER.sectionStart,
          toggleActions: SCROLL_TRIGGER.toggleActions,
          invalidateOnRefresh: true,
        },
        opacity: 0,
        x: -16,
        y: 12,
        duration: 0.8,
        stagger: 0.16,
        ease: EASING.smooth,
      });

      if (timelineLineRef.current) {
        gsap.fromTo(
          timelineLineRef.current,
          { scaleY: 0, transformOrigin: "top center" },
          {
            scaleY: 1,
            ease: "none",
            scrollTrigger: {
              trigger: ".timeline-container",
              start: "top 75%",
              end: "bottom 60%",
              scrub: SCROLL_TRIGGER.scrub,
              invalidateOnRefresh: true,
            },
          }
        );
      }
    },
    { scope: sectionRef, dependencies: [reducedMotion] }
  );

  return (
    <section
      ref={sectionRef}
      id="education"
      aria-label="Academic Background and Milestones"
      className={`relative py-24 md:py-32 lg:py-40 overflow-hidden border-t border-[var(--border)] bg-[var(--background)] ${className}`}
    >
      <Container>
        {/* Academic Masthead Bar */}
        <header className="education-masthead border-b border-[var(--border)] pb-4 mb-12 md:mb-16">
          <div className="flex flex-wrap items-center justify-between gap-4 text-xs font-mono tracking-widest uppercase">
            <div className="flex items-center gap-2.5 text-[var(--accent)] font-semibold">
              <span
                className="w-2 h-2 rounded-full bg-[var(--accent)] animate-pulse"
                aria-hidden="true"
              />
              <span>SECTION // <NumericCounter value={4} padZero /></span>
            </div>

            <div className="hidden sm:block text-[var(--muted-foreground)]">
              ACADEMIC CHRONICLE &amp; THEORETICAL CURRICULUM
            </div>

            <div className="text-[var(--accent-secondary)] font-medium">
              LPU // CSE FACULTY
            </div>
          </div>
        </header>

        {/* Section Header */}
        <div className="max-w-4xl mb-16 md:mb-24">
          <EditorialKicker
            text="[ SCHOLASTIC TRAJECTORY ]"
            className="text-xs sm:text-sm font-mono uppercase tracking-widest text-[var(--accent-secondary)] font-semibold mb-3"
            charClassName="education-kicker-char"
          />
          <MaskedHeading
            as="h2"
            text="Theoretical depth meeting continuous, self-directed exploration."
            className="text-h1 tracking-tight text-[var(--foreground)] leading-[1.14]"
            wordClassName="education-heading-word"
          />
          <p className="education-lead-para text-body text-[var(--muted-foreground)] leading-relaxed mt-4 max-w-2xl">
            Undergraduate study in Computer Science and Engineering at Lovely
            Professional University, paired with foundational milestones in
            systems engineering, algorithmic discipline, and software craft.
          </p>
        </div>

        {/* ================================================================= */}
        {/* 1. CENTRAL DEGREE & INSTITUTIONAL FOCUS SPREAD                     */}
        {/* ================================================================= */}
        <InteractiveSurface
          enableTilt={false}
          pressScale={1}
          cursorVariant="card"
          className="university-anchor relative p-8 sm:p-12 lg:p-16 border border-[var(--border)] bg-[var(--card)] shadow-[var(--shadow-card)] mb-20 overflow-hidden"
        >
          {/* Subtle Ambient Background Wash */}
          <div
            className="absolute -top-32 -right-32 w-[420px] h-[420px] rounded-full opacity-70 pointer-events-none"
            style={{
              background:
                "radial-gradient(circle, var(--accent-subtle) 0%, transparent 70%)",
            }}
            aria-hidden="true"
          />

          <div className="flex flex-col gap-10 relative z-10">
            {/* Institution & Candidacy Kicker */}
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border)] pb-6 text-xs font-mono">
              <div className="flex items-center gap-3 text-[var(--accent)] font-semibold uppercase tracking-wider">
                <span className="w-2 h-2 rounded-full bg-[var(--accent)]" />
                <span>FORMAL EDUCATION // B.TECH</span>
              </div>
              <div className="flex items-center gap-3 text-[var(--muted-foreground)]">
                <span>UNDERGRADUATE DEGREE</span>
                <span>•</span>
                <span>PUNJAB, INDIA</span>
              </div>
            </div>

            {/* University & Degree Typography */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-baseline">
              <div className="lg:col-span-5 flex flex-col gap-2">
                <span className="text-xs font-mono uppercase tracking-widest text-[var(--accent-secondary)] font-semibold">
                  INSTITUTION
                </span>
                <h3 className="text-display-xl font-serif font-light text-[var(--foreground)] tracking-tight leading-none">
                  Lovely Professional University
                </h3>
                <p className="text-xs font-mono text-[var(--muted-foreground)] mt-1">
                  Department of Computer Science &amp; Engineering
                </p>
              </div>

              <div className="lg:col-span-7 flex flex-col gap-4 lg:pl-8 lg:border-l lg:border-[var(--border)]">
                <span className="text-xs font-mono uppercase tracking-widest text-[var(--accent)] font-semibold">
                  DEGREE PROGRAM
                </span>
                <h4 className="text-h2 font-bold tracking-tight text-[var(--foreground)] leading-snug">
                  Bachelor of Technology in Computer Science and Engineering
                </h4>
                <p className="text-body text-[var(--muted-foreground)] leading-relaxed">
                  Focusing on core computing curriculum, software engineering
                  practices, data structures, algorithms, and scalable web
                  architectures. Developing a strong theoretical foundation to
                  engineer reliable, high-performance systems.
                </p>
              </div>
            </div>

            {/* Integrated Coursework Ledger (Structured Academic Syllabus Matrix) */}
            <div className="border-t border-[var(--border)] pt-8 flex flex-col gap-5">
              <div className="flex items-center justify-between text-xs font-mono uppercase tracking-widest">
                <span className="text-[var(--accent)] font-semibold">
                  CORE CURRICULUM SYLLABUS MATRIX
                </span>
                <span className="text-[var(--muted-foreground)]">
                  06 FOUNDATIONAL AREAS
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {COURSEWORK_LEDGER.map((course) => (
                  <InteractiveSurface
                    key={course.code}
                    maxTiltDeg={2.2}
                    pressScale={0.985}
                    cursorVariant="card"
                    className="coursework-item p-4 border border-[var(--border)] bg-[var(--surface-subtle)] hover:border-[var(--primary)]/45 hover:bg-[var(--surface-hover)]/45 transition-colors duration-200 flex flex-col justify-between select-none overflow-hidden"
                  >
                    <div className="flex items-center justify-between text-[11px] font-mono text-[var(--primary)] font-semibold mb-2">
                      <span>{course.code}</span>
                      <span className="w-1.5 h-1.5 rounded-full bg-[var(--border-hover)]" />
                    </div>
                    <h5 className="text-sm font-semibold text-[var(--foreground)] tracking-tight mb-1">
                      {course.name}
                    </h5>
                    <p className="text-xs text-[var(--muted-foreground)] font-mono leading-normal">
                      {course.focus}
                    </p>
                  </InteractiveSurface>
                ))}
              </div>
            </div>
          </div>
        </InteractiveSurface>

        {/* ================================================================= */}
        {/* 2. ELEGANT ACADEMIC & LEARNING MILESTONE TIMELINE                  */}
        {/* ================================================================= */}
        <div className="timeline-container relative max-w-4xl mx-auto flex flex-col gap-12">
          {/* Timeline Header */}
          <div className="flex items-center gap-4 text-xs font-mono uppercase tracking-widest text-[var(--muted-foreground)] border-b border-[var(--border)] pb-3">
            <span className="text-[var(--accent)] font-semibold">
              CHRONICLE // CONTINUOUS MILESTONES
            </span>
            <span className="h-[1px] flex-1 bg-[var(--border)]" />
            <span>PROGRESSION</span>
          </div>

          <div className="relative pl-8 sm:pl-12 flex flex-col gap-12 md:gap-16">
            {/* Animated Vertical Spine */}
            <div
              ref={timelineLineRef}
              className="absolute left-2.5 sm:left-3.5 top-2 bottom-2 w-[1px] bg-gradient-to-b from-[var(--accent)] via-[var(--accent-secondary)] to-[var(--border)]"
              aria-hidden="true"
            />

            {/* Static background hairline track */}
            <div
              className="absolute left-2.5 sm:left-3.5 top-0 bottom-0 w-[1px] bg-[var(--border)] opacity-40 -z-10"
              aria-hidden="true"
            />

            {/* Timeline Station Nodes */}
            {LEARNING_MILESTONES.map((milestone) => (
              <div
                key={milestone.station}
                className="timeline-station relative flex flex-col gap-3 group"
              >
                {/* Station Node Marker on the Spine */}
                <div
                  className="absolute -left-[30px] sm:-left-[42px] top-1.5 w-5 h-5 rounded-full bg-[var(--card)] border-2 border-[var(--accent)] flex items-center justify-center shadow-xs transition-transform duration-300 group-hover:scale-125"
                  aria-hidden="true"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent)]" />
                </div>

                {/* Milestone Metadata */}
                <div className="flex items-center gap-3 text-xs font-mono">
                  <span className="text-[var(--accent)] font-semibold">
                    {`STATION // ${milestone.station}`}
                  </span>
                  <span className="text-[var(--muted-foreground)]">•</span>
                  <span className="text-[var(--accent-secondary)] uppercase tracking-wider font-medium">
                    {milestone.tag}
                  </span>
                </div>

                {/* Title */}
                <h4 className="text-h3 font-semibold tracking-tight text-[var(--foreground)] group-hover:text-[var(--accent)] transition-colors duration-200">
                  {milestone.title}
                </h4>

                {/* Description */}
                <p className="text-body text-[var(--muted-foreground)] leading-relaxed max-w-2xl">
                  {milestone.body}
                </p>

                {/* Technical Pillar Tag */}
                <div className="pt-1">
                  <span className="inline-block text-[11px] font-mono px-3 py-1 bg-[var(--surface)] text-[var(--foreground)] border border-[var(--border)]">
                    {milestone.focusPillar}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom Editorial Coordinates */}
        <div className="mt-20 pt-6 border-t border-[var(--border)] flex flex-wrap items-center justify-between gap-4 text-xs font-mono text-[var(--muted-foreground)]">
          <div className="flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent)]" />
            <span>ACADEMIC INTEGRITY // VERIFIED CURRICULUM</span>
          </div>
          <div>CAMPUS // PHAGWARA, PUNJAB</div>
          <div className="text-[var(--accent)] font-medium">
            UNDERGRADUATE CANDIDATE
          </div>
        </div>
      </Container>
    </section>
  );
}
