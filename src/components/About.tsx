"use client";

import { Fragment, useEffect, useRef, useState } from "react";
import { about } from "@/data/content";
import { clamp } from "@/lib/util";
import Signature from "@/components/Signature";
import Night from "@/components/Night";

/** Words wrapped in *asterisks* are highlighted; a highlight can span several words. */
const markSpans = (s: string) => {
  let inside = false;
  return s.split(/\s+/).map((raw) => {
    const opens = raw.startsWith("*");
    const closes = raw.replace(/[.,—]+$/, "").endsWith("*");
    if (opens) inside = true;
    const hot = inside;
    if (closes) inside = false;
    return { w: raw.replaceAll("*", ""), hot };
  });
};


export default function About() {
  const sectionRef = useRef<HTMLElement>(null);
  const statementRef = useRef<HTMLParagraphElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const statsRef = useRef<HTMLDivElement>(null);
  const [signed, setSigned] = useState(false);
  const [instant, setInstant] = useState(false);

  // Words light up as the statement scrolls past the middle of the screen.
  useEffect(() => {
    const p = statementRef.current!;
    const words = Array.from(p.querySelectorAll<HTMLElement>(".aw"));
    let raf = 0;
    const tick = () => {
      raf = requestAnimationFrame(tick);
      const r = p.getBoundingClientRect();
      const vh = window.innerHeight;
      if (r.bottom < -50 || r.top > vh + 50) return;
      const prog = clamp((vh * 0.82 - r.top) / (r.height + vh * 0.25));
      const lit = prog * (words.length + 4);
      words.forEach((w, i) => {
        const v = clamp(lit - i, 0, 1);
        w.style.setProperty("--lit", v.toFixed(3));
      });
    };
    tick();
    return () => cancelAnimationFrame(raf);
  }, []);

  // Sign the card and count up the numbers when they come into view.
  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          io.unobserve(e.target);
          if (e.target === cardRef.current) {
            if (reduced) setInstant(true);
            setSigned(true);
          }
          if (e.target === statsRef.current) {
            e.target.querySelectorAll<HTMLElement>("[data-count]").forEach((el, i) => {
              const to = Number(el.dataset.count);
              const dec = Number(el.dataset.decimals ?? 0);
              const fmt = (v: number) =>
                v.toLocaleString("en-IN", { minimumFractionDigits: dec, maximumFractionDigits: dec }) +
                (el.dataset.suffix ?? "");
              if (reduced) {
                el.textContent = fmt(to);
                return;
              }
              const t0 = performance.now() + i * 140;
              const step = (now: number) => {
                const t = clamp((now - t0) / 1600);
                const eased = 1 - Math.pow(1 - t, 4);
                el.textContent = fmt(eased * to);
                if (t < 1) requestAnimationFrame(step);
              };
              requestAnimationFrame(step);
            });
          }
        }
      },
      { threshold: 0.45 },
    );
    if (cardRef.current) io.observe(cardRef.current);
    if (statsRef.current) io.observe(statsRef.current);
    return () => io.disconnect();
  }, []);

  // The card leans toward the cursor.
  useEffect(() => {
    const card = cardRef.current!;
    if (window.matchMedia("(hover: none)").matches) return;
    const onMove = (e: PointerEvent) => {
      const r = card.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      card.style.setProperty("--rx", `${(-y * 10).toFixed(2)}deg`);
      card.style.setProperty("--ry", `${(x * 12).toFixed(2)}deg`);
      card.style.setProperty("--gx", `${((x + 0.5) * 100).toFixed(1)}%`);
      card.style.setProperty("--gy", `${((y + 0.5) * 100).toFixed(1)}%`);
    };
    const onLeave = () => {
      card.style.setProperty("--rx", "0deg");
      card.style.setProperty("--ry", "0deg");
    };
    card.addEventListener("pointermove", onMove);
    card.addEventListener("pointerleave", onLeave);
    return () => {
      card.removeEventListener("pointermove", onMove);
      card.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  const title = markSpans(about.title);
  const statement = markSpans(about.statement);

  return (
    <section ref={sectionRef} className="about" id="about" aria-label="About me" data-tone="dark">
      <div className="about-bg" aria-hidden="true" lang="ja">私</div>
      <Night fireflies={18} />
      <div className="about-inner">
        <header className="about-head">
          <p className="mono kicker" data-reveal>
            <span lang="ja">一</span> 01 — Who am I
          </p>
          <h2 className="about-title" data-reveal="lines">
            {title.map((t, i) => (
              <Fragment key={i}>
                <span className="line" style={{ "--d": `${i * 0.05}s` } as React.CSSProperties}>
                  <span className={t.hot ? "hot" : undefined}>{t.w}</span>
                </span>{" "}
              </Fragment>
            ))}
          </h2>
        </header>

        <div className="about-grid">
          <p ref={statementRef} className="about-statement" data-calm>
            {statement.map((t, i) => (
              <Fragment key={i}>
                <span className={`aw${t.hot ? " hot" : ""}`}>{t.w}</span>{" "}
              </Fragment>
            ))}
          </p>

          <div className="about-card-wrap" data-reveal style={{ "--d": "0.15s" } as React.CSSProperties}>
            <div ref={cardRef} className="about-card">
              <div className="about-card-top mono">
                <span>身分証 · ID</span>
                <span>No. 2006</span>
              </div>
              <dl className="about-facts">
                {about.facts.map((f) => (
                  <div key={f.label} className="about-fact">
                    <dt>
                      <span className="fk" lang="ja">{f.kanji}</span>
                      <span className="mono">{f.label}</span>
                    </dt>
                    <dd>{f.value}</dd>
                  </div>
                ))}
              </dl>
              <div className="about-card-sign">
                <Signature start={signed} instant={instant} duration={1900} />
                <span className="about-card-seal" lang="ja" data-on={signed}>サ</span>
              </div>
            </div>
          </div>
        </div>

        <div ref={statsRef} className="about-stats">
          {about.stats.map((s) => (
            <div key={s.label} className="about-stat" data-reveal>
              <span className="about-num" data-count={s.n} data-decimals={s.decimals} data-suffix={s.suffix}>
                0
              </span>
              <span className="mono">{s.label}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
