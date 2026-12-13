"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { projects, type Project } from "@/data/content";
import { isWebGLAvailable } from "@/lib/util";
import Night from "@/components/Night";

const N = projects.length;
const STEP = (Math.PI * 2) / N;
const R = 3.3;
const CARD_W = 1024;
const CARD_H = 1100;

const C = {
  paper: "#efe9df",
  ink: "#141210",
  shu: "#d4462a",
  mute: "#6f675e",
};

/* ---------- Traditional Japanese patterns, drawn procedurally ---------- */

function drawPattern(g: CanvasRenderingContext2D, kind: Project["pattern"], w: number, h: number) {
  g.save();
  g.strokeStyle = C.shu;
  g.fillStyle = C.shu;
  g.lineWidth = 3;
  switch (kind) {
    case "seigaiha": {
      // Overlapping waves.
      const r = 52;
      for (let row = -1; row * (r / 2) < h + r; row++) {
        const y = row * (r / 2);
        const off = row % 2 ? r : 0;
        for (let x = -r * 2 + off; x < w + r * 2; x += r * 2) {
          g.fillStyle = C.ink;
          g.beginPath();
          g.arc(x, y + r, r, Math.PI, 0);
          g.fill();
          for (let k = 1; k <= 4; k++) {
            g.beginPath();
            g.arc(x, y + r, (r * k) / 4.2, Math.PI, 0);
            g.stroke();
          }
        }
      }
      break;
    }
    case "asanoha": {
      // Hemp-leaf: a triangle lattice with lines from each centroid to its corners.
      const s = 92;
      const hh = (s * Math.sqrt(3)) / 2;
      g.lineWidth = 2.2;
      for (let row = -1; row * hh < h + hh; row++) {
        for (let col = -2; col * s < w + s * 2; col++) {
          const x0 = col * s + (row % 2 ? s / 2 : 0);
          const y0 = row * hh;
          const tris = [
            [[x0, y0], [x0 + s, y0], [x0 + s / 2, y0 + hh]],
            [[x0 + s / 2, y0 + hh], [x0 + s, y0], [x0 + s * 1.5, y0 + hh]],
          ];
          for (const t of tris) {
            const cx = (t[0][0] + t[1][0] + t[2][0]) / 3;
            const cy = (t[0][1] + t[1][1] + t[2][1]) / 3;
            g.beginPath();
            g.moveTo(t[0][0], t[0][1]); g.lineTo(t[1][0], t[1][1]); g.lineTo(t[2][0], t[2][1]); g.closePath();
            for (const v of t) { g.moveTo(cx, cy); g.lineTo(v[0], v[1]); }
            g.stroke();
          }
        }
      }
      break;
    }
    case "ichimatsu": {
      const s = 74;
      for (let y = 0; y < h; y += s) {
        for (let x = 0; x < w; x += s) {
          if (((x + y) / s) % 2 === 0) g.fillRect(x, y, s, s);
        }
      }
      break;
    }
    case "kikko": {
      // Tortoise shell hexagons with an inner hexagon.
      const r = 56;
      const dx = r * Math.sqrt(3);
      for (let row = -1; row * r * 1.5 < h + r; row++) {
        for (let col = -1; col * dx < w + dx; col++) {
          const cx = col * dx + (row % 2 ? dx / 2 : 0);
          const cy = row * r * 1.5;
          for (const rr of [r, r * 0.68]) {
            g.beginPath();
            for (let k = 0; k < 6; k++) {
              const a = Math.PI / 6 + (k * Math.PI) / 3;
              const px = cx + Math.cos(a) * rr;
              const py = cy + Math.sin(a) * rr;
              if (k) g.lineTo(px, py); else g.moveTo(px, py);
            }
            g.closePath();
            g.stroke();
          }
        }
      }
      break;
    }
    case "same": {
      // Shark-skin: fine dots set in overlapping arcs.
      const r = 46;
      for (let row = -1; row * (r * 0.9) < h + r; row++) {
        for (let x = -r + (row % 2 ? r : 0); x < w + r; x += r * 2) {
          const cy = row * r * 0.9;
          for (let ring = 1; ring <= 4; ring++) {
            const rr = (ring / 4) * r;
            const n = ring * 7;
            for (let k = 0; k <= n; k++) {
              const a = Math.PI + (k / n) * Math.PI;
              g.beginPath();
              g.arc(x + Math.cos(a) * rr, cy + r + Math.sin(a) * rr, 2.6, 0, Math.PI * 2);
              g.fill();
            }
          }
        }
      }
      break;
    }
    case "yagasuri": {
      // Arrow-feather columns, alternating direction.
      const cw = 86, ch = 120;
      for (let col = 0; col * cw < w; col++) {
        const x = col * cw;
        for (let y = -ch + (col % 2 ? ch / 2 : 0); y < h + ch; y += ch) {
          g.beginPath();
          g.moveTo(x, y);
          g.lineTo(x + cw / 2, y + ch * 0.35);
          g.lineTo(x + cw, y);
          g.lineTo(x + cw, y + ch * 0.55);
          g.lineTo(x + cw / 2, y + ch * 0.9);
          g.lineTo(x, y + ch * 0.55);
          g.closePath();
          if (col % 2) g.fill(); else g.stroke();
        }
      }
      break;
    }
  }
  g.restore();
}

function drawCard(p: Project, i: number) {
  const c = document.createElement("canvas");
  c.width = CARD_W;
  c.height = CARD_H;
  const g = c.getContext("2d")!;

  // Washi paper with a little grain.
  g.fillStyle = C.paper;
  g.fillRect(0, 0, CARD_W, CARD_H);
  const grain = g.getImageData(0, 0, CARD_W, CARD_H);
  for (let k = 0; k < grain.data.length; k += 4) {
    const n = (Math.random() - 0.5) * 14;
    grain.data[k] += n; grain.data[k + 1] += n; grain.data[k + 2] += n;
  }
  g.putImageData(grain, 0, 0);

  // Pattern panel.
  const pad = 48;
  const ph = 560;
  g.save();
  g.beginPath();
  g.rect(pad, pad, CARD_W - pad * 2, ph);
  g.clip();
  g.fillStyle = C.ink;
  g.fillRect(pad, pad, CARD_W - pad * 2, ph);
  g.translate(pad, pad);
  g.globalAlpha = 0.9;
  drawPattern(g, p.pattern, CARD_W - pad * 2, ph);
  g.restore();

  // Kanji seal over the pattern.
  const cx = CARD_W / 2, cy = pad + ph / 2;
  g.fillStyle = C.paper;
  g.beginPath();
  g.arc(cx, cy, 150, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = C.ink;
  g.font = `700 210px "Shippori Mincho B1"`;
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillText(p.kanji, cx, cy + 8);

  // Text.
  g.textAlign = "left";
  g.textBaseline = "alphabetic";
  const tx = pad + 8;
  let y = pad + ph + 92;
  g.fillStyle = C.shu;
  g.font = `500 28px "JetBrains Mono Variable"`;
  g.fillText(`${String(i + 1).padStart(2, "0")} / ${String(N).padStart(2, "0")}`, tx, y);
  y += 98;
  g.fillStyle = C.ink;
  g.font = `700 92px "Shippori Mincho B1"`;
  g.fillText(p.title, tx, y);
  y += 66;
  g.fillStyle = C.mute;
  g.font = `450 36px "Inter Tight Variable"`;
  g.fillText(p.tagline, tx, y);

  // Tags.
  y += 92;
  let x = tx;
  g.font = `500 24px "JetBrains Mono Variable"`;
  for (const t of p.tags) {
    const w = g.measureText(t).width + 36;
    if (x + w > CARD_W - pad) break;
    g.strokeStyle = C.ink;
    g.lineWidth = 2;
    g.beginPath();
    g.roundRect(x, y - 34, w, 50, 25);
    g.stroke();
    g.fillStyle = C.ink;
    g.fillText(t, x + 18, y);
    x += w + 14;
  }
  return c;
}

export default function Carousel() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const targetRef = useRef(0);
  const [active, setActive] = useState(0);
  const sectionRef = useRef<HTMLElement>(null);

  const go = useCallback((dir: number) => {
    targetRef.current = Math.round(targetRef.current / STEP) * STEP - dir * STEP;
  }, []);

  useEffect(() => {
    const wrap = wrapRef.current!;
    const canvas = canvasRef.current!;
    if (!isWebGLAvailable()) {
      sectionRef.current?.classList.add("no-webgl");
      return;
    }
    const isMobile = window.innerWidth < 760;
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 50);

    const ring = new THREE.Group();
    scene.add(ring);
    const gap = 0.1;
    const arc = STEP - gap;
    const cardH = (R * arc * CARD_H) / CARD_W;
    const mats: THREE.MeshBasicMaterial[] = [];
    const meshes: THREE.Mesh[] = [];

    let disposed = false;
    const build = async () => {
      const kanji = projects.map((p) => p.kanji).join("");
      try {
        await Promise.all([
          document.fonts.load(`700 92px "Shippori Mincho B1"`, "AaBb" + kanji),
          document.fonts.load(`450 36px "Inter Tight Variable"`),
          document.fonts.load(`500 24px "JetBrains Mono Variable"`),
        ]);
      } catch {
        /* draw with fallbacks */
      }
      if (disposed) return;
      projects.forEach((p, i) => {
        const tex = new THREE.CanvasTexture(drawCard(p, i));
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
        const mat = new THREE.MeshBasicMaterial({ map: tex, side: THREE.FrontSide });
        const geo = new THREE.CylinderGeometry(R, R, cardH, 48, 1, true, i * STEP - arc / 2, arc);
        const mesh = new THREE.Mesh(geo, mat);
        mesh.userData.index = i;
        ring.add(mesh);
        mats.push(mat);
        meshes.push(mesh);
      });
      wrap.classList.add("is-ready");
    };
    build();

    const resize = () => {
      const w = wrap.clientWidth, h = wrap.clientHeight;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      // Keep the front card a comfortable size on any screen.
      const dist = Math.max((cardH * 1.25) / (2 * Math.tan((camera.fov * Math.PI) / 360)), (R * arc * 1.35) / (2 * Math.tan((camera.fov * Math.PI) / 360) * camera.aspect));
      camera.position.set(0, 0.15, R + dist);
      camera.lookAt(0, 0, 0);
      camera.updateProjectionMatrix();
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(wrap);

    // Drag with inertia, then settle on the nearest card.
    let rot = 0, vel = 0, dragging = false, lastX = 0, moved = 0;
    let tiltX = 0, tiltTarget = 0;
    const onDown = (e: PointerEvent) => {
      dragging = true; lastX = e.clientX; moved = 0; vel = 0;
      canvas.setPointerCapture(e.pointerId);
      wrap.classList.add("is-dragging");
    };
    const onMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      const ny = (e.clientY - rect.top) / rect.height;
      tiltTarget = ny >= 0 && ny <= 1 ? (ny - 0.5) * 0.12 : 0;
      if (!dragging) return;
      const dx = e.clientX - lastX;
      lastX = e.clientX;
      moved += Math.abs(dx);
      const d = dx * (isMobile ? 0.006 : 0.0032);
      rot += d;
      vel = d;
      targetRef.current = rot;
    };
    const ray = new THREE.Raycaster();
    const onUp = (e: PointerEvent) => {
      if (!dragging) return;
      dragging = false;
      wrap.classList.remove("is-dragging");
      if (moved < 6) {
        // A click: bring the clicked card to the front, or open it if it's already there.
        const rect = canvas.getBoundingClientRect();
        ray.setFromCamera(new THREE.Vector2(((e.clientX - rect.left) / rect.width) * 2 - 1, -((e.clientY - rect.top) / rect.height) * 2 + 1), camera);
        const hit = ray.intersectObjects(meshes)[0];
        if (hit) {
          const i = hit.object.userData.index as number;
          const front = ((Math.round(-rot / STEP) % N) + N) % N;
          if (i === front) window.open(projects[i].repo, "_blank", "noopener");
          else {
            let delta = i - front;
            if (delta > N / 2) delta -= N;
            if (delta < -N / 2) delta += N;
            targetRef.current = Math.round(rot / STEP) * STEP - delta * STEP;
          }
        }
        return;
      }
      targetRef.current = Math.round((rot + vel * 8) / STEP) * STEP;
    };
    canvas.addEventListener("pointerdown", onDown);
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);

    let visible = false;
    const io = new IntersectionObserver(([en]) => (visible = en.isIntersecting));
    io.observe(wrap);

    let raf = 0, lastActive = -1, last = performance.now();
    const tick = () => {
      raf = requestAnimationFrame(tick);
      if (!visible) return;
      const now = performance.now();
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      if (!dragging) rot += (targetRef.current - rot) * Math.min(1, dt * 6);
      tiltX += (tiltTarget - tiltX) * Math.min(1, dt * 4);
      ring.rotation.y = rot;
      ring.rotation.x = tiltX;

      const front = ((Math.round(-rot / STEP) % N) + N) % N;
      if (front !== lastActive) { lastActive = front; setActive(front); }

      // Cards dim as they turn away.
      meshes.forEach((m, i) => {
        const ang = i * STEP + rot;
        const facing = Math.cos(ang);
        const b = 0.32 + 0.68 * Math.max(0, facing) ** 1.5;
        (m.material as THREE.MeshBasicMaterial).color.setScalar(b);
      });
      renderer.render(scene, camera);
    };
    tick();

    const onKey = (e: KeyboardEvent) => {
      if (!visible) return;
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
    };
    window.addEventListener("keydown", onKey);

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      canvas.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("keydown", onKey);
      mats.forEach((m) => { m.map?.dispose(); m.dispose(); });
      meshes.forEach((m) => m.geometry.dispose());
      renderer.dispose();
    };
  }, [go]);

  const p = projects[active];
  return (
    <section ref={sectionRef} className="work" id="work" aria-label="Selected projects" data-tone="dark">
      <Night fireflies={12} lanterns={7} />
      <header className="work-head">
        <p className="mono kicker" data-reveal><span lang="ja">作品</span> — Selected work</p>
        <h2 className="section-title" data-reveal="lines"><span className="line" style={{ "--d": "0.1s" } as React.CSSProperties}><span>Things I&apos;ve built.</span></span></h2>
        <p className="work-help mono" data-reveal style={{ "--d": "0.3s" } as React.CSSProperties}>Drag to turn · click a card</p>
      </header>

      <div ref={wrapRef} className="cylinder" data-cursor="drag">
        <canvas ref={canvasRef} aria-hidden="true" />
      </div>

      <div className="work-detail" aria-live="polite">
        <div className="work-nav">
          <button type="button" onClick={() => go(-1)} aria-label="Previous project">←</button>
          <span className="mono">{String(active + 1).padStart(2, "0")} / {String(N).padStart(2, "0")}</span>
          <button type="button" onClick={() => go(1)} aria-label="Next project">→</button>
        </div>
        <div className="work-copy">
          <h3>
            <span lang="ja" className="work-kanji">{p.kanji}</span> {p.title}
          </h3>
          <p>{p.description}</p>
          <p className="work-tags mono">{p.tags.join(" · ")}</p>
        </div>
        <div className="work-actions">
          {p.demo && (
            <a className="btn btn-demo" href={p.demo} target="_blank" rel="noopener noreferrer" data-magnetic>
              Live demo <span aria-hidden="true">↗</span>
            </a>
          )}
          <a className="btn" href={p.repo} target="_blank" rel="noopener noreferrer">
            View code on GitHub <span aria-hidden="true">↗</span>
          </a>
        </div>
      </div>

      {/* Plain list for screen readers and no-WebGL browsers. */}
      <ul className="work-list">
        {projects.map((pr) => (
          <li key={pr.id}>
            <a href={pr.demo ?? pr.repo} target="_blank" rel="noopener noreferrer">{pr.title}</a> — {pr.tagline}
          </li>
        ))}
      </ul>
    </section>
  );
}
