"use client";

import { useEffect, useRef } from "react";
import { site } from "@/data/content";
import { scramble } from "@/lib/scramble";
import { burstLeaves } from "@/components/SeasonFall";

const links: [string, string][] = [
  ["#about", "About"],
  ["#path", "Skills"],
  ["#work", "Work"],
  ["#contact", "Contact"],
];

/** Nav text flips between ink and paper depending on what is behind it. */
export default function Nav() {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    let raf = 0;
    let lastY = window.scrollY;
    let travel = 0;
    let frame = 0;
    const sections = links.map(([href]) => document.querySelector<HTMLElement>(href));
    const check = () => {
      raf = requestAnimationFrame(check);
      const nav = ref.current;
      if (!nav) return;

      // Tuck away while reading downwards; come back on any upward scroll.
      const y = window.scrollY;
      const dy = y - lastY;
      lastY = y;
      travel = Math.sign(dy) === Math.sign(travel) ? travel + dy : dy;
      if (y < window.innerHeight * 0.5 || travel < -24) nav.classList.remove("is-tucked");
      else if (travel > 60) nav.classList.add("is-tucked");

      // Underline the section in view (cheap enough every few frames).
      if (frame++ % 6 === 0) {
        const mid = window.innerHeight * 0.45;
        let active = -1;
        sections.forEach((s, i) => {
          if (!s) return;
          const r = s.getBoundingClientRect();
          if (r.top < mid && r.bottom > mid) active = i;
        });
        nav.querySelectorAll<HTMLElement>("ul a[data-i]").forEach((a) => a.classList.toggle("is-active", Number(a.dataset.i) === active));
      }
      const stack = document.elementsFromPoint(window.innerWidth / 2, 34);
      for (const el of stack) {
        if (nav.contains(el)) continue;
        const toned = (el as HTMLElement).closest<HTMLElement>("[data-tone]");
        if (toned) {
          const tone = toned.dataset.tone!;
          if (nav.dataset.tone !== tone) nav.dataset.tone = tone;
          break;
        }
      }
    };
    check();
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <nav ref={ref} className="nav" aria-label="Main" data-tone="light">
      <a
        href="#top"
        className="nav-logo"
        data-magnetic
        onClick={(e) => {
          const r = e.currentTarget.querySelector(".seal")!.getBoundingClientRect();
          burstLeaves(r.left + r.width / 2, r.top + r.height / 2, 18);
        }}
      >
        <span className="seal" lang="ja" aria-hidden="true">サ</span>
        <span>Satyansh Acharya</span>
      </a>
      <ul>
        {links.map(([href, label], i) => (
          <li key={href}>
            <a href={href} data-i={i} onMouseEnter={(e) => scramble(e.currentTarget.querySelector("span")!, 450)}>
              <span>{label}</span>
            </a>
          </li>
        ))}
        <li>
          <a className="nav-resume" href={site.resume} download data-magnetic data-cursor="PDF">
            Résumé <span aria-hidden="true">↓</span>
          </a>
        </li>
      </ul>
    </nav>
  );
}
