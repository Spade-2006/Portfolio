"use client";

import React, { useEffect, useRef } from "react";
import { useTheme } from "@/components/ui/theme-provider";
import { useReducedMotion } from "@/lib/motion";

interface SkillsSchematicProps {
  activeDomainId: string;
  domainName: string;
  technologies: string[];
  hoveredTech: string | null;
  accentColor: "amber" | "ember";
  className?: string;
}

interface SignalPacket {
  nodeIndex: number;
  progress: number;
  speed: number; // cycles per second
}

export function SkillsSchematic({
  activeDomainId,
  domainName,
  technologies,
  hoveredTech,
  accentColor,
  className = "",
}: SkillsSchematicProps) {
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
    let lastTime = performance.now();
    let fadeProgress = reducedMotion ? 1 : 0.15;

    const techCount = technologies.length;
    const packets: SignalPacket[] = Array.from({ length: techCount }, (_, i) => ({
      nodeIndex: i,
      progress: (i / Math.max(1, techCount)) * 0.8,
      speed: 0.36 + (i % 3) * 0.08,
    }));

    const colors = isDark
      ? {
          amber: "#F2B544",
          ember: "#E8742A",
          wire: "rgba(61, 44, 34, 0.95)",
          wireActive: "rgba(242, 181, 68, 0.95)",
          subtle: "rgba(232, 116, 42, 0.16)",
          text: "#A89080",
          highlight: "#F5E6D3",
          nodeBg: "#2A1E17",
        }
      : {
          amber: "#B45309",
          ember: "#C2410C",
          wire: "rgba(214, 185, 153, 0.9)",
          wireActive: "rgba(194, 65, 12, 0.95)",
          subtle: "rgba(180, 83, 9, 0.14)",
          text: "#7A6150",
          highlight: "#3B2314",
          nodeBg: "#FFFAF2",
        };

    const activeColor = accentColor === "amber" ? colors.amber : colors.ember;
    const domainCode = activeDomainId.toUpperCase().slice(0, 5);

    const drawFrame = (dt: number) => {
      if (width <= 0 || height <= 0) return;

      if (!reducedMotion && fadeProgress < 1) {
        fadeProgress = Math.min(1, fadeProgress + dt * 3.2);
      }

      ctx.clearRect(0, 0, width, height);
      ctx.save();
      ctx.globalAlpha = fadeProgress;

      const centerX = width * 0.28;
      const centerY = height * 0.5;
      const hubRadius = Math.min(width, height) * 0.16;

      // Central Hub
      ctx.save();
      ctx.translate(centerX, centerY);

      ctx.strokeStyle = activeColor;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(0, 0, hubRadius, 0, Math.PI * 2);
      ctx.stroke();

      const tickCount = 24;
      for (let t = 0; t < tickCount; t++) {
        const rad = (t * Math.PI * 2) / tickCount;
        const r1 = hubRadius - 4;
        const r2 = hubRadius + (t % 6 === 0 ? 6 : 2);
        ctx.strokeStyle = t % 6 === 0 ? activeColor : colors.wire;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(Math.cos(rad) * r1, Math.sin(rad) * r1);
        ctx.lineTo(Math.cos(rad) * r2, Math.sin(rad) * r2);
        ctx.stroke();
      }

      ctx.fillStyle = colors.nodeBg;
      ctx.beginPath();
      ctx.arc(0, 0, hubRadius * 0.8, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = colors.wire;
      ctx.lineWidth = 1;
      ctx.stroke();

      ctx.font = "bold 11px monospace";
      ctx.fillStyle = activeColor;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(domainCode, 0, -6);

      ctx.font = "9px monospace";
      ctx.fillStyle = colors.text;
      ctx.fillText("BUS // 01", 0, 8);

      ctx.restore();

      // Technology bus nodes
      const count = technologies.length;
      const nodeX = width * 0.76;
      const topY = height * 0.18;
      const bottomY = height * 0.82;
      const stepY = count > 1 ? (bottomY - topY) / (count - 1) : 0;

      for (let i = 0; i < count; i++) {
        const targetY = count === 1 ? centerY : topY + i * stepY;
        const techName = technologies[i];
        const isHovered = hoveredTech === techName;

        const angleToNode = Math.atan2(targetY - centerY, nodeX - centerX);
        const startX = centerX + Math.cos(angleToNode) * hubRadius;
        const startY = centerY + Math.sin(angleToNode) * hubRadius;

        const midX1 = centerX + (nodeX - centerX) * 0.35;
        const midY1 = startY;
        const midX2 = centerX + (nodeX - centerX) * 0.58;
        const midY2 = targetY;

        ctx.beginPath();
        ctx.moveTo(startX, startY);
        ctx.lineTo(midX1, midY1);
        ctx.lineTo(midX2, midY2);
        ctx.lineTo(nodeX, targetY);

        ctx.strokeStyle = isHovered ? activeColor : colors.wire;
        ctx.lineWidth = isHovered ? 2 : 1;
        ctx.stroke();

        if (!reducedMotion) {
          const packet = packets[i];
          if (packet) {
            packet.progress = (packet.progress + packet.speed * dt) % 1;
            const p = packet.progress;
            let px = startX;
            let py = startY;

            if (p < 0.33) {
              const segP = p / 0.33;
              px = startX + (midX1 - startX) * segP;
              py = startY + (midY1 - startY) * segP;
            } else if (p < 0.66) {
              const segP = (p - 0.33) / 0.33;
              px = midX1 + (midX2 - midX1) * segP;
              py = midY1 + (midY2 - midY1) * segP;
            } else {
              const segP = (p - 0.66) / 0.34;
              px = midX2 + (nodeX - midX2) * segP;
              py = midY2 + (targetY - midY2) * segP;
            }

            ctx.fillStyle = isHovered ? activeColor : colors.ember;
            ctx.beginPath();
            ctx.arc(px, py, isHovered ? 3.5 : 2.5, 0, Math.PI * 2);
            ctx.fill();
          }
        }

        ctx.fillStyle = isHovered ? activeColor : colors.nodeBg;
        ctx.strokeStyle = isHovered ? activeColor : colors.wire;
        ctx.lineWidth = isHovered ? 2 : 1;
        ctx.beginPath();
        ctx.arc(nodeX, targetY, isHovered ? 6 : 4.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.font = isHovered ? "bold 11px monospace" : "10px monospace";
        ctx.fillStyle = isHovered ? colors.highlight : colors.text;
        ctx.textAlign = "left";
        ctx.textBaseline = "middle";
        ctx.fillText(techName, nodeX + 12, targetY);
      }

      ctx.font = "9px monospace";
      ctx.fillStyle = colors.text;
      ctx.textAlign = "left";
      ctx.textBaseline = "top";
      ctx.fillText(`CIRCUIT // 0x${count.toString(16).toUpperCase()}`, 14, 14);
      ctx.fillText("CLOCK // SYNCHRONOUS", 14, 26);

      ctx.textAlign = "right";
      ctx.fillText("STATUS // ONLINE", width - 14, 14);
      ctx.fillText(`NODE COUNT // 0${count}`, width - 14, 26);
      ctx.restore();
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

    return () => {
      stopLoop();
      window.removeEventListener("resize", handleResize);
      document.removeEventListener("visibilitychange", handleVisibility);
      observer.disconnect();
    };
  }, [activeDomainId, domainName, technologies, hoveredTech, accentColor, isDark, reducedMotion]);

  return (
    <div
      ref={containerRef}
      className={`relative w-full h-full min-h-[320px] md:min-h-[380px] bg-[var(--surface)]/80 border border-[var(--border)] shadow-[var(--shadow-subtle)] overflow-hidden select-none ${className}`}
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
