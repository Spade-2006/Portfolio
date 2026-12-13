"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { site } from "@/data/content";
import { sectionProgress, smoothstep, isWebGLAvailable } from "@/lib/util";
import { isLite, onIntroDone } from "@/lib/intro";
import Letters from "@/components/Letters";

/** What a recruiter should see in the first five seconds. */
const quickFacts = ["Backend & systems", "C++ · TypeScript", "800+ LeetCode", "CGPA 9.16", "Open to internships"];

/* Shared GLSL: the photo and the particles must agree on exactly when each
   cell of the portrait starts to blow away, so both use this function. */
const DISSOLVE_GLSL = /* glsl */ `
  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123); }
  float dissolveT(vec2 uv, float r, float p) {
    float start = uv.x * 0.55 + (1.0 - uv.y) * 0.15 + r * 0.25;
    return clamp((p * 1.3 - start) / 0.35, 0.0, 1.0);
  }
`;

const photoVert = /* glsl */ `
  varying vec2 vUv;
  void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
`;

const photoFrag = /* glsl */ `
  precision highp float;
  uniform sampler2D uTex;
  uniform sampler2D uMask;
  uniform float uTime;
  uniform float uProgress;
  uniform float uGrid;
  uniform float uDpr;
  uniform vec2 uTexel;
  varying vec2 vUv;
  ${DISSOLVE_GLSL}

  float vnoise(vec2 p) {
    vec2 i = floor(p); vec2 f = fract(p);
    float a = hash(i), b = hash(i + vec2(1.0, 0.0)), c = hash(i + vec2(0.0, 1.0)), d = hash(i + vec2(1.0, 1.0));
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
  }

  float L(vec2 uv) {
    vec4 t = texture2D(uTex, uv);
    return dot(t.rgb, vec3(0.299, 0.587, 0.114)) * t.a;
  }

  void main() {
    vec4 c = texture2D(uTex, vUv);
    if (c.a < 0.02) discard;

    float r = hash(floor(vUv * uGrid));
    if (dissolveT(vUv, r, uProgress) > 0.0) discard;

    float luma = dot(c.rgb, vec3(0.299, 0.587, 0.114));

    // Daylight: the photo, slightly warmed and desaturated so it sits on washi paper.
    vec3 base = mix(c.rgb, vec3(luma), 0.25) * vec3(1.02, 0.99, 0.95);

    // Underneath: an android scan of the same face.
    vec3 shu = vec3(0.831, 0.275, 0.165);
    vec3 ink = vec3(0.07, 0.06, 0.055);
    vec3 cyan = vec3(0.35, 0.95, 1.0);

    // Sobel edges on a slightly glitched lookup trace the face as a wireframe.
    float row = floor(vUv.y * 90.0);
    float glitch = step(0.965, hash(vec2(row, floor(uTime * 7.0)))) * (hash(vec2(row, 3.0)) - 0.5) * 0.04;
    vec2 q = vUv + vec2(glitch, 0.0);
    vec2 e = uTexel * 1.6;
    float tl = L(q + vec2(-e.x, e.y)), tc = L(q + vec2(0.0, e.y)), tr = L(q + e);
    float ml = L(q - vec2(e.x, 0.0)), mr = L(q + vec2(e.x, 0.0));
    float bl = L(q - e), bc = L(q - vec2(0.0, e.y)), br = L(q + vec2(e.x, -e.y));
    float gx = (tr + 2.0 * mr + br) - (tl + 2.0 * ml + bl);
    float gy = (tl + 2.0 * tc + tr) - (bl + 2.0 * bc + br);
    float edge = smoothstep(0.12, 0.55, length(vec2(gx, gy)));

    // Chromatic split: the red channel's edges sit a little to the side.
    float ex = L(q + vec2(uTexel.x * 3.0, 0.0)) - L(q - vec2(uTexel.x * 3.0, 0.0));
    float split = smoothstep(0.08, 0.4, abs(ex));

    // Circuit grid, a sweeping scanline and fine CRT lines.
    vec2 g = fract(vUv * 34.0);
    float grid = (1.0 - smoothstep(0.0, 0.045, min(g.x, g.y))) * 0.35;
    float node = step(0.93, hash(floor(vUv * 34.0))) * (1.0 - smoothstep(0.05, 0.16, length(g - 0.5)));
    float sweep = fract(uTime * 0.28);
    float scan = exp(-abs(vUv.y - (1.0 - sweep)) * 60.0);
    float crt = 0.82 + 0.18 * sin(gl_FragCoord.y / uDpr * 2.2);

    // Dark tissue reads as dim metal plating; the edges glow.
    float plate = smoothstep(0.15, 0.9, luma) * 0.22;
    vec3 night = ink + vec3(0.06, 0.09, 0.11) * plate * 4.0;
    night += shu * (grid + node * 0.9) * 0.55;
    night += cyan * edge * 1.15;
    night += shu * split * 0.6;
    night += cyan * scan * (0.25 + edge * 1.5);
    night *= crt;

    // Liquid edge: wobble the mask lookup and threshold with moving noise.
    float t = uTime * 0.6;
    vec2 wob = vec2(vnoise(vUv * 6.0 + t), vnoise(vUv * 6.0 - t + 4.0)) - 0.5;
    float m = texture2D(uMask, vUv + wob * 0.035).r;
    m += (vnoise(vUv * 14.0 + t * 1.7) - 0.5) * 0.22;
    float k = smoothstep(0.40, 0.48, m);
    float rim = smoothstep(0.30, 0.40, m) * (1.0 - k);

    vec3 col = mix(base, night, k);
    col = mix(col, ink, rim * 0.6);
    col += cyan * rim * 0.75; // a bright scan edge where the two layers meet
    gl_FragColor = vec4(col, c.a);
  }
`;

const pointsVert = /* glsl */ `
  attribute vec2 aUv;
  attribute vec3 aColor;
  uniform float uProgress;
  uniform float uGrid;
  uniform float uSize;
  uniform vec2 uView;
  uniform float uTime;
  varying vec3 vColor;
  varying float vAlpha;
  ${DISSOLVE_GLSL}

  void main() {
    float r = hash(floor(aUv * uGrid));
    float t = dissolveT(aUv, r, uProgress);
    float r2 = fract(r * 7.13);
    float r3 = fract(r * 13.7);

    vec3 pos = position;
    // Wind from the left, lifting and curling like petals.
    float e = t * t;
    pos.x += e * uView.x * (0.45 + r * 0.9);
    pos.y += t * uView.y * (0.10 + r2 * 0.45) + sin(t * 9.0 * (0.6 + r3) + r * 40.0 + uTime * 1.5) * 40.0 * t;
    pos.x += cos(t * 7.0 * (0.5 + r2) + r * 30.0) * 30.0 * t;

    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
    float alive = step(0.0001, t);
    gl_PointSize = uSize * mix(1.0, 0.55 + r3 * 0.9, smoothstep(0.0, 0.4, t)) * alive;

    float luma = dot(aColor, vec3(0.299, 0.587, 0.114));
    vec3 base = mix(aColor, vec3(luma), 0.25);
    vec3 shu = vec3(0.831, 0.275, 0.165);
    vec3 sakura = vec3(0.95, 0.74, 0.74);
    vec3 paper = vec3(0.94, 0.91, 0.87);
    vec3 petal = r2 < 0.45 ? shu : (r2 < 0.8 ? sakura : paper);
    vColor = mix(base, petal, smoothstep(0.05, 0.45, t));
    vAlpha = 1.0 - smoothstep(0.65, 1.0, t);
  }
`;

const pointsFrag = /* glsl */ `
  precision highp float;
  varying vec3 vColor;
  varying float vAlpha;
  void main() {
    vec2 c = gl_PointCoord - 0.5;
    if (dot(c, c) > 0.25) discard;
    gl_FragColor = vec4(vColor, vAlpha);
  }
`;

export default function Hero() {
  const sectionRef = useRef<HTMLElement>(null);
  const stickyRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const typeRef = useRef<HTMLDivElement>(null);
  const hintRef = useRef<HTMLDivElement>(null);
  const fallbackRef = useRef<HTMLImageElement>(null);
  const inkRef = useRef<HTMLDivElement>(null);
  const outroRef = useRef<HTMLDivElement>(null);
  const factsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const section = sectionRef.current!;
    const sticky = stickyRef.current!;
    const canvas = canvasRef.current!;
    if (!isWebGLAvailable()) {
      fallbackRef.current?.removeAttribute("hidden");
      return;
    }

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const dpr = Math.min(window.devicePixelRatio || 1, isLite() ? 1.25 : 2);
    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: false, premultipliedAlpha: false });
    renderer.setPixelRatio(dpr);
    renderer.setClearColor(0x000000, 0);

    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, -10, 10);

    // Liquid mask painted on a small 2D canvas and uploaded as a texture.
    const MASK = 256;
    const maskCanvas = document.createElement("canvas");
    maskCanvas.width = maskCanvas.height = MASK;
    const mctx = maskCanvas.getContext("2d")!;
    mctx.fillStyle = "#000";
    mctx.fillRect(0, 0, MASK, MASK);
    const maskTex = new THREE.CanvasTexture(maskCanvas);

    const isMobile = window.innerWidth < 760;
    const GRID = isLite() ? 120 : isMobile ? 150 : 210;

    const photoMat = new THREE.ShaderMaterial({
      vertexShader: photoVert,
      fragmentShader: photoFrag,
      transparent: true,
      depthTest: false,
      uniforms: {
        uTex: { value: null },
        uMask: { value: maskTex },
        uTime: { value: 0 },
        uProgress: { value: 0 },
        uGrid: { value: GRID },
        uDpr: { value: dpr },
        uTexel: { value: new THREE.Vector2(1 / 1024, 1 / 1024) },
      },
    });
    const photo = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), photoMat);
    scene.add(photo);

    const pointsMat = new THREE.ShaderMaterial({
      vertexShader: pointsVert,
      fragmentShader: pointsFrag,
      transparent: true,
      depthTest: false,
      uniforms: {
        uProgress: { value: 0 },
        uGrid: { value: GRID },
        uSize: { value: 3 },
        uView: { value: new THREE.Vector2(1, 1) },
        uTime: { value: 0 },
      },
    });
    let points: THREE.Points | null = null;
    let cellUv: Float32Array | null = null;

    // Layout: square portrait anchored to the bottom centre of the viewport.
    let vw = 0, vh = 0, S = 0, px = 0, py = 0;
    const layout = () => {
      vw = sticky.clientWidth;
      vh = sticky.clientHeight;
      renderer.setSize(vw, vh, false);
      camera.left = -vw / 2; camera.right = vw / 2; camera.top = vh / 2; camera.bottom = -vh / 2;
      camera.updateProjectionMatrix();
      const narrow = vw < 760;
      S = narrow ? Math.min(vw * 1.15, vh * 0.68) : Math.min(vh * 0.94, vw * 0.52);
      // Short, narrow screens: shrink the portrait so it starts below the quick facts.
      const foot = factsRef.current;
      if (narrow && foot) {
        const footBottom = foot.offsetTop + foot.offsetHeight + 12;
        S = Math.max(vh * 0.42, Math.min(S, vh - footBottom));
      }
      px = narrow ? 0 : vw * 0.17;
      py = -vh / 2 + S / 2;
      // Left edge of the portrait, so the text column can stay clear of the face.
      sticky.style.setProperty("--photo-left", `${Math.round(vw / 2 + px - S / 2)}px`);
      sticky.style.setProperty("--photo-top", `${Math.round(vh - S)}px`);
      photo.scale.set(S, S, 1);
      photo.position.set(px, py, 0);
      if (points && cellUv) {
        const pos = points.geometry.getAttribute("position") as THREE.BufferAttribute;
        for (let i = 0; i < cellUv.length / 2; i++) {
          pos.setXYZ(i, px + (cellUv[i * 2] - 0.5) * S, py + (cellUv[i * 2 + 1] - 0.5) * S, 0);
        }
        pos.needsUpdate = true;
      }
      pointsMat.uniforms.uSize.value = (S / GRID) * 1.55 * dpr;
      pointsMat.uniforms.uView.value.set(vw, vh);
    };

    const img = new Image();
    img.src = "/portrait.webp";
    img.onload = () => {
      const tex = new THREE.Texture(img);
      tex.needsUpdate = true;
      photoMat.uniforms.uTex.value = tex;
      photoMat.uniforms.uTexel.value.set(1 / img.naturalWidth, 1 / img.naturalHeight);

      // Sample one particle per grid cell of the portrait.
      const c = document.createElement("canvas");
      c.width = c.height = GRID;
      const ctx = c.getContext("2d", { willReadFrequently: true })!;
      ctx.drawImage(img, 0, 0, GRID, GRID);
      const data = ctx.getImageData(0, 0, GRID, GRID).data;
      const uvs: number[] = [];
      const cols: number[] = [];
      for (let y = 0; y < GRID; y++) {
        for (let x = 0; x < GRID; x++) {
          const i = (y * GRID + x) * 4;
          if (data[i + 3] < 110) continue;
          uvs.push((x + 0.5) / GRID, 1 - (y + 0.5) / GRID);
          cols.push(data[i] / 255, data[i + 1] / 255, data[i + 2] / 255);
        }
      }
      cellUv = new Float32Array(uvs);
      const g = new THREE.BufferGeometry();
      g.setAttribute("position", new THREE.BufferAttribute(new Float32Array((uvs.length / 2) * 3), 3));
      g.setAttribute("aUv", new THREE.BufferAttribute(cellUv, 2));
      g.setAttribute("aColor", new THREE.BufferAttribute(new Float32Array(cols), 3));
      points = new THREE.Points(g, pointsMat);
      points.frustumCulled = false;
      scene.add(points);
      layout();
      sticky.classList.add("is-ready");
    };

    layout();
    const ro = new ResizeObserver(layout);
    ro.observe(sticky);

    // Pointer → mask strokes.
    let mx = -1, my = -1, lx = -1, ly = -1, lastMove = performance.now();
    let hinted = false;
    const toMask = (cx: number, cy: number) => {
      const rect = sticky.getBoundingClientRect();
      const x = cx - rect.left, y = cy - rect.top;
      const left = vw / 2 + px - S / 2;
      const top = vh / 2 - py - S / 2;
      return [((x - left) / S) * MASK, ((y - top) / S) * MASK];
    };
    const onMove = (e: PointerEvent) => {
      [mx, my] = toMask(e.clientX, e.clientY);
      lastMove = performance.now();
      if (!hinted) { hinted = true; hintRef.current?.classList.add("is-gone"); }
    };
    sticky.addEventListener("pointermove", onMove);

    const blob = (x: number, y: number, rad: number, strength: number) => {
      const g = mctx.createRadialGradient(x, y, 0, x, y, rad);
      g.addColorStop(0, `rgba(255,255,255,${strength})`);
      g.addColorStop(1, "rgba(255,255,255,0)");
      mctx.fillStyle = g;
      mctx.beginPath();
      mctx.arc(x, y, rad, 0, Math.PI * 2);
      mctx.fill();
    };

    // A short intro sweep so people discover the effect.
    // Waits for the opening doors, then sweeps.
    let introStart = Infinity;
    const offIntro = onIntroDone(() => (introStart = performance.now() + 1100));
    const introPath = (t: number): [number, number] => [
      MASK * (0.2 + 0.6 * t),
      MASK * (0.42 + Math.sin(t * Math.PI * 2) * 0.12),
    ];

    let visible = true;
    const io = new IntersectionObserver(([en]) => (visible = en.isIntersecting));
    io.observe(section);

    let raf = 0;
    const start = performance.now();
    const tick = () => {
      raf = requestAnimationFrame(tick);
      if (!visible) return;
      const now = performance.now();
      const time = (now - start) / 1000;

      // Fade the mask so the liquid drains back.
      mctx.globalCompositeOperation = "source-over";
      mctx.fillStyle = "rgba(0,0,0,0.045)";
      mctx.fillRect(0, 0, MASK, MASK);
      mctx.globalCompositeOperation = "lighter";

      if (!reduced && !hinted) {
        const it = (now - introStart) / 2600;
        if (it > 0 && it < 1) {
          const [ix, iy] = introPath(it);
          blob(ix, iy, 34, 0.5);
        }
      }

      if (mx >= 0) {
        if (lx < 0) { lx = mx; ly = my; }
        const dx = mx - lx, dy = my - ly;
        const dist = Math.hypot(dx, dy);
        const steps = Math.max(1, Math.ceil(dist / 4));
        const idle = now - lastMove > 120;
        const rad = 22 + Math.min(dist * 0.9, 26);
        for (let s = 1; s <= steps; s++) {
          blob(lx + (dx * s) / steps, ly + (dy * s) / steps, rad, idle ? 0.1 : 0.32 / Math.sqrt(steps));
        }
        lx = mx; ly = my;
      }
      maskTex.needsUpdate = true;

      const p = sectionProgress(section);
      photoMat.uniforms.uTime.value = time;
      photoMat.uniforms.uProgress.value = p;
      pointsMat.uniforms.uProgress.value = p;
      pointsMat.uniforms.uTime.value = time;

      // Ink spreads out from behind the portrait like a drop on washi.
      const ink = smoothstep(0.22, 0.62, p);
      if (inkRef.current) inkRef.current.style.clipPath = `circle(${(ink * 125).toFixed(2)}vmax at ${vw < 760 ? 50 : 67}% 58%)`;
      if (p > 0.04 && !hinted) { hinted = true; hintRef.current?.classList.add("is-gone"); }
      if (outroRef.current) outroRef.current.style.opacity = String(smoothstep(0.6, 0.85, p) * 0.9);
      const tone = ink > 0.55 ? "dark" : "light";
      if (sticky.dataset.tone !== tone) sticky.dataset.tone = tone;
      if (typeRef.current) {
        typeRef.current.style.opacity = String(1 - smoothstep(0.05, 0.4, p));
        typeRef.current.style.transform = `translate3d(0, ${-p * 80}px, 0)`;
      }
      if (factsRef.current) {
        const o = 1 - smoothstep(0.05, 0.3, p);
        factsRef.current.style.opacity = String(o);
        factsRef.current.style.pointerEvents = o > 0.3 ? "auto" : "none";
      }
      renderer.render(scene, camera);
    };
    tick();

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      offIntro();
      io.disconnect();
      sticky.removeEventListener("pointermove", onMove);
      renderer.dispose();
      photoMat.dispose();
      pointsMat.dispose();
      maskTex.dispose();
    };
  }, []);

  return (
    <section ref={sectionRef} className="hero" id="top" aria-label="Introduction">
      <div ref={stickyRef} className="hero-sticky" data-tone="light">
        <div ref={typeRef} className="hero-type">
          <p className="hero-kicker mono">
            <span className="dot" /> Backend &amp; systems · CSE @ LPU
          </p>
          <h1 className="hero-name" aria-label="Satyansh Acharya">
            <span className="line l1"><span className="split-letters"><Letters text="Satyansh" /></span></span>
            <span className="line l2"><span className="split-letters"><Letters text="Acharya" from={8} /></span></span>
          </h1>
          <p className="hero-vertical" lang="ja" aria-hidden="true">
            {site.katakana}
          </p>
        </div>
        {/* Left column, above the portrait canvas so the résumé link is clickable. */}
        <div ref={factsRef} className="hero-foot">
          <p className="hero-role">
            I build backend systems and the data structures underneath them — and sometimes things that move.
          </p>
          <ul className="hero-facts mono" aria-label="Quick facts">
            {quickFacts.map((f) => (
              <li key={f}>{f}</li>
            ))}
            <li>
              <a href={site.resume} download data-cursor="PDF">
                Résumé ↓
              </a>
            </li>
          </ul>
        </div>
        <div ref={inkRef} className="hero-ink" aria-hidden="true" />
        <div ref={outroRef} className="hero-outro" aria-hidden="true">
          <span lang="ja">夜</span>
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img ref={fallbackRef} className="hero-fallback" src="/portrait.webp" alt="Portrait of Satyansh Acharya" hidden />
        <canvas ref={canvasRef} className="hero-canvas" aria-label="Portrait of Satyansh Acharya. Move your cursor over it to scan the android underneath." role="img" />
        <div ref={hintRef} className="hero-hint mono">
          <span className="on-mouse">hover to scan me</span>
          <span className="on-touch">drag a finger to scan me</span>
        </div>
        <div className="hero-scroll mono">
          <span>scroll</span>
          <i />
        </div>
      </div>
    </section>
  );
}
