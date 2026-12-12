"use client";

import { useEffect, useRef } from "react";

/** Nav text flips between ink and paper depending on what is behind it. */
export default function Nav() {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    let raf = 0;
    const check = () => {
      raf = requestAnimationFrame(check);
      const nav = ref.current;
      if (!nav) return;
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
      <a href="#top" className="nav-logo">
        <span className="seal" lang="ja" aria-hidden="true">サ</span>
        <span>Satyansh Acharya</span>
      </a>
      <ul>
        <li><a href="#path">About</a></li>
        <li><a href="#work">Work</a></li>
        <li><a href="#contact">Contact</a></li>
      </ul>
    </nav>
  );
}
