"use client";

import React, { useEffect, useImperativeHandle, useRef, forwardRef } from "react";
import * as THREE from "three";
import gsap from "gsap";

export interface HeroPetal3DHandle {
  /** Progress 0..1 of the 3D flight, flip, and camera approach */
  setPose: (pose: {
    x?: number;
    y?: number;
    z?: number;
    rotX?: number;
    rotY?: number;
    rotZ?: number;
    scale?: number;
    opacity?: number;
  }) => void;
}

interface HeroPetal3DProps {
  isDark: boolean;
}

/**
 * Generates a high-resolution procedural sakura petal diffuse + alpha texture
 * with delicate venation, base blush, and organic cellular grain.
 */
function createSakuraTextures(isDark: boolean): {
  map: THREE.CanvasTexture;
  alphaMap: THREE.CanvasTexture;
} {
  const size = 512;

  // 1. Diffuse color texture
  const colorCanvas = document.createElement("canvas");
  colorCanvas.width = size;
  colorCanvas.height = size;
  const ctx = colorCanvas.getContext("2d")!;

  const grad = ctx.createLinearGradient(0, 0, 0, size);
  if (isDark) {
    grad.addColorStop(0, "#FDF2F5");
    grad.addColorStop(0.35, "#F6B6C6");
    grad.addColorStop(0.82, "#E47E99");
    grad.addColorStop(1, "#B83B5E");
  } else {
    grad.addColorStop(0, "#FFFBFC");
    grad.addColorStop(0.32, "#FAD4DE");
    grad.addColorStop(0.78, "#F2A8BC");
    grad.addColorStop(1, "#C95578");
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  // Subtle radial base blush
  const blush = ctx.createRadialGradient(size * 0.5, size * 0.88, 8, size * 0.5, size * 0.88, size * 0.38);
  blush.addColorStop(0, isDark ? "rgba(210, 72, 108, 0.55)" : "rgba(194, 65, 106, 0.42)");
  blush.addColorStop(1, "rgba(255, 255, 255, 0)");
  ctx.fillStyle = blush;
  ctx.fillRect(0, 0, size, size);

  // Delicate botanical veins
  ctx.strokeStyle = isDark ? "rgba(180, 58, 92, 0.22)" : "rgba(175, 52, 88, 0.18)";
  ctx.lineCap = "round";
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(size * 0.5, size * 0.92);
  ctx.quadraticCurveTo(size * 0.495, size * 0.52, size * 0.5, size * 0.18);
  ctx.stroke();

  ctx.lineWidth = 1.3;
  const branches = [-0.22, -0.11, 0.11, 0.22];
  for (const b of branches) {
    ctx.beginPath();
    ctx.moveTo(size * 0.5, size * 0.82);
    ctx.quadraticCurveTo(size * (0.5 + b * 0.7), size * 0.5, size * (0.5 + b), size * 0.22);
    ctx.stroke();
  }

  // Subtle organic cellular micro-grain so the petal surface feels like real botanical tissue
  const imgData = ctx.getImageData(0, 0, size, size);
  const data = imgData.data;
  for (let i = 0; i < data.length; i += 4) {
    const grain = ((Math.sin(i * 12.9898) * 43758.5453) % 1) * 7 - 3.5;
    data[i] = Math.min(255, Math.max(0, data[i] + grain));
    data[i + 1] = Math.min(255, Math.max(0, data[i + 1] + grain * 0.9));
    data[i + 2] = Math.min(255, Math.max(0, data[i + 2] + grain));
  }
  ctx.putImageData(imgData, 0, 0);

  // 2. Alpha mask for notched cherry blossom silhouette
  const alphaCanvas = document.createElement("canvas");
  alphaCanvas.width = size;
  alphaCanvas.height = size;
  const actx = alphaCanvas.getContext("2d")!;
  actx.fillStyle = "#000000";
  actx.fillRect(0, 0, size, size);

  actx.fillStyle = "#FFFFFF";
  actx.beginPath();
  actx.moveTo(size * 0.5, size * 0.94);
  actx.bezierCurveTo(size * 0.22, size * 0.82, size * 0.08, size * 0.52, size * 0.16, size * 0.24);
  actx.bezierCurveTo(size * 0.22, size * 0.08, size * 0.39, size * 0.05, size * 0.46, size * 0.11);
  // Characteristic sakura tip notch
  actx.lineTo(size * 0.5, size * 0.17);
  actx.lineTo(size * 0.54, size * 0.11);
  actx.bezierCurveTo(size * 0.61, size * 0.05, size * 0.78, size * 0.08, size * 0.84, size * 0.24);
  actx.bezierCurveTo(size * 0.92, size * 0.52, size * 0.78, size * 0.82, size * 0.5, size * 0.94);
  actx.closePath();
  actx.fill();

  const map = new THREE.CanvasTexture(colorCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  const alphaMap = new THREE.CanvasTexture(alphaCanvas);

  return { map, alphaMap };
}

export const HeroPetal3D = forwardRef<HeroPetal3DHandle, HeroPetal3DProps>(
  function HeroPetal3D({ isDark }, ref) {
    const containerRef = useRef<HTMLDivElement>(null);
    const targetRef = useRef({
      x: -1.4,
      y: 0.9,
      z: -2.2,
      rotX: 0.35,
      rotY: -0.5,
      rotZ: -0.22,
      scale: 0.42,
      opacity: 0,
    });
    const currentRef = useRef({ ...targetRef.current });

    useImperativeHandle(ref, () => ({
      setPose(pose) {
        Object.assign(targetRef.current, pose);
      },
    }));

    useEffect(() => {
      const container = containerRef.current;
      if (!container) return;

      const width = container.clientWidth || window.innerWidth;
      const height = container.clientHeight || window.innerHeight;

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 100);
      camera.position.set(0, 0, 5.2);

      const renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: true,
        powerPreference: "high-performance",
      });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(width, height);
      container.appendChild(renderer.domElement);

      // Curved 3D petal geometry (cupped + subtle organic wave)
      const geometry = new THREE.PlaneGeometry(2.3, 2.5, 32, 36);
      const pos = geometry.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        const vx = pos.getX(i);
        const vy = pos.getY(i);
        const nx = vx / 1.15;
        const ny = vy / 1.25;
        // Natural cupping + gentle longitudinal arch
        const cup = (nx * nx) * 0.26 - (ny * ny) * 0.14;
        const wave = Math.sin(nx * 2.2 + ny * 1.4) * 0.045;
        pos.setZ(i, cup + wave);
      }
      geometry.computeVertexNormals();

      const { map, alphaMap } = createSakuraTextures(isDark);
      const material = new THREE.MeshPhysicalMaterial({
        map,
        alphaMap,
        transparent: true,
        opacity: 0,
        roughness: 0.46,
        metalness: 0.0,
        sheen: 0.52,
        sheenRoughness: 0.62,
        sheenColor: new THREE.Color(isDark ? 0xf8c2d0 : 0xffeef2),
        clearcoat: 0.08,
        clearcoatRoughness: 0.55,
        side: THREE.DoubleSide,
        depthWrite: false,
      });

      const petalMesh = new THREE.Mesh(geometry, material);
      scene.add(petalMesh);

      // Soft natural lighting (warm key + hemisphere fill + rim)
      const hemiLight = new THREE.HemisphereLight(0xfff6f8, 0xd8a8b6, 1.35);
      scene.add(hemiLight);

      const keyLight = new THREE.DirectionalLight(0xfff3eb, 1.65);
      keyLight.position.set(2.8, 3.6, 4.2);
      scene.add(keyLight);

      const rimLight = new THREE.DirectionalLight(0xffd6e2, 0.9);
      rimLight.position.set(-3.2, -1.5, -2.5);
      scene.add(rimLight);

      const handleResize = () => {
        if (!container) return;
        const w = container.clientWidth || window.innerWidth;
        const h = container.clientHeight || window.innerHeight;
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
      };
      window.addEventListener("resize", handleResize);

      const renderTick = (_time: number, deltaMs: number) => {
        const dt = Math.min(Math.max(deltaMs / 1000, 0.001), 0.05);
        const alpha = 1 - Math.exp(-10.5 * dt);
        const t = targetRef.current;
        const c = currentRef.current;

        c.x += (t.x - c.x) * alpha;
        c.y += (t.y - c.y) * alpha;
        c.z += (t.z - c.z) * alpha;
        c.rotX += (t.rotX - c.rotX) * alpha;
        c.rotY += (t.rotY - c.rotY) * alpha;
        c.rotZ += (t.rotZ - c.rotZ) * alpha;
        c.scale += (t.scale - c.scale) * alpha;
        c.opacity += (t.opacity - c.opacity) * Math.min(1, alpha * 1.4);

        petalMesh.position.set(c.x, c.y, c.z);
        petalMesh.rotation.set(c.rotX, c.rotY, c.rotZ);
        petalMesh.scale.setScalar(c.scale);
        material.opacity = c.opacity;
        renderer.render(scene, camera);
      };

      gsap.ticker.add(renderTick);

      return () => {
        gsap.ticker.remove(renderTick);
        window.removeEventListener("resize", handleResize);
        geometry.dispose();
        material.dispose();
        map.dispose();
        alphaMap.dispose();
        renderer.dispose();
        if (renderer.domElement.parentNode === container) {
          container.removeChild(renderer.domElement);
        }
      };
    }, [isDark]);

    return (
      <div
        ref={containerRef}
        className="absolute inset-0 pointer-events-none z-[11]"
        aria-hidden="true"
      />
    );
  }
);
