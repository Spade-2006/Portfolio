"use client";

import React, { useEffect, useRef } from "react";
import { useTheme } from "@/components/ui/theme-provider";
import { useReducedMotion } from "@/lib/motion";

interface AboutVisualProps {
  className?: string;
}

export function AboutVisual({ className = "" }: AboutVisualProps) {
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
    let isVisible = false;
    let isTabActive = !document.hidden;
    let isRunning = false;
    let width = 0;
    let height = 0;

    const mouse = { x: 0, y: 0, targetX: 0, targetY: 0 };
    let rotationAngle = 0;
    let lastTime = performance.now();

    const colors = isDark
      ? {
          primary: "#F2B544",
          secondary: "#E8742A",
          border: "rgba(61, 44, 34, 0.9)",
          subtle: "rgba(232, 116, 42, 0.22)",
          text: "#A89080",
          highlight: "#F5E6D3",
        }
      : {
          primary: "#B45309",
          secondary: "#C2410C",
          border: "rgba(214, 185, 153, 0.95)",
          subtle: "rgba(194, 65, 12, 0.16)",
          text: "#7A6150",
          highlight: "#3B2314",
        };

    const drawFrame = (dt: number) => {
      if (width <= 0 || height <= 0) return;

      ctx.clearRect(0, 0, width, height);

      const smooth = reducedMotion ? 1 : 1 - Math.exp(-5.5 * dt);
      mouse.x += (mouse.targetX - mouse.x) * smooth;
      mouse.y += (mouse.targetY - mouse.y) * smooth;

      if (!reducedMotion) {
        rotationAngle += 0.18 * dt;
      }

      const centerX = width / 2;
      const centerY = height / 2;
      const maxRadius = Math.min(width, height) * 0.42;

      ctx.save();
      ctx.translate(centerX + mouse.x * 12, centerY + mouse.y * 12);

      // Concentric rings
      ctx.lineWidth = 1;
      ctx.strokeStyle = colors.border;

      ctx.beginPath();
      ctx.arc(0, 0, maxRadius, 0, Math.PI * 2);
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(0, 0, maxRadius * 0.76, 0, Math.PI * 2);
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(0, 0, maxRadius * 0.48, 0, Math.PI * 2);
      ctx.stroke();

      // Compass vernier tick marks
      const tickCount = 48;
      for (let i = 0; i < tickCount; i++) {
        const angle = (i * Math.PI * 2) / tickCount + (reducedMotion ? 0 : rotationAngle * 0.5);
        const isMajor = i % 6 === 0;
        const isCardinal = i % 12 === 0;

        const innerR = isCardinal
          ? maxRadius - 10
          : isMajor
          ? maxRadius - 7
          : maxRadius - 4;

        const cos = Math.cos(angle);
        const sin = Math.sin(angle);

        ctx.strokeStyle = isCardinal
          ? colors.secondary
          : isMajor
          ? colors.primary
          : colors.border;
        ctx.lineWidth = isCardinal ? 1.5 : 1;

        ctx.beginPath();
        ctx.moveTo(cos * innerR, sin * innerR);
        ctx.lineTo(cos * maxRadius, sin * maxRadius);
        ctx.stroke();
      }

      // Rotating logarithmic spiral
      ctx.save();
      if (!reducedMotion) {
        ctx.rotate(-rotationAngle * 1.2);
      }
      ctx.strokeStyle = colors.primary;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      const spiralTurns = 2.4;
      const spiralSteps = 80;
      for (let s = 0; s < spiralSteps; s++) {
        const t = (s / spiralSteps) * (spiralTurns * Math.PI * 2);
        const r = maxRadius * 0.72 * Math.pow(Math.E, 0.12 * (t - spiralTurns * Math.PI * 2));
        const px = Math.cos(t) * r;
        const py = Math.sin(t) * r;
        if (s === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
      ctx.restore();

      // Orbital nodes
      const nodesCount = 5;
      for (let j = 0; j < nodesCount; j++) {
        const nodeAngle =
          (j * Math.PI * 2) / nodesCount +
          (reducedMotion ? 0 : rotationAngle * (j % 2 === 0 ? 1 : -0.7));
        const nodeRadius = maxRadius * (0.48 + (j % 3) * 0.14);
        const nx = Math.cos(nodeAngle) * nodeRadius;
        const ny = Math.sin(nodeAngle) * nodeRadius;

        ctx.strokeStyle = colors.subtle;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(nx, ny);
        ctx.stroke();

        ctx.fillStyle = j === 0 ? colors.secondary : colors.primary;
        ctx.beginPath();
        ctx.arc(nx, ny, j === 0 ? 3.5 : 2.5, 0, Math.PI * 2);
        ctx.fill();
      }

      // Central crosshair
      ctx.strokeStyle = colors.secondary;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(-16, 0);
      ctx.lineTo(16, 0);
      ctx.moveTo(0, -16);
      ctx.lineTo(0, 16);
      ctx.stroke();

      ctx.fillStyle = colors.highlight;
      ctx.beginPath();
      ctx.arc(0, 0, 2, 0, Math.PI * 2);
      ctx.fill();

      // Interactive reticle
      const targetReticleX = mouse.x * (maxRadius * 0.6);
      const targetReticleY = mouse.y * (maxRadius * 0.6);

      ctx.strokeStyle = colors.secondary;
      ctx.lineWidth = 1;
      ctx.setLineDash([2, 4]);
      ctx.beginPath();
      ctx.arc(targetReticleX, targetReticleY, 14, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.beginPath();
      ctx.arc(targetReticleX, targetReticleY, 2, 0, Math.PI * 2);
      ctx.fillStyle = colors.secondary;
      ctx.fill();

      ctx.restore();

      // Telemetry readouts
      ctx.font = "10px monospace";
      ctx.fillStyle = colors.text;
      ctx.textAlign = "left";
      ctx.fillText("MATRIX // 01", 16, 24);
      ctx.fillText("SYS // CS_FOUNDATION", 16, 38);

      ctx.textAlign = "right";
      const radDeg = Math.round(((rotationAngle % (Math.PI * 2)) / (Math.PI * 2)) * 360);
      ctx.fillText(`THETA // ${radDeg.toString().padStart(3, "0")}°`, width - 16, 24);
      ctx.fillText("RATIO // φ 1.618", width - 16, 38);

      ctx.textAlign = "left";
      ctx.fillText("LAT // 31.25°N  LON // 75.70°E", 16, height - 16);

      ctx.textAlign = "right";
      ctx.fillText("STATUS // OPTIMAL", width - 16, height - 16);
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
      const relX = (e.clientX - rect.left) / rect.width;
      const relY = (e.clientY - rect.top) / rect.height;
      mouse.targetX = (relX - 0.5) * 2;
      mouse.targetY = (relY - 0.5) * 2;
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
        entries.forEach((entry) => {
          isVisible = entry.isIntersecting;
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
      className={`relative w-full aspect-square max-w-[420px] mx-auto rounded-none border border-[var(--border)] bg-[var(--surface)]/80 shadow-[var(--shadow-card)] backdrop-blur-xs select-none overflow-hidden ${className}`}
      aria-hidden="true"
    >
      <span className="absolute top-2 left-2 text-[10px] font-mono text-[var(--muted-foreground)] opacity-70 select-none">
        +
      </span>
      <span className="absolute top-2 right-2 text-[10px] font-mono text-[var(--muted-foreground)] opacity-70 select-none">
        +
      </span>
      <span className="absolute bottom-2 left-2 text-[10px] font-mono text-[var(--muted-foreground)] opacity-70 select-none">
        +
      </span>
      <span className="absolute bottom-2 right-2 text-[10px] font-mono text-[var(--muted-foreground)] opacity-70 select-none">
        +
      </span>

      <canvas ref={canvasRef} className="w-full h-full block" />
    </div>
  );
}
