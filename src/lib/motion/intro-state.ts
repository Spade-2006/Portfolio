import { useSyncExternalStore } from "react";
import type { AutumnLeaf } from "@/lib/autumn-leaves";

type IntroPhase = "pending" | "exiting" | "done";

export interface IntroLeafHandoff {
  leaves: AutumnLeaf[];
  windImpulse: number;
}

let currentPhase: IntroPhase = "pending";
let pendingLeafHandoff: IntroLeafHandoff | null = null;
const listeners = new Set<() => void>();

function notify() {
  listeners.forEach((listener) => listener());
}

/**
 * Resolves initial intro readiness synchronously on client when the intro
 * was already dismissed earlier in this session (and not a hard reload).
 */
export function initIntroPhaseFromSession(): IntroPhase {
  if (typeof window === "undefined") return "pending";
  try {
    const navEntry = performance.getEntriesByType?.("navigation")?.[0] as
      | PerformanceNavigationTiming
      | undefined;
    const isReload = navEntry?.type === "reload";
    const isForced = window.location.search.includes("intro=");
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReduced) {
      currentPhase = "done";
      return currentPhase;
    }

    if (!isReload && !isForced && sessionStorage.getItem("portfolio_intro_seen") === "true") {
      currentPhase = "done";
      return currentPhase;
    }
  } catch {
    // Ignore storage restrictions
  }
  currentPhase = "pending";
  return currentPhase;
}

export function markIntroPending() {
  if (currentPhase !== "pending") {
    currentPhase = "pending";
    notify();
  }
}

export function markIntroExiting() {
  if (currentPhase === "pending") {
    currentPhase = "exiting";
    notify();
  }
}

export function markIntroDone() {
  if (currentPhase !== "done") {
    currentPhase = "done";
    notify();
  }
}

export function setIntroLeafHandoff(
  leaves: AutumnLeaf[],
  windImpulse: number
): void {
  pendingLeafHandoff = {
    leaves: leaves.map((leaf) => ({ ...leaf })),
    windImpulse,
  };
}

export function consumeIntroLeafHandoff(): IntroLeafHandoff | null {
  const handoff = pendingLeafHandoff;
  pendingLeafHandoff = null;
  return handoff;
}

function subscribe(callback: () => void) {
  listeners.add(callback);
  return () => {
    listeners.delete(callback);
  };
}

function getSnapshot(): boolean {
  return currentPhase === "exiting" || currentPhase === "done";
}

function getServerSnapshot(): boolean {
  return false;
}

/**
 * Returns true once the cinematic intro begins lifting (or was already skipped/seen),
 * allowing Hero entrance choreography to synchronize with the curtain reveal.
 */
export function useIntroReady(): boolean {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
