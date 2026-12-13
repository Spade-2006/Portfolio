"use client";

import { useEffect, useRef } from "react";
import { signature } from "@/data/signature";
import { clamp, smoothstep } from "@/lib/util";

type Props = {
  /** Flip to true to start writing. */
  start: boolean;
  /** Total writing time in ms. */
  duration?: number;
  /** Show the fountain pen that does the writing. */
  pen?: boolean;
  /** Draw instantly (reduced motion). */
  instant?: boolean;
  className?: string;
  onDone?: () => void;
};

const easeInOut = (t: number) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);

/**
 * "Satyansh Acharya" in cursive, written glyph by glyph: the outline is
 * traced by a pen nib, then the ink fills in behind it.
 */
export default function Signature({ start, duration = 2400, pen = true, instant = false, className, onDone }: Props) {
  const pathRefs = useRef<(SVGPathElement | null)[]>([]);
  const penRef = useRef<SVGGElement>(null);
  const doneRef = useRef(onDone);
  useEffect(() => {
    doneRef.current = onDone;
  }, [onDone]);

  useEffect(() => {
    if (!start) return;
    const paths = pathRefs.current.filter(Boolean) as SVGPathElement[];
    const lens = paths.map((p) => p.getTotalLength());
    const total = lens.reduce((a, b) => a + b, 0);
    const starts: number[] = [];
    lens.reduce((acc, l, i) => ((starts[i] = acc), acc + l), 0);
    const penEl = penRef.current;

    const paint = (drawn: number) => {
      let current = -1;
      paths.forEach((p, i) => {
        const local = clamp((drawn - starts[i]) / lens[i]);
        p.style.strokeDashoffset = String(1 - local);
        // ink floods in shortly after the outline closes
        const fill = smoothstep(starts[i] + lens[i] * 0.7, starts[i] + lens[i] + total * 0.05, drawn);
        p.style.fillOpacity = String(fill);
        if (local > 0 && local < 1) current = i;
      });
      if (penEl && current >= 0) {
        const pt = paths[current].getPointAtLength(drawn - starts[current]);
        penEl.setAttribute("transform", `translate(${pt.x.toFixed(2)} ${pt.y.toFixed(2)})`);
        penEl.style.opacity = "1";
      }
    };

    if (instant) {
      paint(total * 1.1);
      doneRef.current?.();
      return;
    }

    let raf = 0;
    const t0 = performance.now();
    const tick = (now: number) => {
      const t = clamp((now - t0) / duration);
      paint(easeInOut(t) * total * 1.06);
      if (t < 1) raf = requestAnimationFrame(tick);
      else {
        if (penEl) penEl.classList.add("is-lifted");
        doneRef.current?.();
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [start, duration, instant]);

  return (
    <svg className={`signature ${className ?? ""}`} viewBox={signature.viewBox} role="img" aria-label="Satyansh Acharya">
      <g className="signature-ink">
        {signature.glyphs.map((d, i) => (
          <path
            key={i}
            ref={(el) => {
              pathRefs.current[i] = el;
            }}
            d={d}
            pathLength={1}
            style={{ strokeDasharray: "1 1", strokeDashoffset: 1, fillOpacity: 0 }}
          />
        ))}
      </g>
      {pen && (
        <g ref={penRef} className="signature-pen" style={{ opacity: 0 }} aria-hidden="true">
          {/* A fountain pen, nib tip at (0,0), leaning back to the right. */}
          <g transform="rotate(-38)">
            <path d="M0 0 L-4.2 -14 Q0 -17 4.2 -14 Z" fill="#d9a23a" />
            <line x1="0" y1="-2" x2="0" y2="-12" stroke="#7a5310" strokeWidth="0.8" />
            <circle cx="0" cy="-10" r="1" fill="#7a5310" />
            <rect x="-5.2" y="-24" width="10.4" height="10" rx="2" fill="#2a2522" />
            <rect x="-6" y="-74" width="12" height="51" rx="5" fill="var(--shu)" />
            <rect x="-6" y="-48" width="12" height="3" fill="#efe9df" opacity="0.85" />
            <rect x="-2.2" y="-70" width="1.6" height="22" rx="0.8" fill="#fff" opacity="0.35" />
          </g>
        </g>
      )}
    </svg>
  );
}
