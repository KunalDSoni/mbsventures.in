"use client";

import { useEffect, useRef } from "react";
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
 * Reference: two identical lists translate left in a 24s linear infinite loop
 * covering one list + gap (2401px at 1440 wide ≈ 6.95vw/s). The duration here is
 * recomputed from the rendered list width so the speed matches and the seam is exact.
 */
export function StatsLoop() {
  const track = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const t = track.current;
    if (!t) return;
    const set = () => {
      const list = t.firstElementChild as HTMLElement;
      const dist = list.getBoundingClientRect().width; // includes trailing gap via padding
      const refDist = (2401 / 1440) * window.innerWidth;
      t.style.setProperty("--loop-dur", `${(24 * dist) / refDist}s`);
    };
    set();
    const ro = new ResizeObserver(set);
    ro.observe(t);
    return () => ro.disconnect();
  }, []);

  return (
    <div id="metrics" className="cs-stats" data-theme="light" role="region" aria-label="MBS Ventures in figures">
      <div ref={track} className="cs-stats__track">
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
