"use client";

import { useEffect, useRef, useState } from "react";
import { clamp } from "@/lib/util";

/** Publishes how far the contact section has scrolled into view as --p (0..1). */
export function ContactProgress() {
  useEffect(() => {
    const section = document.getElementById("contact");
    if (!section) return;
    let raf = 0;
    const tick = () => {
      raf = requestAnimationFrame(tick);
      const r = section.getBoundingClientRect();
      const vh = window.innerHeight;
      if (r.top > vh) return;
      const p = clamp((vh - r.top) / Math.min(r.height, vh * 1.4));
      section.style.setProperty("--p", p.toFixed(3));
    };
    tick();
    return () => cancelAnimationFrame(raf);
  }, []);
  return null;
}

/** The email address, a copy button with a toast, and a paper plane that takes off on hover. */
export function MailLine({ email }: { email: string }) {
  const [copied, setCopied] = useState(false);
  const timer = useRef(0);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(email);
    } catch {
      // Clipboard API blocked (insecure context, permissions): use the old way.
      const ta = document.createElement("textarea");
      ta.value = email;
      ta.setAttribute("readonly", "");
      ta.style.cssText = "position:fixed;opacity:0;pointer-events:none";
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand("copy");
      ta.remove();
      if (!ok) return;
    }
    setCopied(true);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setCopied(false), 1800);
  };
  useEffect(() => () => window.clearTimeout(timer.current), []);

  return (
    <div className="mail-line">
      <a className="contact-mail" href={`mailto:${email}`} data-cursor="write">
        <span>{email}</span>
        <svg className="mail-plane" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M2 11.5 22 3l-6.5 18-4-7.5L2 11.5Z" fill="currentColor" />
          <path d="M11.5 13.5 22 3" stroke="var(--paper)" strokeWidth="1.2" />
        </svg>
      </a>
      <button type="button" className={`mail-copy mono${copied ? " is-copied" : ""}`} onClick={copy} data-magnetic>
        <span className="mail-copy-a">copy</span>
        <span className="mail-copy-b">copied ✓</span>
      </button>
    </div>
  );
}
