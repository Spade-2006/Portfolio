"use client";

import { Fragment, useEffect, useRef } from "react";
import * as THREE from "three";
import { chapters } from "@/data/content";
import { sectionProgress, smoothstep, clamp, isWebGLAvailable } from "@/lib/util";
import { scramble } from "@/lib/scramble";
import { isLite } from "@/lib/intro";

const GATE_SPACING = 1.45;
const START_Z = -3;

/** The path winds gently so the corridor of gates bends out of sight. */
const pathX = (z: number) => Math.sin(z * 0.045) * 3.2 + Math.sin(z * 0.017 + 1.3) * 2.4;

/** Each chapter owns an equal slice of the scroll, with small gaps between. */
const GAP = 0.03;
const SPAN = (0.94 - GAP * (chapters.length - 1)) / chapters.length;
const WINDOWS: [number, number][] = chapters.map((_, i) => {
  const a = 0.03 + i * (SPAN + GAP);
  return [a, a + SPAN];
});

function glowTexture(inner: string, outer: string) {
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const g = c.getContext("2d")!;
  const grd = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  grd.addColorStop(0, inner);
  grd.addColorStop(0.25, inner);
  grd.addColorStop(1, outer);
  g.fillStyle = grd;
  g.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function petalTexture() {
  const c = document.createElement("canvas");
  c.width = c.height = 64;
  const g = c.getContext("2d")!;
  g.translate(32, 32);
  g.rotate(-0.6);
  g.fillStyle = "#fff";
  g.beginPath();
  g.moveTo(0, -26);
  g.bezierCurveTo(18, -14, 16, 16, 0, 26);
  g.bezierCurveTo(-16, 16, -18, -14, 0, -26);
  g.fill();
  const t = new THREE.CanvasTexture(c);
  return t;
}

export default function Flyover() {
  const sectionRef = useRef<HTMLElement>(null);
  const stickyRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const chapterRefs = useRef<(HTMLDivElement | null)[]>([]);
  const railRefs = useRef<(HTMLLIElement | null)[]>([]);
  const railFillRef = useRef<HTMLDivElement>(null);
  const introRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const section = sectionRef.current!;
    const sticky = stickyRef.current!;
    const canvas = canvasRef.current!;

    // Text overlays work even without WebGL.
    let raf = 0;
    const updateOverlay = (p: number) => {
      WINDOWS.forEach(([a, b], i) => {
        const el = chapterRefs.current[i];
        if (!el) return;
        const fade = 0.035;
        const o = smoothstep(a, a + fade, p) * (1 - smoothstep(b - fade, b, p));
        el.style.opacity = String(o);
        el.style.transform = `translate3d(0, ${(1 - o) * (p < a + fade ? 28 : -28)}px, 0)`;
        el.style.pointerEvents = o > 0.5 ? "auto" : "none";
        // Entering a chapter replays its entrance (words, chips, cards, decode).
        const active = o > 0.3;
        if (active !== el.classList.contains("is-active")) {
          el.classList.toggle("is-active", active);
          if (active) el.querySelectorAll<HTMLElement>("[data-scramble]").forEach((t, k) => scramble(t, 600 + k * 60));
        }
        railRefs.current[i]?.classList.toggle("is-active", p >= a && p < b + 0.03);
      });
      if (railFillRef.current) railFillRef.current.style.transform = `scaleY(${p})`;
      if (introRef.current) introRef.current.style.opacity = String(1 - smoothstep(0.0, 0.03, p));
    };

    if (!isWebGLAvailable()) {
      const loop = () => {
        raf = requestAnimationFrame(loop);
        updateOverlay(sectionProgress(section));
      };
      loop();
      return () => cancelAnimationFrame(raf);
    }

    const isMobile = window.innerWidth < 760;
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: !isMobile, powerPreference: "high-performance" });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isLite() ? 1 : isMobile ? 1.5 : 1.75));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.95;
    renderer.outputColorSpace = THREE.SRGBColorSpace;

    const INK = new THREE.Color("#0d0c0b");
    const scene = new THREE.Scene();
    scene.background = INK;
    scene.fog = new THREE.FogExp2(INK, 0.055);

    const camera = new THREE.PerspectiveCamera(58, 1, 0.1, 200);

    const GATES = isMobile ? 46 : 64;
    const END_Z = START_Z - (GATES - 1) * GATE_SPACING;

    // ---- Torii gates (instanced, one mesh per part) ----
    const shu = new THREE.MeshStandardMaterial({ color: "#c8361d", roughness: 0.55, metalness: 0.0, emissive: "#3a0a02", emissiveIntensity: 0.35 });
    const kuro = new THREE.MeshStandardMaterial({ color: "#151210", roughness: 0.85 });

    type Part = { geo: THREE.BufferGeometry; mat: THREE.Material; offsets: THREE.Vector3[] };
    const W = 1.25; // half-width between pillars
    const parts: Part[] = [
      { geo: new THREE.CylinderGeometry(0.11, 0.13, 3.0, 14), mat: shu, offsets: [new THREE.Vector3(-W, 1.5, 0), new THREE.Vector3(W, 1.5, 0)] },
      { geo: new THREE.CylinderGeometry(0.16, 0.17, 0.34, 14), mat: kuro, offsets: [new THREE.Vector3(-W, 0.17, 0), new THREE.Vector3(W, 0.17, 0)] },
      { geo: new THREE.BoxGeometry(2.95, 0.13, 0.13), mat: shu, offsets: [new THREE.Vector3(0, 2.32, 0)] },
      { geo: new THREE.BoxGeometry(3.55, 0.2, 0.3), mat: shu, offsets: [new THREE.Vector3(0, 2.94, 0)] },
      { geo: new THREE.BoxGeometry(3.85, 0.11, 0.36), mat: kuro, offsets: [new THREE.Vector3(0, 3.09, 0)] },
      { geo: new THREE.BoxGeometry(0.16, 0.5, 0.1), mat: kuro, offsets: [new THREE.Vector3(0, 2.63, 0)] },
    ];
    // Slightly upturned ends of the top beam.
    {
      const g = parts[4].geo as THREE.BoxGeometry;
      const pos = g.getAttribute("position") as THREE.BufferAttribute;
      for (let i = 0; i < pos.count; i++) {
        const x = pos.getX(i);
        pos.setY(i, pos.getY(i) + Math.pow(Math.abs(x) / 1.925, 3) * 0.16);
      }
      g.computeVertexNormals();
    }

    const gateMatrices: THREE.Matrix4[] = [];
    for (let i = 0; i < GATES; i++) {
      const z = START_Z - i * GATE_SPACING;
      const x = pathX(z);
      const yaw = Math.atan2(pathX(z - 0.5) - pathX(z + 0.5), -1) + Math.PI;
      const m = new THREE.Matrix4().compose(
        new THREE.Vector3(x, 0, z),
        new THREE.Quaternion().setFromEuler(new THREE.Euler(0, yaw, 0)),
        new THREE.Vector3(1, 1, 1),
      );
      gateMatrices.push(m);
    }
    const tmp = new THREE.Matrix4();
    for (const part of parts) {
      const mesh = new THREE.InstancedMesh(part.geo, part.mat, GATES * part.offsets.length);
      let k = 0;
      for (const gm of gateMatrices) {
        for (const off of part.offsets) {
          tmp.makeTranslation(off.x, off.y, off.z);
          mesh.setMatrixAt(k++, gm.clone().multiply(tmp));
        }
      }
      mesh.instanceMatrix.needsUpdate = true;
      scene.add(mesh);
    }

    // ---- Ground and stone path ----
    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(200, 200),
      new THREE.MeshStandardMaterial({ color: "#0f0e0d", roughness: 1 }),
    );
    ground.rotation.x = -Math.PI / 2;
    ground.position.z = -60;
    scene.add(ground);

    {
      const segs = 260;
      const len = Math.abs(END_Z) + 30;
      const verts: number[] = [];
      const cols: number[] = [];
      const idx: number[] = [];
      for (let i = 0; i <= segs; i++) {
        const z = 6 - (i / segs) * len;
        const x = pathX(z);
        const shade = 0.12 + ((i % 3) === 0 ? 0.015 : 0) + Math.random() * 0.02;
        for (const s of [-1, 1]) {
          verts.push(x + s * 0.95, 0.005, z);
          cols.push(shade * 1.05, shade, shade * 0.95);
        }
        if (i < segs) {
          const a = i * 2;
          idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
        }
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute("position", new THREE.Float32BufferAttribute(verts, 3));
      g.setAttribute("color", new THREE.Float32BufferAttribute(cols, 3));
      g.setIndex(idx);
      g.computeVertexNormals();
      scene.add(new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95 })));
    }

    // ---- Lights ----
    scene.add(new THREE.HemisphereLight("#4a3a52", "#0d0c0b", 0.55));
    const moon = new THREE.DirectionalLight("#9fb0ff", 0.5);
    moon.position.set(-6, 12, 4);
    scene.add(moon);
    const lantern = new THREE.PointLight("#ffb070", 11, 12, 1.5);
    scene.add(lantern);

    // ---- Stone-lantern glows along the path ----
    {
      const pos: number[] = [];
      for (let i = 2; i < GATES; i += 5) {
        const z = START_Z - i * GATE_SPACING - GATE_SPACING / 2;
        const side = i % 2 === 0 ? 1 : -1;
        pos.push(pathX(z) + side * 1.85, 0.75, z);
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
      const m = new THREE.PointsMaterial({
        size: 1.6,
        map: glowTexture("rgba(255,190,120,1)", "rgba(255,120,40,0)"),
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        fog: true,
      });
      scene.add(new THREE.Points(g, m));

      // Small lantern bodies under each glow.
      const body = new THREE.InstancedMesh(new THREE.BoxGeometry(0.28, 0.7, 0.28), kuro, pos.length / 3);
      for (let i = 0; i < pos.length / 3; i++) {
        tmp.makeTranslation(pos[i * 3], 0.35, pos[i * 3 + 2]);
        body.setMatrixAt(i, tmp);
      }
      scene.add(body);
    }

    // ---- The red sun waiting at the end of the corridor ----
    const sunMat = new THREE.SpriteMaterial({
      map: glowTexture("rgba(214,70,42,1)", "rgba(214,70,42,0)"),
      fog: false,
      depthWrite: false,
      transparent: true,
    });
    const sun = new THREE.Sprite(sunMat);
    sun.scale.set(30, 30, 1);
    sun.position.set(pathX(END_Z - 40), 9, END_Z - 40);
    scene.add(sun);

    // ---- Falling petals around the camera ----
    const PETALS = Math.round((isMobile ? 260 : 520) * (isLite() ? 0.45 : 1));
    const petalPos = new Float32Array(PETALS * 3);
    const petalSeed = new Float32Array(PETALS);
    for (let i = 0; i < PETALS; i++) {
      petalPos[i * 3] = (Math.random() - 0.5) * 10;
      petalPos[i * 3 + 1] = Math.random() * 5;
      petalPos[i * 3 + 2] = -Math.random() * 18;
      petalSeed[i] = Math.random();
    }
    const petalGeo = new THREE.BufferGeometry();
    petalGeo.setAttribute("position", new THREE.BufferAttribute(petalPos, 3));
    const petalMat = new THREE.PointsMaterial({
      size: 0.09,
      map: petalTexture(),
      color: "#f2b8b8",
      transparent: true,
      depthWrite: false,
      alphaTest: 0.2,
    });
    const petals = new THREE.Points(petalGeo, petalMat);
    petals.frustumCulled = false;
    scene.add(petals);

    // ---- Layout and interaction ----
    let portrait = false;
    const resize = () => {
      const w = sticky.clientWidth, h = sticky.clientHeight;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      portrait = w / h < 0.8;
      camera.fov = portrait ? 66 : 58;
      camera.updateProjectionMatrix();
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(sticky);

    let tx = 0, ty = 0, ax = 0, ay = 0;
    const onMove = (e: PointerEvent) => {
      tx = (e.clientX / window.innerWidth) * 2 - 1;
      ty = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("pointermove", onMove);

    let visible = false;
    const io = new IntersectionObserver(([en]) => (visible = en.isIntersecting), { rootMargin: "100px" });
    io.observe(section);

    let ps = 0;
    let last = performance.now();
    const lookTarget = new THREE.Vector3();
    const tick = () => {
      raf = requestAnimationFrame(tick);
      const now = performance.now();
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      const p = sectionProgress(section);
      updateOverlay(p);
      if (!visible) return;

      ps += (p - ps) * Math.min(1, dt * 5);
      ax += (tx - ax) * Math.min(1, dt * 3);
      ay += (ty - ay) * Math.min(1, dt * 3);

      const ease = ps < 0.5 ? 2 * ps * ps : 1 - Math.pow(-2 * ps + 2, 2) / 2;
      const travel = 0.35 * ps + 0.65 * ease;
      const z = 4 + (END_Z - 2 - 4) * travel;
      const bob = Math.sin(now * 0.0011) * 0.04;
      const camY = portrait ? 1.15 : 1.55;
      camera.position.set(pathX(z) + ax * 0.25, camY + bob - ay * 0.12, z);
      const lz = z - 5;
      lookTarget.set(pathX(lz) + ax * 0.6, (portrait ? 1.05 : 1.75) - ay * 0.3, lz);
      camera.lookAt(lookTarget);
      lantern.position.set(pathX(z - 2.4), 1.35, z - 2.4);

      // Petals drift down and sideways; recycle them around the camera.
      const t = now * 0.001;
      for (let i = 0; i < PETALS; i++) {
        const s = petalSeed[i];
        let px = petalPos[i * 3], py = petalPos[i * 3 + 1], pz = petalPos[i * 3 + 2];
        py -= dt * (0.25 + s * 0.35);
        px += dt * (0.25 + Math.sin(t * (0.6 + s) + s * 20) * 0.35);
        pz += dt * Math.cos(t * 0.5 + s * 10) * 0.2;
        if (py < 0) py += 5;
        const relZ = pz - z;
        if (relZ > 2) pz -= 20;
        if (relZ < -18) pz += 20;
        const cx = pathX(pz);
        if (px - cx > 5) px -= 10;
        if (px - cx < -5) px += 10;
        petalPos[i * 3] = px; petalPos[i * 3 + 1] = py; petalPos[i * 3 + 2] = pz;
      }
      petalGeo.attributes.position.needsUpdate = true;

      sunMat.opacity = 0.55 + clamp(ps) * 0.45;
      renderer.render(scene, camera);
    };
    tick();

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      window.removeEventListener("pointermove", onMove);
      renderer.dispose();
      scene.traverse((o) => {
        const m = o as THREE.Mesh;
        m.geometry?.dispose?.();
      });
    };
  }, []);

  return (
    <section ref={sectionRef} className="flyover" id="path" aria-label="Skills, experience and education">
      <div ref={stickyRef} className="flyover-sticky" data-tone="dark">
        <canvas ref={canvasRef} className="flyover-canvas" aria-hidden="true" />
        <div className="flyover-vignette" aria-hidden="true" />

        <div ref={introRef} className="flyover-intro">
          <p className="mono">千本鳥居 · walk the path</p>
        </div>

        <div className="chapters">
          {chapters.map((c, i) => {
            // running index so chips cascade across groups
            const chipStart = (gi: number) => c.groups!.slice(0, gi).reduce((a, g) => a + g.items.length, 0);
            return (
              <div
                key={c.label}
                className={`chapter${c.groups ? " has-skills" : ""}${c.entries ? " has-timeline" : ""}`}
                data-calm
                ref={(el) => { chapterRefs.current[i] = el; }}
              >
                <span className="chapter-kanji" lang="ja" aria-hidden="true">{c.kanji}</span>
                <div className="chapter-head">
                  <span className="chapter-numeral" lang="ja">{c.numeral}</span>
                  {/* About is chapter 01 on its own, so these start at 02. */}
                  <span className="chapter-label mono" data-scramble>{`${String(i + 2).padStart(2, "0")} — ${c.label}`}</span>
                </div>
                <h2 className="chapter-title" aria-label={c.title}>
                  {c.title.split(" ").map((w, k) => (
                    <Fragment key={k}>
                      <span className="cw" aria-hidden="true" style={{ "--i": k } as React.CSSProperties}>
                        <span>{w}</span>
                      </span>{" "}
                    </Fragment>
                  ))}
                </h2>
                {c.body && <p className="chapter-body">{c.body}</p>}
                {c.groups && (
                  <dl className="skill-groups">
                    {c.groups.map((g, gi) => (
                      <div key={g.name} className="skill-group" style={{ "--g": gi } as React.CSSProperties}>
                        <dt className="mono" data-scramble>{g.name}</dt>
                        <dd>
                          {g.items.map((it, k) => (
                            <span key={it} className="chip" style={{ "--i": chipStart(gi) + k } as React.CSSProperties}>
                              <span>{it}</span>
                            </span>
                          ))}
                        </dd>
                      </div>
                    ))}
                  </dl>
                )}
                {c.entries && (
                  <ol className="timeline">
                    {c.entries.map((e, ei) => (
                      <li
                        key={e.title}
                        className={`entry${e.points.length ? "" : " is-compact"}`}
                        style={{ "--e": ei } as React.CSSProperties}
                      >
                        <span className="entry-when mono">{e.when}</span>
                        <span className="entry-dot" aria-hidden="true" />
                        <div className="entry-card">
                          {e.stamp && <span className="entry-stamp" lang="ja" aria-hidden="true">{e.stamp}</span>}
                          <div className="entry-top">
                            <h3 data-scramble>{e.title}</h3>
                            {e.badge && <span className="entry-badge mono">{e.badge}</span>}
                          </div>
                          <p className="entry-where mono">
                            {e.where}
                            {e.place && <span className="entry-place"> · {e.place}</span>}
                          </p>
                          {e.points.length > 0 && (
                            <ul>
                              {e.points.map((pt, k) => (
                                <li key={pt} style={{ "--i": k } as React.CSSProperties}>{pt}</li>
                              ))}
                            </ul>
                          )}
                        </div>
                      </li>
                    ))}
                  </ol>
                )}
                {c.extras && (
                  <div className="chapter-extras">
                    <span className="mono" data-scramble>{c.extras.name}</span>
                    <div>
                      {c.extras.items.map((it, k) => (
                        <span key={it} className="chip" style={{ "--i": c.entries!.length * 3 + k } as React.CSSProperties}>
                          <span>{it}</span>
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <aside className="rail" aria-hidden="true">
          <div className="rail-track"><div ref={railFillRef} className="rail-fill" /></div>
          <ol>
            {chapters.map((c, i) => (
              <li key={c.label} ref={(el) => { railRefs.current[i] = el; }} lang="ja">{c.numeral}</li>
            ))}
          </ol>
        </aside>
      </div>
    </section>
  );
}
