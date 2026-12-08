"use client";

import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";

/**
 * A monumental "M" scales until its stem swallows the viewport,
 * carrying the reader from the light act into the dark one.
 */
export function LetterZoom() {
  const root = useRef<HTMLElement>(null);
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const tl = gsap.timeline({
          scrollTrigger: { trigger: root.current, start: "top top", end: "bottom bottom", scrub: 0.5 },
        });
        tl.fromTo("[data-letter]", { scale: 1 }, { scale: 70, ease: "power3.in", duration: 1 })
          .to("[data-zoom-bg]", { backgroundColor: "#070a24", duration: 0.25, ease: "none" }, 0.72)
          .fromTo("[data-zoom-caption]", { autoAlpha: 1 }, { autoAlpha: 0, duration: 0.2 }, 0);
      });
      return () => mm.revert();
    },
    { scope: root }
  );

  return (
    <section ref={root} data-theme="light" className="relative h-[180vh] motion-reduce:hidden" aria-hidden="true">
      <div data-zoom-bg className="sticky top-0 grid h-[100svh] place-items-center overflow-hidden bg-mist">
        <span
          data-letter
          className="block select-none text-[min(78vw,70vh)] font-medium leading-none tracking-[-0.06em] text-ink will-change-transform"
          style={{ transformOrigin: "17.5% 55%" }}
        >
          M
        </span>
        <p data-zoom-caption className="t-label absolute bottom-10 left-1/2 -translate-x-1/2 text-ink/60">
          The portfolio
        </p>
      </div>
    </section>
  );
}
