"use client";

import React, { useEffect, useRef } from "react";
import { useTheme } from "@/components/ui/theme-provider";
import { useReducedMotion } from "@/lib/motion";

interface ContactSignalProps {
  className?: string;
}

interface WavePulse {
  radius: number;
  maxRadius: number;
  speed: number; // px / sec
}

export function ContactSignal({ className = "" }: ContactSignalProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { resolvedTheme } = useTheme();
  const reducedMotion = useReducedMotion();

  const isDark = resolvedTheme === "dark";

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationFrameId: number | null = null;
    let isRunning = false;
    let isVisible = false;
    let isTabActive = !document.hidden;
    let width = 0;
    let height = 0;
    let time = 0;
    let lastTime = performance.now();

    const mouse = { x: 0, y: 0, targetX: 0, targetY: 0 };

    const colors = isDark
      ? {
          primary: "#E8742A",
          secondary: "#F2B544",
          waveRgb: "232, 116, 42",
          secondaryRgb: "242, 181, 68",
          waveSubtle: "rgba(61, 44, 34, 0.9)",
          text: "#A89080",
          core: "#F5E6D3",
        }
      : {
          primary: "#C2410C",
          secondary: "#B45309",
          waveRgb: "194, 65, 12",
          secondaryRgb: "180, 83, 9",
          waveSubtle: "rgba(214, 185, 153, 0.9)",
          text: "#7A6150",
          core: "#3B2314",
        };

    const maxR = 140;
    const pulses: WavePulse[] = [
      { radius: 10, maxRadius: maxR, speed: 42 },
      { radius: 45, maxRadius: maxR, speed: 42 },
      { radius: 80, maxRadius: maxR, speed: 42 },
      { radius: 115, maxRadius: maxR, speed: 42 },
    ];

    const drawFrame = (dt: number) => {
      if (width <= 0 || height <= 0) return;

      ctx.clearRect(0, 0, width, height);
      const smooth = reducedMotion ? 1 : 1 - Math.exp(-4.5 * dt);
      mouse.x += (mouse.targetX - mouse.x) * smooth;
      mouse.y += (mouse.targetY - mouse.y) * smooth;

      if (!reducedMotion) {
        time += dt * 1.1;
      }

      const centerX = width * 0.5 + mouse.x * 20;
      const centerY = height * 0.5 + mouse.y * 20;

      // 1. Expanding Carrier Waves
      for (let idx = 0; idx < pulses.length; idx++) {
        const p = pulses[idx];
        if (!reducedMotion) {
          p.radius += p.speed * dt;
          if (p.radius > p.maxRadius) {
            p.radius = 8;
          }
        }
        const alpha = Math.max(0, 1 - p.radius / p.maxRadius);

        ctx.beginPath();
        ctx.arc(centerX, centerY, p.radius, 0, Math.PI * 2);
        ctx.strokeStyle =
          idx % 2 === 0
            ? `rgba(${colors.waveRgb}, ${(alpha * 0.52).toFixed(2)})`
            : `rgba(${colors.secondaryRgb}, ${(alpha * 0.48).toFixed(2)})`;
        ctx.lineWidth = 1;
        ctx.stroke();
      }

      // 2. Crosshair Coordinate Reticle
      ctx.strokeStyle = colors.waveSubtle;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(centerX - 18, centerY);
      ctx.lineTo(centerX + 18, centerY);
      ctx.moveTo(centerX, centerY - 18);
      ctx.lineTo(centerX, centerY + 18);
      ctx.stroke();

      // 3. Central Core Beacon
      ctx.beginPath();
      ctx.arc(centerX, centerY, 4, 0, Math.PI * 2);
      ctx.fillStyle = colors.primary;
      ctx.fill();

      ctx.beginPath();
      ctx.arc(centerX, centerY, 1.5, 0, Math.PI * 2);
      ctx.fillStyle = colors.core;
      ctx.fill();

      // 4. Orbital Communication Satellite Node
      const orbitR = 90;
      const satAngle = reducedMotion ? 0.8 : time * 0.8;
      const satX = centerX + Math.cos(satAngle) * orbitR;
      const satY = centerY + Math.sin(satAngle) * (orbitR * 0.45);

      ctx.beginPath();
      ctx.moveTo(centerX, centerY);
      ctx.lineTo(satX, satY);
      ctx.strokeStyle = colors.secondary;
      ctx.lineWidth = 1;
      ctx.setLineDash([2, 4]);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.beginPath();
      ctx.arc(satX, satY, 3, 0, Math.PI * 2);
      ctx.fillStyle = colors.secondary;
      ctx.fill();

      // 5. Technical Telemetry Text
      ctx.font = "9px monospace";
      ctx.fillStyle = colors.text;
      ctx.textAlign = "left";
      ctx.fillText("SIGNAL // 433.92 MHZ", 14, 16);
      ctx.fillText("BEACON // ACTIVE_CARRIER", 14, 28);

      ctx.textAlign = "right";
      ctx.fillText("STATUS // OPEN_CHANNEL", width - 14, 16);
      ctx.fillText("LATENCY // DIRECT_LINK", width - 14, 28);
    };

    const handleResize = () => {
      const rect = container.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (reducedMotion) {
        drawFrame(0);
      }
    };

    const handleMouseMove = (e: MouseEvent) => {
      const rect = container.getBoundingClientRect();
      mouse.targetX = (e.clientX - rect.left) / rect.width - 0.5;
      mouse.targetY = (e.clientY - rect.top) / rect.height - 0.5;
      if (reducedMotion) {
        drawFrame(0);
      }
    };

    const handleMouseLeave = () => {
      mouse.targetX = 0;
      mouse.targetY = 0;
      if (reducedMotion) {
        drawFrame(0);
      }
    };

    const stopLoop = () => {
      isRunning = false;
      if (animationFrameId !== null) {
        cancelAnimationFrame(animationFrameId);
        animationFrameId = null;
      }
    };

    const render = (now: number) => {
      if (!isVisible || !isTabActive || !isRunning || reducedMotion) return;
      const dt = Math.min(Math.max((now - lastTime) / 1000, 0.001), 0.05);
      lastTime = now;
      drawFrame(dt);
      if (isVisible && isTabActive && isRunning) {
        animationFrameId = requestAnimationFrame(render);
      }
    };

    const startLoop = () => {
      if (reducedMotion) {
        drawFrame(0);
        return;
      }
      if (isRunning || !isVisible || !isTabActive) return;
      isRunning = true;
      lastTime = performance.now();
      animationFrameId = requestAnimationFrame(render);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          isVisible = e.isIntersecting;
          if (isVisible && isTabActive) {
            startLoop();
          } else {
            stopLoop();
          }
        });
      },
      { threshold: 0.1 }
    );

    const handleVisibility = () => {
      isTabActive = !document.hidden;
      if (isTabActive && isVisible) {
        startLoop();
      } else {
        stopLoop();
      }
    };

    handleResize();
    observer.observe(container);
    window.addEventListener("resize", handleResize);
    document.addEventListener("visibilitychange", handleVisibility);
    container.addEventListener("mousemove", handleMouseMove);
    container.addEventListener("mouseleave", handleMouseLeave);

    return () => {
      stopLoop();
      window.removeEventListener("resize", handleResize);
      document.removeEventListener("visibilitychange", handleVisibility);
      container.removeEventListener("mousemove", handleMouseMove);
      container.removeEventListener("mouseleave", handleMouseLeave);
      observer.disconnect();
    };
  }, [isDark, reducedMotion]);

  return (
    <div
      ref={containerRef}
      className={`relative w-full aspect-[2/1] min-h-[180px] max-w-lg mx-auto bg-[var(--surface-subtle)] border border-[var(--border)] overflow-hidden select-none ${className}`}
      aria-hidden="true"
    >
      <span className="absolute top-2 left-2 text-[10px] font-mono text-[var(--muted-foreground)] opacity-70">
        +
      </span>
      <span className="absolute top-2 right-2 text-[10px] font-mono text-[var(--muted-foreground)] opacity-70">
        +
      </span>
      <span className="absolute bottom-2 left-2 text-[10px] font-mono text-[var(--muted-foreground)] opacity-70">
        +
      </span>
      <span className="absolute bottom-2 right-2 text-[10px] font-mono text-[var(--muted-foreground)] opacity-70">
        +
      </span>

      <canvas ref={canvasRef} className="w-full h-full block" />
    </div>
  );
}
