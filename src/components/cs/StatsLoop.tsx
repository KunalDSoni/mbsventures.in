"use client";

import { useRef } from "react";
import { gsap, ScrollTrigger, bp } from "@/lib/gsap";
import { useSectionAnim } from "./useSectionAnim";
import { companies, sectors, facts } from "@/lib/data";
import { LoopGlyph } from "./Art";

/** Every figure is derived from the incorporation register in lib/data.ts. */
const items = [
  { value: String(facts.count), label: "operating companies" },
  { value: String(sectors.length), label: "sectors" },
  { value: String(facts.firstYear), label: "first incorporation" },
  { value: "3", label: "countries of operation" },
  { value: String(companies.filter((c) => c.regions === "Pan India").length), label: "pan-India companies" },
  { value: `${facts.latestYear - facts.firstYear} yrs`, label: "of building companies" },
  { value: String(companies.filter((c) => c.year === facts.latestYear).length), label: `incorporated in ${facts.latestYear}` },
];

/**
 * Reference ("statistics-loop"): on load the strip rises y 20→0 / opacity 0→1
 * (gsap defaults: .5s power1.out). Two identical lists translate −50% in a 24s
 * linear infinite CSS loop whose play-state only runs while the strip is in view.
 * Each glyph starts its own animation the first time it is 50% visible.
 */
export function StatsLoop() {
  const root = useRef<HTMLDivElement>(null);

  useSectionAnim(
    root,
    ({ vw, reduced }) => {
      const el = root.current!;
      if (reduced) {
        gsap.set(el, { y: 0, opacity: 1 });
        el.classList.add("active");
        el.querySelectorAll(".cs-stats__item").forEach((i) => i.classList.add("is-on"));
        return;
      }
      gsap.to(el, { y: 0, opacity: 1, duration: 0.5, ease: "power1.out", delay: vw > bp.small || vw <= bp.xsmall ? 0 : 2.5 });
      ScrollTrigger.create({
        trigger: el,
        onToggle: ({ isActive }) => el.classList.toggle("active", isActive),
      });
      const io = new IntersectionObserver(
        (entries) =>
          entries.forEach((e) => {
            if (e.isIntersecting) {
              e.target.classList.add("is-on");
              io.unobserve(e.target);
            }
          }),
        { threshold: 0.5 }
      );
      el.querySelectorAll(".cs-stats__item").forEach((i) => io.observe(i));
      return () => io.disconnect();
    },
    () => gsap.set(root.current, { y: 20, opacity: 0 })
  );

  return (
    <div ref={root} id="metrics" className="cs-stats" data-theme="light" role="region" tabIndex={0} aria-label="MBS Ventures in figures">
      <div className="cs-stats__track">
        {[0, 1].map((copy) => (
          <ul key={copy} className="cs-stats__list" aria-hidden={copy === 1 || undefined}>
            {items.map((it, i) => (
              <li key={it.label} className="cs-stats__item">
                <LoopGlyph variant={i} />
                <div>
                  <p className="cs-stats__value">{it.value}</p>
                  <p className="cs-stats__label">{it.label}</p>
                </div>
              </li>
            ))}
          </ul>
        ))}
      </div>
    </div>
  );
}
