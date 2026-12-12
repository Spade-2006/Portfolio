"use client";

import React, { useEffect, useRef } from "react";
import { useTheme } from "@/components/ui/theme-provider";
import { useReducedMotion } from "@/lib/motion";

// -----------------------------------------------------------------------------
// 1. AlgoVerse: Flagship Interactive DSA Graph & Traversal Engine Visual
// -----------------------------------------------------------------------------
export function AlgoVerseVisual({ className = "" }: { className?: string }) {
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

    let animId: number | null = null;
    let isVisible = false;
    let isTabActive = !document.hidden;
    let isRunning = false;
    let width = 0;
    let height = 0;
    let time = 0;
    let stepAccumulator = 0;
    let currentStep = 0;
    let lastTime = performance.now();

    const colors = isDark
      ? {
          primary: "#F2B544",
          secondary: "#E8742A",
          edge: "rgba(61, 44, 34, 0.9)",
          edgeActive: "rgba(242, 181, 68, 0.92)",
          nodeBg: "#2A1E17",
          nodeText: "#F5E6D3",
          text: "#A89080",
          pulse: "rgba(232, 116, 42, 0.95)",
        }
      : {
          primary: "#B45309",
          secondary: "#C2410C",
          edge: "rgba(214, 185, 153, 0.95)",
          edgeActive: "rgba(180, 83, 9, 0.95)",
          nodeBg: "#FFFAF2",
          nodeText: "#3B2314",
          text: "#7A6150",
          pulse: "rgba(194, 65, 12, 0.95)",
        };

    // Pre-allocated node geometry mutated only on resize
    const nodes = [
      { id: "01", x: 0, y: 0, rx: 0.18, ry: 0.48, val: "ROOT" },
      { id: "02", x: 0, y: 0, rx: 0.42, ry: 0.24, val: "L_CHILD" },
      { id: "03", x: 0, y: 0, rx: 0.42, ry: 0.74, val: "R_CHILD" },
      { id: "04", x: 0, y: 0, rx: 0.68, ry: 0.20, val: "LEAF_A" },
      { id: "05", x: 0, y: 0, rx: 0.68, ry: 0.48, val: "LEAF_B" },
      { id: "06", x: 0, y: 0, rx: 0.68, ry: 0.78, val: "LEAF_C" },
      { id: "07", x: 0, y: 0, rx: 0.88, ry: 0.50, val: "SINK" },
    ];

    const edges = [
      [0, 1],
      [0, 2],
      [1, 3],
      [1, 4],
      [2, 5],
      [3, 6],
      [4, 6],
      [5, 6],
    ];

    const drawFrame = (dt: number) => {
      if (width <= 0 || height <= 0) return;

      ctx.clearRect(0, 0, width, height);
      if (!reducedMotion) {
        time += dt * 0.9;
        stepAccumulator += dt;
        if (stepAccumulator >= 1.45) {
          stepAccumulator = 0;
          currentStep = (currentStep + 1) % edges.length;
        }
      }

      for (let edgeIdx = 0; edgeIdx < edges.length; edgeIdx++) {
        const [fromIdx, toIdx] = edges[edgeIdx];
        const from = nodes[fromIdx];
        const to = nodes[toIdx];
        const isCurrentActive = edgeIdx === currentStep;

        ctx.beginPath();
        ctx.moveTo(from.x, from.y);
        ctx.lineTo(to.x, to.y);
        ctx.strokeStyle = isCurrentActive ? colors.edgeActive : colors.edge;
        ctx.lineWidth = isCurrentActive ? 2 : 1.2;
        ctx.stroke();

        if (!reducedMotion) {
          const packetProgress = (time * 0.85 + edgeIdx * 0.25) % 1;
          const px = from.x + (to.x - from.x) * packetProgress;
          const py = from.y + (to.y - from.y) * packetProgress;

          ctx.fillStyle = isCurrentActive ? colors.primary : colors.pulse;
          ctx.beginPath();
          ctx.arc(px, py, isCurrentActive ? 3.5 : 2.5, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      const nodeRadius = 14;
      for (let idx = 0; idx < nodes.length; idx++) {
        const node = nodes[idx];
        const isRoot = idx === 0;
        const isTarget = idx === 6;
        const isTraversed = idx <= currentStep;

        ctx.beginPath();
        ctx.arc(node.x, node.y, nodeRadius, 0, Math.PI * 2);
        ctx.fillStyle = colors.nodeBg;
        ctx.fill();

        ctx.strokeStyle = isTarget
          ? colors.secondary
          : isRoot || isTraversed
          ? colors.primary
          : colors.edge;
        ctx.lineWidth = isTraversed ? 2 : 1;
        ctx.stroke();

        ctx.font = "bold 9px monospace";
        ctx.fillStyle = isTraversed ? colors.primary : colors.nodeText;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(node.id, node.x, node.y);

        ctx.font = "8px monospace";
        ctx.fillStyle = colors.text;
        ctx.fillText(node.val, node.x, node.y + nodeRadius + 9);
      }

      ctx.font = "9px monospace";
      ctx.fillStyle = colors.text;
      ctx.textAlign = "left";
      ctx.textBaseline = "top";
      ctx.fillText("ENGINE // GRAPH_DFS_BFS", 14, 14);
      ctx.fillText(`ACTIVE EDGE // 0${currentStep + 1} OF 08`, 14, 26);

      ctx.textAlign = "right";
      ctx.fillText("COMPLEXITY // O(V + E)", width - 14, 14);
      ctx.fillText("STATE // DETERMINISTIC", width - 14, 26);
    };

    const handleResize = () => {
      const rect = container.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      for (let i = 0; i < nodes.length; i++) {
        nodes[i].x = width * nodes[i].rx;
        nodes[i].y = height * nodes[i].ry;
      }

      if (reducedMotion) {
        drawFrame(0);
      }
    };

    const stopLoop = () => {
      isRunning = false;
      if (animId !== null) {
        cancelAnimationFrame(animId);
        animId = null;
      }
    };

    const render = (now: number) => {
      if (!isVisible || !isTabActive || !isRunning || reducedMotion) return;
      const dt = Math.min(Math.max((now - lastTime) / 1000, 0.001), 0.05);
      lastTime = now;
      drawFrame(dt);
      if (isVisible && isTabActive && isRunning) {
        animId = requestAnimationFrame(render);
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
      animId = requestAnimationFrame(render);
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

    return () => {
      stopLoop();
      window.removeEventListener("resize", handleResize);
      document.removeEventListener("visibilitychange", handleVisibility);
      observer.disconnect();
    };
  }, [isDark, reducedMotion]);

  return (
    <div
      ref={containerRef}
      className={`relative w-full aspect-[16/9] min-h-[260px] md:min-h-[320px] bg-[var(--surface-subtle)] border border-[var(--border)] overflow-hidden select-none ${className}`}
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

// -----------------------------------------------------------------------------
// 2. Disciplined AF: 3D Isometric Biometric & Volume Tracking Visual
// -----------------------------------------------------------------------------
export function DisciplinedVisual({ className = "" }: { className?: string }) {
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

    let animId: number | null = null;
    let isVisible = false;
    let isTabActive = !document.hidden;
    let isRunning = false;
    let width = 0;
    let height = 0;
    let angle = 0;
    let lastTime = performance.now();

    const colors = isDark
      ? {
          primary: "#E8742A",
          secondary: "#F2B544",
          wire: "rgba(61, 44, 34, 0.95)",
          text: "#A89080",
        }
      : {
          primary: "#C2410C",
          secondary: "#B45309",
          wire: "rgba(214, 185, 153, 0.95)",
          text: "#7A6150",
        };

    const cubeRaw = [
      [-1, -1, -1],
      [1, -1, -1],
      [1, 1, -1],
      [-1, 1, -1],
      [-1, -1, 1],
      [1, -1, 1],
      [1, 1, 1],
      [-1, 1, 1],
    ] as const;

    // Pre-allocated projection buffer (zero per-frame allocations)
    const projected = Array.from({ length: 8 }, () => ({ px: 0, py: 0 }));

    const cubeEdges = [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 0],
      [4, 5],
      [5, 6],
      [6, 7],
      [7, 4],
      [0, 4],
      [1, 5],
      [2, 6],
      [3, 7],
    ];

    const cosTilt = Math.cos(0.4);
    const sinTilt = Math.sin(0.4);

    const drawFrame = (dt: number) => {
      if (width <= 0 || height <= 0) return;

      ctx.clearRect(0, 0, width, height);
      if (!reducedMotion) {
        angle += 0.48 * dt;
      }

      const centerX = width * 0.5;
      const centerY = height * 0.52;
      const size = Math.min(width, height) * 0.35;

      const cos = Math.cos(angle);
      const sin = Math.sin(angle);

      for (let i = 0; i < cubeRaw.length; i++) {
        const [x, y, z] = cubeRaw[i];
        const rx = x * cos - z * sin;
        const rz = x * sin + z * cos;
        const ry = y * cosTilt - rz * sinTilt;
        projected[i].px = centerX + rx * size * 0.7;
        projected[i].py = centerY + ry * size * 0.7;
      }

      ctx.strokeStyle = colors.wire;
      ctx.lineWidth = 1;
      for (let i = 0; i < cubeEdges.length; i++) {
        const [i1, i2] = cubeEdges[i];
        ctx.beginPath();
        ctx.moveTo(projected[i1].px, projected[i1].py);
        ctx.lineTo(projected[i2].px, projected[i2].py);
        ctx.stroke();
      }

      for (let i = 0; i < projected.length; i++) {
        ctx.fillStyle = i % 2 === 0 ? colors.primary : colors.secondary;
        ctx.beginPath();
        ctx.arc(projected[i].px, projected[i].py, 2.5, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.beginPath();
      ctx.strokeStyle = colors.primary;
      ctx.lineWidth = 1.8;
      const points = 24;
      for (let p = 0; p < points; p++) {
        const t = p / (points - 1);
        const px = centerX - size * 0.8 + t * size * 1.6;
        const py = centerY + Math.sin(t * Math.PI * 2 + angle * 2) * (size * 0.35);
        if (p === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();

      ctx.font = "9px monospace";
      ctx.fillStyle = colors.text;
      ctx.textAlign = "left";
      ctx.fillText("3D MATRIX // THREE.JS", 14, 14);
      ctx.fillText("AXES // X:ROT Y:ISO Z:ELEV", 14, 26);

      ctx.textAlign = "right";
      ctx.fillText("TRACKER // VOLUME & LOAD", width - 14, 14);
      ctx.fillText("TELEMETRY // REALTIME", width - 14, 26);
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
      if (animId !== null) {
        cancelAnimationFrame(animId);
        animId = null;
      }
    };

    const render = (now: number) => {
      if (!isVisible || !isTabActive || !isRunning || reducedMotion) return;
      const dt = Math.min(Math.max((now - lastTime) / 1000, 0.001), 0.05);
      lastTime = now;
      drawFrame(dt);
      if (isVisible && isTabActive && isRunning) {
        animId = requestAnimationFrame(render);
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
      animId = requestAnimationFrame(render);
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

    return () => {
      stopLoop();
      window.removeEventListener("resize", handleResize);
      document.removeEventListener("visibilitychange", handleVisibility);
      observer.disconnect();
    };
  }, [isDark, reducedMotion]);

  return (
    <div
      ref={containerRef}
      className={`relative w-full aspect-[4/3] min-h-[220px] bg-[var(--surface-subtle)] border border-[var(--border)] overflow-hidden select-none ${className}`}
      aria-hidden="true"
    >
      <canvas ref={canvasRef} className="w-full h-full block" />
    </div>
  );
}

// -----------------------------------------------------------------------------
// 3. AF Motion: Bézier Easing & Kinetic Physics Visualizer
// -----------------------------------------------------------------------------
export function AFMotionVisual({ className = "" }: { className?: string }) {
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

    let animId: number | null = null;
    let isVisible = false;
    let isTabActive = !document.hidden;
    let isRunning = false;
    let width = 0;
    let height = 0;
    let t = 0.35;
    let lastTime = performance.now();

    const colors = isDark
      ? {
          primary: "#F2B544",
          secondary: "#E8742A",
          curve: "rgba(242, 181, 68, 0.88)",
          handle: "rgba(61, 44, 34, 0.9)",
          text: "#A89080",
        }
      : {
          primary: "#B45309",
          secondary: "#C2410C",
          curve: "rgba(180, 83, 9, 0.90)",
          handle: "rgba(214, 185, 153, 0.95)",
          text: "#7A6150",
        };

    const drawFrame = (dt: number) => {
      if (width <= 0 || height <= 0) return;

      ctx.clearRect(0, 0, width, height);
      if (!reducedMotion) {
        t = (t + dt * 0.55) % 1;
      }

      const p0x = width * 0.18;
      const p0y = height * 0.8;
      const p1x = width * 0.32;
      const p1y = height * 0.2;
      const p2x = width * 0.62;
      const p2y = height * 0.2;
      const p3x = width * 0.82;
      const p3y = height * 0.8;

      ctx.strokeStyle = colors.handle;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(p0x, p0y);
      ctx.lineTo(p1x, p1y);
      ctx.moveTo(p2x, p2y);
      ctx.lineTo(p3x, p3y);
      ctx.stroke();

      ctx.fillStyle = colors.secondary;
      ctx.beginPath();
      ctx.arc(p1x, p1y, 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(p2x, p2y, 3, 0, Math.PI * 2);
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(p0x, p0y);
      ctx.bezierCurveTo(p1x, p1y, p2x, p2y, p3x, p3y);
      ctx.strokeStyle = colors.curve;
      ctx.lineWidth = 2;
      ctx.stroke();

      const u = 1 - t;
      const px =
        u * u * u * p0x +
        3 * u * u * t * p1x +
        3 * u * t * t * p2x +
        t * t * t * p3x;
      const py =
        u * u * u * p0y +
        3 * u * u * t * p1y +
        3 * u * t * t * p2y +
        t * t * t * p3y;

      ctx.fillStyle = colors.primary;
      ctx.beginPath();
      ctx.arc(px, py, 5, 0, Math.PI * 2);
      ctx.fill();

      ctx.font = "9px monospace";
      ctx.fillStyle = colors.text;
      ctx.textAlign = "left";
      ctx.fillText("CURVE // CUBIC_BEZIER(0.16, 1, 0.3, 1)", 14, 14);
      ctx.fillText(`PROGRESS // ${(t * 100).toFixed(0)}%`, 14, 26);

      ctx.textAlign = "right";
      ctx.fillText("PHYSICS // DAMPED SPRING", width - 14, 14);
      ctx.fillText("LIB // JAVASCRIPT ANIMATION", width - 14, 26);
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
      if (animId !== null) {
        cancelAnimationFrame(animId);
        animId = null;
      }
    };

    const render = (now: number) => {
      if (!isVisible || !isTabActive || !isRunning || reducedMotion) return;
      const dt = Math.min(Math.max((now - lastTime) / 1000, 0.001), 0.05);
      lastTime = now;
      drawFrame(dt);
      if (isVisible && isTabActive && isRunning) {
        animId = requestAnimationFrame(render);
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
      animId = requestAnimationFrame(render);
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

    return () => {
      stopLoop();
      window.removeEventListener("resize", handleResize);
      document.removeEventListener("visibilitychange", handleVisibility);
      observer.disconnect();
    };
  }, [isDark, reducedMotion]);

  return (
    <div
      ref={containerRef}
      className={`relative w-full aspect-[4/3] min-h-[220px] bg-[var(--surface-subtle)] border border-[var(--border)] overflow-hidden select-none ${className}`}
      aria-hidden="true"
    >
      <canvas ref={canvasRef} className="w-full h-full block" />
    </div>
  );
}

// -----------------------------------------------------------------------------
// 4. SoloSaathi Circle: Constellation Matchmaking Radar Visual
// -----------------------------------------------------------------------------
export function SoloSaathiVisual({ className = "" }: { className?: string }) {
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

    let animId: number | null = null;
    let isVisible = false;
    let isTabActive = !document.hidden;
    let isRunning = false;
    let width = 0;
    let height = 0;
    let sweepAngle = 0;
    let lastTime = performance.now();

    const colors = isDark
      ? {
          primary: "#E8742A",
          secondary: "#F2B544",
          radar: "rgba(61, 44, 34, 0.9)",
          text: "#A89080",
          beam: "rgba(232, 116, 42, 0.22)",
        }
      : {
          primary: "#C2410C",
          secondary: "#B45309",
          radar: "rgba(214, 185, 153, 0.9)",
          text: "#7A6150",
          beam: "rgba(194, 65, 12, 0.16)",
        };

    const attendeeNodes = [
      { r: 0.35, angle: 0.8, id: "M1", x: 0, y: 0 },
      { r: 0.6, angle: 2.1, id: "M2", x: 0, y: 0 },
      { r: 0.5, angle: 4.2, id: "M3", x: 0, y: 0 },
      { r: 0.75, angle: 5.4, id: "M4", x: 0, y: 0 },
      { r: 0.25, angle: 3.5, id: "M5", x: 0, y: 0 },
      { r: 0.68, angle: 0.4, id: "M6", x: 0, y: 0 },
    ];

    const drawFrame = (dt: number) => {
      if (width <= 0 || height <= 0) return;

      ctx.clearRect(0, 0, width, height);
      if (!reducedMotion) {
        sweepAngle = (sweepAngle + dt * 1.15) % (Math.PI * 2);
      }

      const centerX = width * 0.5;
      const centerY = height * 0.5;
      const maxR = Math.min(width, height) * 0.4;

      ctx.strokeStyle = colors.radar;
      ctx.lineWidth = 1;
      const ringRatios = [0.35, 0.65, 0.95];
      for (let i = 0; i < ringRatios.length; i++) {
        ctx.beginPath();
        ctx.arc(centerX, centerY, maxR * ringRatios[i], 0, Math.PI * 2);
        ctx.stroke();
      }

      if (!reducedMotion) {
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(centerX, centerY);
        ctx.arc(centerX, centerY, maxR * 0.95, sweepAngle, sweepAngle + 0.35);
        ctx.closePath();
        ctx.fillStyle = colors.beam;
        ctx.fill();
        ctx.restore();
      }

      ctx.strokeStyle = colors.primary;
      ctx.lineWidth = 1;
      ctx.setLineDash([2, 3]);
      ctx.beginPath();
      ctx.moveTo(attendeeNodes[0].x, attendeeNodes[0].y);
      ctx.lineTo(attendeeNodes[1].x, attendeeNodes[1].y);
      ctx.moveTo(attendeeNodes[2].x, attendeeNodes[2].y);
      ctx.lineTo(attendeeNodes[4].x, attendeeNodes[4].y);
      ctx.moveTo(attendeeNodes[3].x, attendeeNodes[3].y);
      ctx.lineTo(attendeeNodes[5].x, attendeeNodes[5].y);
      ctx.stroke();
      ctx.setLineDash([]);

      for (let i = 0; i < attendeeNodes.length; i++) {
        const pt = attendeeNodes[i];
        ctx.fillStyle = i % 2 === 0 ? colors.primary : colors.secondary;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, 4, 0, Math.PI * 2);
        ctx.fill();

        ctx.font = "8px monospace";
        ctx.fillStyle = colors.text;
        ctx.fillText(pt.id, pt.x + 7, pt.y + 3);
      }

      ctx.font = "9px monospace";
      ctx.fillStyle = colors.text;
      ctx.textAlign = "left";
      ctx.fillText("RADAR // MATCHMAKING CONSTELLATION", 14, 14);
      ctx.fillText("EVENT // NAVRATRI FESTIVAL", 14, 26);

      ctx.textAlign = "right";
      ctx.fillText("STATE // WAITLIST ACTIVE", width - 14, 14);
      ctx.fillText("PAIRS // 03 CLUSTERS", width - 14, 26);
    };

    const handleResize = () => {
      const rect = container.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const centerX = width * 0.5;
      const centerY = height * 0.5;
      const maxR = Math.min(width, height) * 0.4;
      for (let i = 0; i < attendeeNodes.length; i++) {
        const n = attendeeNodes[i];
        n.x = centerX + Math.cos(n.angle) * (maxR * n.r);
        n.y = centerY + Math.sin(n.angle) * (maxR * n.r);
      }

      if (reducedMotion) {
        drawFrame(0);
      }
    };

    const stopLoop = () => {
      isRunning = false;
      if (animId !== null) {
        cancelAnimationFrame(animId);
        animId = null;
      }
    };

    const render = (now: number) => {
      if (!isVisible || !isTabActive || !isRunning || reducedMotion) return;
      const dt = Math.min(Math.max((now - lastTime) / 1000, 0.001), 0.05);
      lastTime = now;
      drawFrame(dt);
      if (isVisible && isTabActive && isRunning) {
        animId = requestAnimationFrame(render);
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
      animId = requestAnimationFrame(render);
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

    return () => {
      stopLoop();
      window.removeEventListener("resize", handleResize);
      document.removeEventListener("visibilitychange", handleVisibility);
      observer.disconnect();
    };
  }, [isDark, reducedMotion]);

  return (
    <div
      ref={containerRef}
      className={`relative w-full aspect-[4/3] min-h-[220px] bg-[var(--surface-subtle)] border border-[var(--border)] overflow-hidden select-none ${className}`}
      aria-hidden="true"
    >
      <canvas ref={canvasRef} className="w-full h-full block" />
    </div>
  );
}
