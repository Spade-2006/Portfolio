"use client";

import React, { useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { useGSAP } from "@gsap/react";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import {
  DURATION,
  EASING,
  SCROLL_TRIGGER,
  ScrollTrigger,
  gsap,
  initGSAP,
  isFinePointerDevice,
  useIntroReady,
  useReducedMotion,
} from "@/lib/motion";
import { Container } from "@/components/ui/container";
import { Magnetic } from "@/components/ui/magnetic";
import satyanshPortrait from "../../../public/Satyansh.jpg";

interface HeroSectionProps {
  className?: string;
}

const CURSIVE_FIRST_NAME = "Satyansh".split("");

/**
 * Motion-rich asymmetrical autumn Hero featuring oversized handwritten cursive
 * choreography, subtle living letter poise, 3D pointer-responsive portrait
 * depth with warm rim lighting, and magnetic Phase 01 interactive controls.
 */
export function HeroSection({ className = "" }: HeroSectionProps) {
  const heroRef = useRef<HTMLElement>(null);
  const portrait3dRef = useRef<HTMLDivElement>(null);
  const portraitInnerRef = useRef<HTMLDivElement>(null);
  const portraitSheenRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();
  const introReady = useIntroReady();
  const hasPlayedEntranceRef = useRef(false);

  useGSAP(
    () => {
      if (!heroRef.current) return;

      const heroEl = heroRef.current;

      if (reducedMotion) {
        gsap.set(
          [
            ".hero-top-rule",
            ".hero-role",
            ".hero-cursive-char",
            ".hero-surname-rule",
            ".hero-surname",
            ".hero-statement-lead",
            ".hero-statement-body",
            ".hero-action-item",
            ".hero-portrait-axis",
            ".hero-portrait-clip",
            ".hero-portrait-inner",
          ],
          {
            clearProps: "all",
            opacity: 1,
          }
        );
        return;
      }

      initGSAP();

      if (!introReady && !hasPlayedEntranceRef.current) {
        gsap.set(".hero-top-rule", { scaleX: 0, transformOrigin: "left center", opacity: 0 });
        gsap.set(".hero-role", { y: 12, opacity: 0 });
        gsap.set(".hero-cursive-char", {
          y: 34,
          x: -10,
          rotationZ: -6,
          scale: 0.88,
          opacity: 0,
        });
        gsap.set(".hero-surname-rule", { scaleX: 0, transformOrigin: "left center", opacity: 0 });
        gsap.set(".hero-surname", { x: -18, opacity: 0 });
        gsap.set([".hero-statement-lead", ".hero-statement-body", ".hero-action-item"], {
          y: 22,
          opacity: 0,
        });
        gsap.set(".hero-portrait-axis", { scaleY: 0, transformOrigin: "top center", opacity: 0 });
        gsap.set(".hero-portrait-clip", {
          clipPath: "inset(100% 0% 0% 0%)",
          opacity: 0.9,
        });
        gsap.set(".hero-portrait-inner", { scale: 1.1 });
        return;
      }

      const ambientTweens: gsap.core.Tween[] = [];

      const startLivingSignaturePoise = () => {
        if (ambientTweens.length > 0) {
          ambientTweens.forEach((tw) => tw.resume());
          return;
        }

        const chars = heroEl.querySelectorAll<HTMLElement>(".hero-cursive-char");
        chars.forEach((el, idx) => {
          const dir = idx % 2 === 0 ? -1 : 1;
          ambientTweens.push(
            gsap.to(el, {
              y: dir * 2.4,
              rotationZ: dir * 0.45,
              duration: 3.2,
              delay: idx * 0.16,
              repeat: -1,
              yoyo: true,
              ease: "sine.inOut",
            })
          );
        });
      };

      const pauseLivingSignaturePoise = () => {
        ambientTweens.forEach((tw) => tw.pause());
      };

      if (!hasPlayedEntranceRef.current) {
        hasPlayedEntranceRef.current = true;

        const tl = gsap.timeline({
          defaults: { ease: EASING.expressive },
          onComplete: startLivingSignaturePoise,
        });

        tl.to(".hero-top-rule", {
          scaleX: 1,
          opacity: 1,
          duration: DURATION.base,
          ease: EASING.smooth,
          clearProps: "transform",
        })
          .to(
            ".hero-role",
            {
              y: 0,
              opacity: 1,
              duration: 0.56,
              ease: EASING.smooth,
              clearProps: "transform",
            },
            0.04
          )
          .to(
            ".hero-cursive-char",
            {
              y: 0,
              x: 0,
              rotationZ: 0,
              scale: 1,
              opacity: 1,
              duration: 0.96,
              stagger: 0.036,
              ease: EASING.expressive,
              clearProps: "transform",
            },
            0.06
          )
          .to(
            ".hero-portrait-clip",
            {
              clipPath: "inset(0% 0% 0% 0%)",
              opacity: 1,
              duration: 1.08,
              ease: EASING.inOut,
              clearProps: "clipPath",
            },
            0.14
          )
          .to(
            ".hero-portrait-inner",
            {
              scale: 1,
              duration: DURATION.luxurious,
              ease: EASING.smooth,
              clearProps: "transform",
            },
            0.14
          )
          .to(
            ".hero-portrait-axis",
            {
              scaleY: 1,
              opacity: 1,
              duration: 0.82,
              ease: EASING.smooth,
              clearProps: "transform",
            },
            0.22
          )
          .to(
            ".hero-surname-rule",
            {
              scaleX: 1,
              opacity: 1,
              duration: 0.65,
              ease: EASING.smooth,
              clearProps: "transform",
            },
            0.24
          )
          .fromTo(
            ".hero-surname",
            {
              x: -18,
              letterSpacing: "0.4em",
              opacity: 0,
            },
            {
              x: 0,
              letterSpacing: "0.28em",
              opacity: 1,
              duration: 0.85,
              ease: EASING.smooth,
              clearProps: "transform,letterSpacing",
            },
            0.26
          )
          .to(
            [".hero-statement-lead", ".hero-statement-body", ".hero-action-item"],
            {
              y: 0,
              opacity: 1,
              duration: 0.72,
              stagger: 0.08,
              ease: EASING.smooth,
              clearProps: "transform",
            },
            0.34
          );
      } else {
        startLivingSignaturePoise();
      }

      // Pause signature float when Hero scrolls out of view or browser tab hides
      const heroVisibilityTrigger = ScrollTrigger.create({
        trigger: heroEl,
        start: "top bottom",
        end: "bottom top",
        onLeave: pauseLivingSignaturePoise,
        onEnterBack: startLivingSignaturePoise,
      });

      const handleVisibility = () => {
        if (document.hidden) pauseLivingSignaturePoise();
        else if (heroVisibilityTrigger.isActive) startLivingSignaturePoise();
      };
      document.addEventListener("visibilitychange", handleVisibility);

      // Desktop 3D portrait parallax + warm directional lighting + signature drift
      let handleHeroPointerMove: ((e: PointerEvent) => void) | null = null;
      let handleHeroPointerLeave: (() => void) | null = null;
      let handlePortraitEnter: (() => void) | null = null;
      let handlePortraitLeave: (() => void) | null = null;

      const stage3d = portrait3dRef.current;
      const innerEl = portraitInnerRef.current;
      const sheenEl = portraitSheenRef.current;
      const typoStage = heroEl.querySelector<HTMLElement>(".hero-typo-horizon");
      const surnameEl = heroEl.querySelector<HTMLElement>(".hero-surname-lockup");

      if (isFinePointerDevice() && stage3d && innerEl) {
        gsap.set(stage3d, { transformPerspective: 1200 });

        const tiltX = gsap.quickTo(stage3d, "rotateX", { duration: 0.85, ease: "power3.out" });
        const tiltY = gsap.quickTo(stage3d, "rotateY", { duration: 0.85, ease: "power3.out" });
        const frameX = gsap.quickTo(stage3d, "x", { duration: 0.9, ease: "power3.out" });
        const frameY = gsap.quickTo(stage3d, "y", { duration: 0.9, ease: "power3.out" });
        const imgX = gsap.quickTo(innerEl, "x", { duration: 1.0, ease: "power3.out" });
        const imgY = gsap.quickTo(innerEl, "y", { duration: 1.0, ease: "power3.out" });
        const imgScale = gsap.quickTo(innerEl, "scale", { duration: 0.65, ease: EASING.smooth });
        const typoX = typoStage
          ? gsap.quickTo(typoStage, "x", { duration: 1.15, ease: "power3.out" })
          : null;
        const lockupX = surnameEl
          ? gsap.quickTo(surnameEl, "x", { duration: 1.0, ease: "power3.out" })
          : null;

        handleHeroPointerMove = (e: PointerEvent) => {
          if (e.pointerType === "touch") return;
          const rect = heroEl.getBoundingClientRect();
          if (rect.width === 0 || rect.height === 0) return;

          const nx = (e.clientX - rect.left) / rect.width - 0.5;
          const ny = (e.clientY - rect.top) / rect.height - 0.5;

          tiltX(-ny * 4.5);
          tiltY(nx * 5.2);
          frameX(nx * -14);
          frameY(ny * -10);
          imgX(nx * 10);
          imgY(ny * 8);

          if (typoX) typoX(nx * 7);
          if (lockupX) lockupX(nx * 12);

          if (sheenEl) {
            const lx = Math.max(0, Math.min(100, (nx + 0.5) * 100));
            const ly = Math.max(0, Math.min(100, (ny + 0.5) * 100));
            sheenEl.style.setProperty("--portrait-lx", `${lx.toFixed(1)}%`);
            sheenEl.style.setProperty("--portrait-ly", `${ly.toFixed(1)}%`);
          }
        };

        handleHeroPointerLeave = () => {
          tiltX(0);
          tiltY(0);
          frameX(0);
          frameY(0);
          imgX(0);
          imgY(0);
          if (typoX) typoX(0);
          if (lockupX) lockupX(0);
        };

        handlePortraitEnter = () => {
          imgScale(1.045);
          if (sheenEl) sheenEl.style.opacity = "1";
        };

        handlePortraitLeave = () => {
          imgScale(1);
          if (sheenEl) sheenEl.style.opacity = "0";
        };

        heroEl.addEventListener("pointermove", handleHeroPointerMove, { passive: true });
        heroEl.addEventListener("pointerleave", handleHeroPointerLeave, { passive: true });
        stage3d.addEventListener("pointerenter", handlePortraitEnter, { passive: true });
        stage3d.addEventListener("pointerleave", handlePortraitLeave, { passive: true });
      }

      // Scroll-driven depth separation across asymmetrical layers
      const scrollTweens: gsap.core.Tween[] = [
        gsap.to(".hero-typo-horizon", {
          scrollTrigger: {
            trigger: heroEl,
            start: "top top",
            end: "bottom top",
            scrub: SCROLL_TRIGGER.scrub,
            invalidateOnRefresh: true,
          },
          y: 36,
          opacity: 0.35,
          ease: "none",
        }),
        gsap.to(".hero-editorial-copy", {
          scrollTrigger: {
            trigger: heroEl,
            start: "top top",
            end: "bottom top",
            scrub: SCROLL_TRIGGER.scrub,
            invalidateOnRefresh: true,
          },
          y: 46,
          opacity: 0.3,
          ease: "none",
        }),
        gsap.to(".hero-portrait-stage", {
          scrollTrigger: {
            trigger: heroEl,
            start: "top top",
            end: "bottom top",
            scrub: SCROLL_TRIGGER.scrub,
            invalidateOnRefresh: true,
          },
          y: -34,
          ease: "none",
        }),
        gsap.to(".hero-portrait-inner", {
          scrollTrigger: {
            trigger: heroEl,
            start: "top top",
            end: "bottom top",
            scrub: SCROLL_TRIGGER.scrub,
            invalidateOnRefresh: true,
          },
          y: 22,
          ease: "none",
        }),
      ];

      return () => {
        ambientTweens.forEach((tw) => tw.kill());
        heroVisibilityTrigger.kill();
        scrollTweens.forEach((tw) => {
          tw.scrollTrigger?.kill();
          tw.kill();
        });
        ScrollTrigger.refresh();
        document.removeEventListener("visibilitychange", handleVisibility);
        if (handleHeroPointerMove) heroEl.removeEventListener("pointermove", handleHeroPointerMove);
        if (handleHeroPointerLeave) heroEl.removeEventListener("pointerleave", handleHeroPointerLeave);
        if (stage3d && handlePortraitEnter)
          stage3d.removeEventListener("pointerenter", handlePortraitEnter);
        if (stage3d && handlePortraitLeave)
          stage3d.removeEventListener("pointerleave", handlePortraitLeave);
      };
    },
    { scope: heroRef, dependencies: [reducedMotion, introReady] }
  );

  return (
    <section
      ref={heroRef}
      id="hero"
      aria-label="Introduction and editorial portrait"
      className={`relative min-h-[calc(100vh-4rem)] flex flex-col justify-center pt-6 sm:pt-10 lg:pt-12 pb-12 sm:pb-16 lg:pb-20 overflow-hidden ${className}`}
    >
      {/* Warm Autumn Sunlight Horizon Wash (Strict Autumn Tokens) */}
      <div
        className="pointer-events-none absolute inset-0 -z-10"
        style={{
          background:
            "linear-gradient(118deg, transparent 22%, var(--primary-subtle) 70%, var(--accent-subtle) 100%)",
          maskImage:
            "linear-gradient(to bottom, rgba(0,0,0,0.88) 0%, rgba(0,0,0,0.42) 68%, transparent 100%)",
          WebkitMaskImage:
            "linear-gradient(to bottom, rgba(0,0,0,0.88) 0%, rgba(0,0,0,0.42) 68%, transparent 100%)",
        }}
        aria-hidden="true"
      />

      {/* Restrained Natural Paper Texture */}
      <div
        className="pointer-events-none absolute inset-0 -z-10 opacity-[0.025]"
        style={{
          backgroundImage:
            "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.82' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")",
        }}
        aria-hidden="true"
      />

      <Container className="relative z-10">
        {/* Top Architectural Role Rail */}
        <div className="mb-6 sm:mb-8 lg:mb-10">
          <div className="hero-top-rule h-px w-full bg-[var(--border)] mb-3.5 sm:mb-4" />
          <p className="hero-role text-[11px] sm:text-xs font-medium tracking-[0.22em] uppercase text-[var(--muted-foreground)]">
            Software Engineer &amp; Full-Stack Developer
          </p>
        </div>

        {/* =================================================================
         * OVERLAPPING ASYMMETRICAL STAGE
         * Desktop merges top-left cursive horizon, lower-left manifesto &
         * liquid autumn CTAs, and an elevated 3D portrait monolith on the right.
         * =============================================================== */}
        <div className="grid grid-cols-1 lg:grid-cols-12 lg:grid-rows-[auto_auto] gap-y-8 lg:gap-y-6 lg:gap-x-6 items-start">
          {/* 1. SIGNATURE CURSIVE HORIZON (Overlaps Left Quiet Studio Edge) */}
          <header className="hero-typo-horizon lg:col-start-1 lg:col-end-9 lg:row-start-1 relative z-30 will-change-transform">
            <h1 aria-label="Satyansh Acharya" className="select-none">
              <span className="flex flex-nowrap items-baseline py-1 sm:py-2 pr-3">
                {CURSIVE_FIRST_NAME.map((char, idx) => (
                  <span
                    key={`hero-display-${idx}`}
                    className="hero-cursive-char inline-block font-cursive font-bold text-[clamp(3.75rem,11.4vw,9.4rem)] leading-[0.94] tracking-normal text-[var(--foreground)] drop-shadow-[0_2px_18px_rgba(var(--cursor-rgb),0.08)] will-change-transform"
                  >
                    {char}
                  </span>
                ))}
              </span>

              <span className="hero-surname-lockup mt-1 sm:mt-2 flex items-center gap-3.5 sm:gap-5 lg:pl-[12%] xl:pl-[16%] will-change-transform">
                <span
                  className="hero-surname-rule h-px w-10 sm:w-20 lg:w-28 bg-[var(--primary)] shrink-0"
                  aria-hidden="true"
                />
                <span className="hero-surname font-serif font-medium uppercase text-[clamp(1.15rem,2.65vw,2.35rem)] leading-none tracking-[0.28em] text-[var(--primary)]">
                  ACHARYA
                </span>
              </span>
            </h1>
          </header>

          {/* 2. INTERACTIVE 3D PORTRAIT MONOLITH (Anchors Right Stage Across Both Rows) */}
          <div className="lg:col-start-7 lg:col-end-13 lg:row-start-1 lg:row-end-3 z-20 lg:pt-6 xl:pt-4">
            <div className="hero-portrait-stage relative w-full max-w-[310px] sm:max-w-[370px] lg:max-w-[440px] mx-auto lg:ml-auto lg:mr-0 will-change-transform">
              {/* Architectural Vertical Axis Line */}
              <div
                className="hero-portrait-axis hidden sm:block absolute -left-5 top-10 bottom-6 w-px bg-[var(--border)] pointer-events-none"
                aria-hidden="true"
              />

              {/* Subtle Golden Accent Corner Tick */}
              <div
                className="hero-portrait-axis hidden sm:block absolute -left-[22px] top-10 w-[5px] h-8 bg-[var(--accent)]/60 pointer-events-none"
                aria-hidden="true"
              />

              {/* 3D Interactive Tilt Frame */}
              <div
                ref={portrait3dRef}
                data-cursor="image"
                data-cursor-label="VIEW"
                className="hero-portrait-frame group relative will-change-transform"
              >
                <div className="hero-portrait-clip relative aspect-[4/5] lg:aspect-[10/13] w-full overflow-hidden rounded-none bg-[var(--surface)] will-change-[clip-path,opacity]">
                  <div
                    ref={portraitInnerRef}
                    className="hero-portrait-inner relative w-full h-full will-change-transform"
                  >
                    <Image
                      src={satyanshPortrait}
                      alt="Satyansh Acharya"
                      priority
                      placeholder="blur"
                      sizes="(max-width: 640px) 310px, (max-width: 1024px) 370px, 440px"
                      className="w-full h-full object-cover object-[50%_18%] scale-[1.03]"
                    />
                  </div>

                  {/* Pointer-Responsive Warm Autumn Perimeter Sheen (No Facial Overlay Distortion) */}
                  <div
                    ref={portraitSheenRef}
                    className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 ease-out"
                    style={{
                      background:
                        "radial-gradient(380px circle at var(--portrait-lx, 50%) var(--portrait-ly, 50%), rgba(var(--cursor-rgb), 0.14), transparent 68%)",
                      maskImage:
                        "radial-gradient(ellipse 68% 68% at 50% 42%, transparent 52%, black 100%)",
                      WebkitMaskImage:
                        "radial-gradient(ellipse 68% 68% at 50% 42%, transparent 52%, black 100%)",
                    }}
                    aria-hidden="true"
                  />

                  {/* Soft Perimeter Blend Into Autumn Background Canvas */}
                  <div
                    className="pointer-events-none absolute inset-x-0 bottom-0 h-[28%] bg-gradient-to-t from-[var(--background)] via-[var(--background)]/45 to-transparent"
                    aria-hidden="true"
                  />
                  <div
                    className="pointer-events-none absolute inset-x-0 top-0 h-10 bg-gradient-to-b from-[var(--background)]/32 to-transparent"
                    aria-hidden="true"
                  />
                  <div
                    className="pointer-events-none absolute inset-y-0 left-0 w-8 bg-gradient-to-r from-[var(--background)]/50 to-transparent"
                    aria-hidden="true"
                  />
                  <div
                    className="pointer-events-none absolute inset-y-0 right-0 w-7 bg-gradient-to-l from-[var(--background)]/35 to-transparent"
                    aria-hidden="true"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* 3. MANIFESTO & PHASE 01 INTERACTIVE AUTUMN CTAS (Lower-Left Asymmetric Anchor) */}
          <div className="hero-editorial-copy lg:col-start-1 lg:col-end-7 lg:row-start-2 lg:self-end lg:pb-8 flex flex-col gap-6 sm:gap-7 z-30 will-change-transform">
            <div className="space-y-3">
              <p className="hero-statement-lead font-serif italic text-[1.45rem] sm:text-[1.8rem] lg:text-[2rem] leading-[1.2] text-[var(--foreground)]">
                I build things for the digital world &mdash;
              </p>
              <p className="hero-statement-body text-[0.98rem] sm:text-[1.0625rem] leading-[1.68] text-[var(--muted-foreground)] max-w-[26.5rem]">
                engineering thoughtful, functional, and engaging interactive
                experiences from first principles.
              </p>
            </div>

            {/* Upgraded Autumn Interactive Controls */}
            <div className="flex flex-wrap items-center gap-7 sm:gap-9 pt-1">
              {/* Primary CTA: Organic Harvest-Amber Veil Sweep & Dual Arrow */}
              <div className="hero-action-item">
                <Magnetic
                  strength={0.22}
                  maxOffset={12}
                  hoverScale={1.022}
                  pressScale={0.962}
                  cursorVariant="button"
                  cursorLabel="PROJECTS"
                >
                  <Link
                    href="#projects"
                    className="group relative overflow-hidden inline-flex items-center justify-center gap-3 h-12 px-7 rounded-none bg-[var(--primary)] text-[var(--primary-foreground)] text-xs sm:text-sm font-semibold tracking-[0.11em] uppercase transition-colors duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--background)]"
                  >
                    {/* Flowing Organic Ember/Amber Hover Sweep */}
                    <span
                      className="pointer-events-none absolute inset-0 bg-[var(--primary-hover)] translate-y-full group-hover:translate-y-0 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
                      aria-hidden="true"
                    />
                    <span className="relative z-10">View Projects</span>
                    <span className="relative z-10 w-4 h-4 overflow-hidden inline-flex items-center justify-center">
                      <ArrowRight className="w-4 h-4 transition-transform duration-300 ease-out group-hover:translate-x-5" />
                      <ArrowRight className="w-4 h-4 absolute -translate-x-5 transition-transform duration-300 ease-out group-hover:translate-x-0" />
                    </span>
                  </Link>
                </Magnetic>
              </div>

              {/* Secondary CTA: Animated Ember Baseline Draw & Directional Arrow */}
              <div className="hero-action-item">
                <Magnetic
                  strength={0.2}
                  maxOffset={10}
                  hoverScale={1.02}
                  pressScale={0.97}
                  cursorVariant="link"
                  cursorLabel="CONNECT"
                >
                  <Link
                    href="#contact"
                    className="group relative inline-flex items-center gap-2.5 py-2.5 text-xs sm:text-sm font-semibold tracking-[0.11em] uppercase text-[var(--foreground)] hover:text-[var(--primary)] transition-colors duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:ring-offset-4 focus-visible:ring-offset-[var(--background)]"
                  >
                    <span>Let&apos;s Connect</span>
                    <ArrowUpRight className="w-4 h-4 text-[var(--primary)] transition-transform duration-300 ease-out group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    <span
                      className="pointer-events-none absolute bottom-1 left-0 right-0 h-px bg-[var(--border-hover)]"
                      aria-hidden="true"
                    />
                    <span
                      className="pointer-events-none absolute bottom-1 left-0 right-0 h-[1.5px] bg-[var(--primary)] origin-left scale-x-0 group-hover:scale-x-100 transition-transform duration-400 ease-[cubic-bezier(0.22,1,0.36,1)]"
                      aria-hidden="true"
                    />
                  </Link>
                </Magnetic>
              </div>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
