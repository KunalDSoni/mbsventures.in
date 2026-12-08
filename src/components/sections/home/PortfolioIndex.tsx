"use client";

import { useRef, useState } from "react";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { companiesByYear, sectorById } from "@/lib/data";
import { PillButton } from "@/components/ui/Button";

/** Each company lights up as it crosses the centre of the viewport. */
export function PortfolioIndex() {
  const root = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);
  const c = companiesByYear[active];
  const s = sectorById[c.sector];

  useGSAP(
    () => {
      const rows = gsap.utils.toArray<HTMLElement>("[data-row]");
      rows.forEach((row, i) => {
        ScrollTrigger.create({
          trigger: row,
          start: "top 55%",
          end: "bottom 55%",
          onToggle: (self) => self.isActive && setActive(i),
        });
      });
    },
    { scope: root }
  );

  return (
    <section
      ref={root}
      data-theme="dark"
      className="relative bg-ink pb-32 pt-24 text-white md:pb-48 md:pt-10"
      aria-labelledby="index-title"
    >
      <div className="shell grid-12 gap-y-10">
        <div className="col-span-12 md:col-span-4">
          <div className="md:sticky md:top-[calc(50svh-9rem)]">
            <p className="t-label text-white/70">Portfolio index</p>
            <h2 id="index-title" className="t-h2 mt-5">
              In order of incorporation
            </h2>
            <div className="mt-10 hidden rounded-[20px] border border-white/12 p-6 md:block" aria-live="polite">
              <div className="flex items-center justify-between">
                <span className="t-label text-white/70">{String(active + 1).padStart(2, "0")} / {companiesByYear.length}</span>
                <span className="flex items-center gap-2 text-[0.82rem] text-white/70">
                  <span className="h-2 w-2 rounded-full" style={{ background: s.hue }} />
                  {s.name}
                </span>
              </div>
              <p className="mt-8 text-[1.2rem] leading-snug tracking-[-0.02em]">{c.name}</p>
              <dl className="mt-6 grid grid-cols-2 gap-4 text-[0.88rem]">
                <div>
                  <dt className="t-label text-white/70">Business</dt>
                  <dd className="mt-1.5 text-white/85">{c.business}</dd>
                </div>
                <div>
                  <dt className="t-label text-white/70">Incorporated</dt>
                  <dd className="mt-1.5 font-mono text-white/85">{c.year}</dd>
                </div>
                <div className="col-span-2">
                  <dt className="t-label text-white/70">Area of operations</dt>
                  <dd className="mt-1.5 text-white/85">{c.regions}</dd>
                </div>
              </dl>
            </div>
            <div className="mt-8 hidden md:block">
              <PillButton href="/portfolio" variant="light">
                Full portfolio
              </PillButton>
            </div>
          </div>
        </div>

        <ol className="col-span-12 md:col-span-8">
          {companiesByYear.map((co, i) => {
            const on = i === active;
            return (
              <li key={co.slug} data-row className="py-2 md:py-3">
                <div className="flex items-baseline gap-4 md:gap-6">
                  <span
                    className={`w-12 shrink-0 font-mono text-[0.78rem] transition-colors duration-500 ${on ? "text-saffron" : "text-white/70"}`}
                  >
                    {co.year}
                  </span>
                  <span
                    className={`text-[clamp(1.9rem,4.6vw,4.6rem)] font-medium leading-[1.02] tracking-[-0.045em] transition-[color,opacity] duration-500 ${
                      on ? "text-white" : "text-white/70"
                    }`}
                  >
                    {co.short}
                  </span>
                </div>
                <p
                  className={`ml-16 mt-1 text-[0.9rem] text-white/70 transition-opacity duration-500 md:hidden ${on ? "opacity-100" : "opacity-0"}`}
                >
                  {co.business} · {co.regions}
                </p>
              </li>
            );
          })}
        </ol>
        <div className="col-span-12 md:hidden">
          <PillButton href="/portfolio" variant="light">
            Full portfolio
          </PillButton>
        </div>
      </div>
    </section>
  );
}
