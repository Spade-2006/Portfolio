"use client";

import React, { useState, useRef } from "react";
import { useGSAP } from "@gsap/react";
import {
  DURATION,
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
import { SkillsSchematic } from "@/components/sections/skills-schematic";

export interface SkillDomain {
  id: string;
  code: string;
  name: string;
  subtitle: string;
  annotation: string;
  technologies: string[];
  techRoles: Record<string, string>;
  accentColor: "amber" | "ember";
}

const SKILL_DOMAINS: SkillDomain[] = [
  {
    id: "languages",
    code: "01",
    name: "Programming Languages",
    subtitle: "Core syntax, type systems & execution models",
    annotation:
      "Foundational languages utilized for systems logic, type-safe application engineering, algorithmic problem solving, and automation.",
    technologies: ["TypeScript", "JavaScript", "Python", "C/C++", "SQL"],
    techRoles: {
      TypeScript: "Static Type Discipline & Scalable Systems",
      JavaScript: "ECMAScript Runtime & Asynchronous Event Loop",
      Python: "Rapid Prototyping, Scripting & Algorithmic Analysis",
      "C/C++": "Low-Level Memory Architecture & Computational Foundations",
      SQL: "Declarative Relational Queries & Data Manipulation",
    },
    accentColor: "amber",
  },
  {
    id: "frontend",
    code: "02",
    name: "Frontend Development",
    subtitle: "Modern client-side engineering & fluid interfaces",
    annotation:
      "Client-side architecture emphasizing React 19 Server Components, App Router semantics, responsive design systems, and semantic accessibility.",
    technologies: ["React 19", "Next.js", "Tailwind CSS", "HTML5", "CSS3"],
    techRoles: {
      "React 19": "Component Architecture, Actions & Concurrent Primitives",
      "Next.js": "Hybrid Rendering, App Router & Static/Dynamic Pipelines",
      "Tailwind CSS": "Utility-First Design Tokens & Responsive Typography",
      HTML5: "Semantic Markup, Document Trees & Accessibility Standards",
      CSS3: "Layout Geometry, Flexbox/Grid & Custom Design Variables",
    },
    accentColor: "ember",
  },
  {
    id: "backend",
    code: "03",
    name: "Backend Development",
    subtitle: "Server execution, APIs & network pipelines",
    annotation:
      "Server-side engineering with stateless route handlers, structured API contracts, request validation, and resilient middleware boundaries.",
    technologies: [
      "Node.js",
      "REST APIs",
      "Route Handlers",
      "Server Components",
      "Middleware",
    ],
    techRoles: {
      "Node.js": "Event-Driven Server Execution & Modular Services",
      "REST APIs": "Stateless Resource Schemas & HTTP Status Conventions",
      "Route Handlers": "Type-Safe Server Endpoints & Request Processing",
      "Server Components": "Zero-Bundle-Size Server Renders & Direct Data Access",
      Middleware: "Edge Request Interception, Headers & Path Routing",
    },
    accentColor: "amber",
  },
  {
    id: "databases",
    code: "04",
    name: "Databases",
    subtitle: "Persistence, relational modeling & data integrity",
    annotation:
      "Data layer design focusing on normalized entity relationships, foreign key integrity, query performance, and reliable application storage.",
    technologies: [
      "PostgreSQL",
      "SQLite",
      "Database Design",
      "Relational Modeling",
    ],
    techRoles: {
      PostgreSQL: "Enterprise Relational Database with Complex Constraint Enforcement",
      SQLite: "Zero-Configuration Serverless Embedded Persistence",
      "Database Design": "Schema Normalization, Indexes & Domain Invariants",
      "Relational Modeling": "Entity Relationship Diagrams & Foreign Key Architecture",
    },
    accentColor: "ember",
  },
  {
    id: "tools",
    code: "05",
    name: "Tools & Technologies",
    subtitle: "Compilation toolchains, version control & workflows",
    annotation:
      "Modern developer toolchains supporting fast feedback loops, strict code verification, version control integrity, and API inspection.",
    technologies: [
      "Git",
      "GitHub",
      "Turbopack",
      "ESLint",
      "npm",
      "Postman/Thunder Client",
    ],
    techRoles: {
      Git: "Distributed Version Control & Atomic Commit Histories",
      GitHub: "Collaborative Code Review, Pull Requests & Issue Management",
      Turbopack: "Incremental Rust-Based Bundler for Instant Feedback",
      ESLint: "Static Code Analysis & Strict Architectural Linting",
      npm: "Dependency Management & Script Orchestration",
      "Postman/Thunder Client": "HTTP Endpoint Inspection & Contract Verification",
    },
    accentColor: "amber",
  },
  {
    id: "cs-fundamentals",
    code: "06",
    name: "Core Computer Science",
    subtitle: "Academic rigor, algorithmic discipline & systems theory",
    annotation:
      "Foundational computer science principles learned through undergraduate study: computational complexity, memory paradigms, and concurrent systems.",
    technologies: ["DSA", "Algorithms", "OOP", "OS basics", "DBMS"],
    techRoles: {
      DSA: "Fundamental Data Structures (Trees, Graphs, Queues, Hash Tables)",
      Algorithms: "Sorting, Searching, Dynamic Programming & Big-O Optimization",
      OOP: "Encapsulation, Polymorphism, Inheritance & Interface Abstractions",
      "OS basics": "Processes, Threads, Memory Virtualization & Concurrency",
      DBMS: "ACID Properties, Transaction Concurrency & Transaction Logs",
    },
    accentColor: "ember",
  },
];

export interface SkillsSectionProps {
  className?: string;
}

export function SkillsSection({ className = "" }: SkillsSectionProps) {
  const [activeDomainId, setActiveDomainId] = useState<string>("languages");
  const [hoveredTech, setHoveredTech] = useState<string | null>(null);

  const sectionRef = useRef<HTMLElement>(null);
  const detailsPanelRef = useRef<HTMLDivElement>(null);
  const hasInteractedRef = useRef(false);

  const reducedMotion = useReducedMotion();

  const activeDomain =
    SKILL_DOMAINS.find((d) => d.id === activeDomainId) || SKILL_DOMAINS[0];

  // GSAP Entrance Choreography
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
        .from(".skills-masthead", {
          opacity: 0,
          y: -10,
          duration: 0.55,
        })
        .from(
          ".skills-kicker-char",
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
          ".skills-heading-word",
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
          ".skills-lead-para",
          {
            opacity: 0,
            y: 12,
            duration: 0.65,
            ease: EASING.smooth,
          },
          "-=0.5"
        );

      const workspaceTl = gsap.timeline({
        scrollTrigger: {
          trigger: ".skills-workspace-grid",
          start: SCROLL_TRIGGER.sectionStart,
          toggleActions: SCROLL_TRIGGER.toggleActions,
          invalidateOnRefresh: true,
        },
        defaults: { ease: EASING.smooth },
      });

      workspaceTl
        .from(".skills-rack-item", {
          opacity: 0,
          x: -20,
          duration: 0.7,
          stagger: STAGGER.base,
          ease: EASING.smooth,
        })
        .from(
          ".skills-schematic-wrap",
          {
            opacity: 0,
            scale: 0.96,
            duration: 0.8,
            ease: EASING.delicate,
          },
          "-=0.45"
        )
        .from(
          ".skills-specimen-item",
          {
            opacity: 0,
            y: 16,
            duration: DURATION.base,
            stagger: STAGGER.tight,
            ease: EASING.smooth,
          },
          "-=0.4"
        );
    },
    { scope: sectionRef, dependencies: [reducedMotion] }
  );

  // Clean, race-free reveal whenever user switches active domain tab
  useGSAP(
    () => {
      if (!hasInteractedRef.current || reducedMotion || !detailsPanelRef.current) return;
      gsap.killTweensOf(".skills-specimen-item");
      gsap.fromTo(
        ".skills-specimen-item",
        { opacity: 0, y: 10 },
        {
          opacity: 1,
          y: 0,
          duration: 0.36,
          stagger: 0.035,
          ease: EASING.smooth,
          clearProps: "transform",
        }
      );
    },
    { scope: detailsPanelRef, dependencies: [activeDomainId, reducedMotion] }
  );

  // Immediate responsive domain switch
  const handleDomainChange = (domainId: string) => {
    if (domainId === activeDomainId) return;
    hasInteractedRef.current = true;
    gsap.killTweensOf(".skills-specimen-item");
    setActiveDomainId(domainId);
    setHoveredTech(null);
  };

  // Accessible keyboard navigation for tabs
  const handleKeyDown = (e: React.KeyboardEvent, index: number) => {
    let nextIndex = index;
    if (e.key === "ArrowDown" || e.key === "ArrowRight") {
      e.preventDefault();
      nextIndex = (index + 1) % SKILL_DOMAINS.length;
    } else if (e.key === "ArrowUp" || e.key === "ArrowLeft") {
      e.preventDefault();
      nextIndex = (index - 1 + SKILL_DOMAINS.length) % SKILL_DOMAINS.length;
    } else if (e.key === "Home") {
      e.preventDefault();
      nextIndex = 0;
    } else if (e.key === "End") {
      e.preventDefault();
      nextIndex = SKILL_DOMAINS.length - 1;
    } else {
      return;
    }

    const nextDomain = SKILL_DOMAINS[nextIndex];
    handleDomainChange(nextDomain.id);
    const nextTab = document.getElementById(`skills-tab-${nextDomain.id}`);
    nextTab?.focus();
  };

  return (
    <section
      ref={sectionRef}
      id="skills"
      aria-label="Technical Skills and Domains"
      className={`relative py-24 md:py-32 lg:py-40 overflow-hidden border-t border-[var(--border)] bg-[var(--background)] ${className}`}
    >
      <Container>
        {/* Technical Masthead Bar */}
        <header className="skills-masthead border-b border-[var(--border)] pb-4 mb-12 md:mb-16">
          <div className="flex flex-wrap items-center justify-between gap-4 text-xs font-mono tracking-widest uppercase">
            <div className="flex items-center gap-2.5 text-[var(--accent-secondary)] font-semibold">
              <span
                className="w-2 h-2 rounded-full bg-[var(--accent-secondary)] animate-pulse"
                aria-hidden="true"
              />
              <span>SECTION // <NumericCounter value={2} padZero /></span>
            </div>

            <div className="hidden sm:block text-[var(--muted-foreground)]">
              ENGINEER&apos;S WORKBENCH // DOMAIN INSPECTOR
            </div>

            <div className="text-[var(--accent)] font-medium">
              STATUS // <NumericCounter value={6} /> DOMAINS OPERATIONAL
            </div>
          </div>
        </header>

        {/* Editorial Heading with Kinetic Typography Line */}
        <div className="max-w-4xl mb-14 md:mb-20">
          <EditorialKicker
            text="[ ARCHITECTURAL CAPABILITIES ]"
            className="text-xs sm:text-sm font-mono uppercase tracking-widest text-[var(--accent)] font-semibold mb-3"
            charClassName="skills-kicker-char"
          />
          <MaskedHeading
            as="h2"
            text="Architecting software from algorithmic foundations to responsive, end-to-end interfaces."
            className="text-h1 tracking-tight text-[var(--foreground)] leading-[1.15]"
            wordClassName="skills-heading-word"
          />
          <p className="skills-lead-para text-body text-[var(--muted-foreground)] leading-relaxed mt-4 max-w-2xl">
            An interactive schematic of technical proficiencies. Select a domain
            to examine its architectural runtime, language semantics, and
            underlying technologies.
          </p>
        </div>

        {/* The Engineer's Workspace: Asymmetric 12-Column Layout */}
        <div className="skills-workspace-grid grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Left Column: Domain Selector Console (4 Cols) */}
          <div className="lg:col-span-4 flex flex-col gap-3">
            <div className="flex items-center justify-between px-2 pb-2 border-b border-[var(--border)] text-xs font-mono text-[var(--muted-foreground)] uppercase">
              <span>SELECT DOMAIN</span>
              <span>[ ARROWS / CLICK ]</span>
            </div>

            <div
              role="tablist"
              aria-label="Skill Domains"
              className="flex flex-col gap-2"
            >
              {SKILL_DOMAINS.map((domain, index) => {
                const isActive = domain.id === activeDomain.id;
                const isAmber = domain.accentColor === "amber";

                return (
                  <button
                    key={domain.id}
                    id={`skills-tab-${domain.id}`}
                    role="tab"
                    aria-selected={isActive}
                    aria-controls={`skills-panel-${domain.id}`}
                    tabIndex={isActive ? 0 : -1}
                    data-interactive-press="true"
                    data-cursor="button"
                    data-cursor-label="SELECT"
                    onClick={() => handleDomainChange(domain.id)}
                    onKeyDown={(e) => handleKeyDown(e, index)}
                    className={`skills-rack-item group relative text-left p-4 sm:p-5 border transition-[background-color,border-color,box-shadow,padding] duration-200 outline-none focus-visible:ring-1 focus-visible:ring-[var(--primary)] cursor-pointer ${
                      isActive
                        ? "bg-[var(--surface)] border-[var(--border-hover)] shadow-[var(--shadow-card)] pl-5 sm:pl-6"
                        : "bg-transparent border-[var(--border)] hover:bg-[var(--surface)]/65 hover:border-[var(--border-hover)]"
                    }`}
                  >
                    {/* Animated Active Indicator Line */}
                    <span
                      className={`absolute left-0 top-3 bottom-3 w-1 rounded-r bg-[var(--accent)] transition-all duration-300 ${
                        isActive ? "opacity-100 scale-y-100" : "opacity-0 scale-y-0"
                      }`}
                      aria-hidden="true"
                    />
                    {/* Active Accent Indicator Strip */}
                    <div
                      className={`absolute left-0 top-0 bottom-0 w-1 transition-all duration-200 ${
                        isActive
                          ? isAmber
                            ? "bg-[var(--accent)]"
                            : "bg-[var(--primary)]"
                          : "bg-transparent group-hover:bg-[var(--border)]"
                      }`}
                      aria-hidden="true"
                    />

                    <div className="flex items-center justify-between mb-1.5 pl-2">
                      <span className="text-[11px] font-mono tracking-wider uppercase text-[var(--muted-foreground)]">
                        {`0${index + 1} // DOMAIN`}
                      </span>
                      {isActive && (
                        <span
                          className={`text-[10px] font-mono tracking-wider font-semibold uppercase px-1.5 py-0.5 border ${
                            isAmber
                              ? "text-[var(--accent)] border-[var(--accent)]/35 bg-[var(--accent-subtle)]"
                              : "text-[var(--primary)] border-[var(--primary)]/35 bg-[var(--primary-subtle)]"
                          }`}
                        >
                          ACTIVE
                        </span>
                      )}
                    </div>

                    <h3 className="text-h4 font-semibold text-[var(--foreground)] pl-2 tracking-tight">
                      {domain.name}
                    </h3>

                    <p className="text-xs text-[var(--muted-foreground)] pl-2 mt-1 font-mono line-clamp-1">
                      {domain.subtitle}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right Column: Central Schematic & Technology Inspector (8 Cols) */}
          <div
            ref={detailsPanelRef}
            id={`skills-panel-${activeDomain.id}`}
            role="tabpanel"
            aria-labelledby={`skills-tab-${activeDomain.id}`}
            className="lg:col-span-8 flex flex-col gap-6"
          >
            {/* Active Domain Schematic Banner */}
            <div
              className="skills-schematic-wrap flex flex-col gap-2"
              data-cursor="drag"
              data-cursor-label="INSPECT"
            >
              <div className="flex items-center justify-between border-b border-[var(--border)] pb-2 px-1 text-xs font-mono">
                <span className="text-[var(--foreground)] font-semibold uppercase">
                  {`SCHEMATIC ROUTING // ${activeDomain.name.toUpperCase()}`}
                </span>
                <span className="text-[var(--accent)] font-medium">
                  {`NODES: 0${activeDomain.technologies.length}`}
                </span>
              </div>

              {/* Central Interactive Circuit Schematic Canvas */}
              <SkillsSchematic
                activeDomainId={activeDomain.id}
                domainName={activeDomain.name}
                technologies={activeDomain.technologies}
                hoveredTech={hoveredTech}
                accentColor={activeDomain.accentColor}
              />
            </div>

            {/* Architectural Annotation */}
            <div className="p-4 sm:p-5 border border-[var(--border)] bg-[var(--surface)]/80 text-body-sm text-[var(--muted-foreground)] leading-relaxed">
              <span className="block text-[11px] font-mono uppercase tracking-wider text-[var(--primary)] font-semibold mb-1">
                ARCHITECTURAL CONTEXT
              </span>
              {activeDomain.annotation}
            </div>

            {/* Spatial Specimen Matrix: The Domain's Technologies */}
            <div className="flex flex-col gap-2.5">
              <div className="flex items-center justify-between text-xs font-mono text-[var(--muted-foreground)] px-1 uppercase border-b border-[var(--border)] pb-1.5">
                <span>REGISTERED SPECIMENS</span>
                <span>HOVER TO PROBE CIRCUIT</span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {activeDomain.technologies.map((tech, idx) => {
                  const role = activeDomain.techRoles[tech] || "Technology Stack Component";
                  const isHovered = hoveredTech === tech;

                  return (
                    <InteractiveSurface
                      key={tech}
                      maxTiltDeg={2.2}
                      pressScale={0.985}
                      cursorVariant="card"
                      onMouseEnter={() => setHoveredTech(tech)}
                      onMouseLeave={() => setHoveredTech(null)}
                      className={`skills-specimen-item group p-4 border transition-[background-color,border-color,box-shadow] duration-200 select-none overflow-hidden ${
                        isHovered
                          ? "bg-[var(--surface)] border-[var(--primary)] shadow-[var(--shadow-card)]"
                          : "bg-[var(--card)] border-[var(--border)] hover:border-[var(--border-hover)]"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3 mb-2">
                        <span className="text-xs font-mono text-[var(--muted-foreground)]">
                          {`${activeDomain.code}.${idx + 1}`}
                        </span>
                        <span
                          className={`w-2 h-2 rounded-full transition-colors ${
                            isHovered
                              ? activeDomain.accentColor === "amber"
                                ? "bg-[var(--accent)]"
                                : "bg-[var(--primary)]"
                              : "bg-[var(--border-hover)]"
                          }`}
                          aria-hidden="true"
                        />
                      </div>

                      <h4 className="text-base font-semibold text-[var(--foreground)] tracking-tight group-hover:text-[var(--primary)] transition-colors">
                        {tech}
                      </h4>

                      <p className="text-xs text-[var(--muted-foreground)] font-mono mt-1.5 leading-normal">
                        {role}
                      </p>
                    </InteractiveSurface>
                  );
                })}
              </div>
            </div>

            {/* Bottom Real-Time Telemetry Readout */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[var(--border)] text-[11px] font-mono text-[var(--muted-foreground)]">
              <div className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent)]" />
                <span>WORKSPACE // INTERACTIVE STACK</span>
              </div>
              <div>STACK REVISION // 2026.04</div>
              <div className="text-[var(--accent-secondary)] font-medium">
                ALL CONSTRAINTS VERIFIED
              </div>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
