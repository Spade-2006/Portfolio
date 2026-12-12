"use client";

import React, { useEffect, useRef, useSyncExternalStore } from "react";
import * as THREE from "three";
import { useReducedMotion } from "@/lib/motion/reduced-motion";

export interface ThreeCanvasProps {
  className?: string;
  paused?: boolean;
  onInit?: (context: ThreeContext) => void;
  onRender?: (context: ThreeContext, delta: number) => void;
  onDispose?: (context: ThreeContext) => void;
  fallback?: React.ReactNode;
}

export interface ThreeContext {
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  renderer: THREE.WebGLRenderer;
  container: HTMLDivElement;
  width: number;
  height: number;
}

function checkWebGLSupport(): boolean {
  if (typeof window === "undefined") return false;
  try {
    const canvas = document.createElement("canvas");
    return !!(
      window.WebGLRenderingContext &&
      (canvas.getContext("webgl") || canvas.getContext("experimental-webgl"))
    );
  } catch {
    return false;
  }
}

function subscribeWebGLSupport() {
  return () => {};
}

function getWebGLSnapshot(): boolean {
  return checkWebGLSupport();
}

function getServerWebGLSnapshot(): boolean {
  return true;
}

/**
 * Reusable Three.js Canvas Container
 * - Responsive resizing
 * - DPR clamped to max 1.5 - 2 to save GPU/battery
 * - Automatically pauses when out of view or tab hidden
 * - Complete WebGL memory disposal on unmount
 * - WebGL availability check with graceful fallback
 */
export function ThreeCanvas({
  className = "",
  paused = false,
  onInit,
  onRender,
  onDispose,
  fallback,
}: ThreeCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const pausedRef = useRef(paused);
  const loopControlRef = useRef<{ sync: () => void } | null>(null);
  const hasWebGL = useSyncExternalStore(
    subscribeWebGLSupport,
    getWebGLSnapshot,
    getServerWebGLSnapshot
  );
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    pausedRef.current = paused;
    loopControlRef.current?.sync();
  }, [paused]);

  useEffect(() => {
    if (!hasWebGL) return;

    const container = containerRef.current;
    if (!container) return;

    let isVisible = true;
    let isTabActive = !document.hidden;
    let animationFrameId: number | null = null;
    let isRunning = false;

    const width = container.clientWidth || 300;
    const height = container.clientHeight || 300;

    // 1. Scene setup
    const scene = new THREE.Scene();

    // 2. Camera setup
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    camera.position.z = 5;

    // 3. Renderer setup
    const renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: true,
      powerPreference: "high-performance",
    });

    // Clamp device pixel ratio gracefully for desktop & mobile frame stability
    const maxDpr = width < 768 ? 1.35 : 1.65;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, maxDpr));
    renderer.setSize(width, height);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.appendChild(renderer.domElement);

    const context: ThreeContext = {
      scene,
      camera,
      renderer,
      container,
      width,
      height,
    };

    // User init callback
    if (onInit) {
      onInit(context);
    }

    // Resize observer
    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const newWidth = Math.round(entry.contentRect.width);
        const newHeight = Math.round(entry.contentRect.height);
        if (
          newWidth > 0 &&
          newHeight > 0 &&
          (newWidth !== context.width || newHeight !== context.height)
        ) {
          context.width = newWidth;
          context.height = newHeight;
          camera.aspect = newWidth / newHeight;
          camera.updateProjectionMatrix();
          renderer.setSize(newWidth, newHeight);
        }
      }
    });

    resizeObserver.observe(container);

    const stopLoop = () => {
      isRunning = false;
      if (animationFrameId !== null) {
        cancelAnimationFrame(animationFrameId);
        animationFrameId = null;
      }
    };

    const startLoop = () => {
      if (isRunning || !isVisible || !isTabActive || reducedMotion || pausedRef.current) return;
      isRunning = true;
      clock.getDelta();
      animationFrameId = requestAnimationFrame(loop);
    };

    const syncLoop = () => {
      if (isVisible && isTabActive && !reducedMotion && !pausedRef.current) {
        startLoop();
      } else {
        stopLoop();
      }
    };

    loopControlRef.current = { sync: syncLoop };

    // Intersection observer to pause rendering when scrolled out of viewport
    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          isVisible = entry.isIntersecting;
          syncLoop();
        }
      },
      { threshold: 0.05 }
    );

    intersectionObserver.observe(container);

    // Visibility change handler (tab switching)
    const handleVisibilityChange = () => {
      isTabActive = !document.hidden;
      syncLoop();
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);

    // Render loop
    const clock = new THREE.Clock();

    const loop = () => {
      if (!isVisible || !isTabActive || reducedMotion || pausedRef.current || !isRunning) {
        return;
      }

      const delta = Math.min(clock.getDelta(), 0.05);

      if (onRender) {
        onRender(context, delta);
      }

      renderer.render(scene, camera);

      if (isVisible && isTabActive && !reducedMotion && !pausedRef.current && isRunning) {
        animationFrameId = requestAnimationFrame(loop);
      }
    };

    // Initial render for reduced motion or static first paint
    renderer.render(scene, camera);
    syncLoop();

    // Clean up
    return () => {
      loopControlRef.current = null;
      stopLoop();
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      resizeObserver.disconnect();
      intersectionObserver.disconnect();

      if (onDispose) {
        onDispose(context);
      }

      // Traverse and dispose all geometries and materials (Mesh, Points, Line)
      scene.traverse((object) => {
        if (
          object instanceof THREE.Mesh ||
          object instanceof THREE.Points ||
          object instanceof THREE.Line
        ) {
          if (object.geometry) {
            object.geometry.dispose();
          }
          if (object.material) {
            if (Array.isArray(object.material)) {
              object.material.forEach((mat) => mat.dispose());
            } else {
              object.material.dispose();
            }
          }
        }
      });

      renderer.dispose();
      if (renderer.domElement && container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [hasWebGL, onInit, onRender, onDispose, reducedMotion]);

  if (!hasWebGL) {
    return (
      <div className={`flex items-center justify-center ${className}`}>
        {fallback || (
          <div className="text-xs font-mono text-[var(--muted-foreground)]">
            [3D Experience — WebGL Unavailable]
          </div>
        )}
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className={`relative w-full h-full overflow-hidden select-none pointer-events-auto ${className}`}
      aria-hidden="true"
    />
  );
}
