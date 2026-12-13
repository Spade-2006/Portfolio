"use client";

import { useEffect } from "react";

/** Adds `is-in` to every [data-reveal] element the first time it scrolls into view. */
export default function Reveal() {
  useEffect(() => {
    const make = (rootMargin: string) =>
      new IntersectionObserver(
        (entries, io) => {
          for (const e of entries) {
            if (e.isIntersecting) {
              e.target.classList.add("is-in");
              io.unobserve(e.target);
            }
          }
        },
        { rootMargin, threshold: 0.15 },
      );
    // Most things wait until they're a little way up the screen; things in the
    // footer can never get that far, so they reveal as soon as they're visible.
    const body = make("0px 0px -12% 0px");
    const edge = make("0px");
    document.querySelectorAll<HTMLElement>("[data-reveal]").forEach((el) =>
      (el.closest("footer") ? edge : body).observe(el),
    );
    return () => {
      body.disconnect();
      edge.disconnect();
    };
  }, []);
  return null;
}
