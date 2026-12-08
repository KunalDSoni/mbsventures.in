"use client";

import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { chronicle, companies, sectors, companiesInSector, facts } from "@/lib/data";
import { SplitReveal, Rise } from "@/components/ui/Motion";

/** Composition of the group by sector — proportional, interactive bars. */
export function Composition() {
  return (
    <section data-theme="light" className="bg-bone py-28 text-ink md:py-40" aria-labelledby="composition-title">
      <div className="shell grid-12 gap-y-14">
        <div className="col-span-12 lg:col-span-5">
          <p className="t-label text-ink/60">Structure</p>
          <SplitReveal id="composition-title" className="t-h1 mt-5 text-balance">
            Organised by sector, run company by company.
          </SplitReveal>
          <Rise>
            <p data-stagger className="t-lead mt-8 max-w-[28rem] text-ink/65">
              The group&apos;s {facts.count} companies sit within five sectors. Each operates as its own business, with its
              own area of operations.
            </p>
          </Rise>
        </div>
        <Rise as="ul" className="col-span-12 lg:col-span-6 lg:col-start-7">
          {sectors.map((s) => {
            const list = companiesInSector(s.id);
            const pct = (list.length / companies.length) * 100;
            return (
              <li key={s.id} data-stagger className="group border-t border-ink/12 py-6 last:border-b">
                <div className="flex items-baseline justify-between gap-4">
                  <span className="flex items-baseline gap-4">
                    <span className="t-label text-ink/60">{s.index}</span>
                    <span className="text-[1.25rem] tracking-[-0.025em]">{s.name}</span>
                  </span>
                  <span className="font-mono text-[0.85rem] text-ink/60">
                    {list.length}/{companies.length}
                  </span>
                </div>
                <div className="relative mt-4 h-2 overflow-hidden rounded-full bg-ink/[0.06]">
                  <div
                    className="absolute inset-y-0 left-0 origin-left rounded-full transition-transform duration-700 ease-[var(--ease-out-expo)] group-hover:scale-x-[1.04]"
                    style={{ width: `${pct}%`, background: s.hue }}
                  />
                </div>
                <p className="mt-3 text-[0.88rem] text-ink/60">{list.map((c) => c.short).join(" · ")}</p>
              </li>
            );
          })}
        </Rise>
      </div>
    </section>
  );
}

/** Cumulative incorporations over time, drawn on scroll. */
export function Growth() {
  const root = useRef<HTMLElement>(null);
  const W = 1000;
  const H = 420;
  const years = Array.from({ length: facts.latestYear - facts.firstYear + 1 }, (_, i) => facts.firstYear + i);
  let total = 0;
  const cum = years.map((y) => {
    total += chronicle.find((c) => c.year === y)?.companies.length ?? 0;
    return { y, n: total };
  });
  const x = (y: number) => ((y - facts.firstYear) / (facts.latestYear - facts.firstYear)) * (W - 40) + 20;
  const yy = (n: number) => H - 30 - (n / facts.count) * (H - 70);
  let d = `M ${x(cum[0].y)} ${yy(cum[0].n)}`;
  for (let i = 1; i < cum.length; i++) d += ` H ${x(cum[i].y)} V ${yy(cum[i].n)}`;

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const path = root.current!.querySelector<SVGPathElement>("[data-line]")!;
        const len = path.getTotalLength();
        gsap.set(path, { strokeDasharray: len, strokeDashoffset: len });
        gsap.to(path, {
          strokeDashoffset: 0,
          ease: "none",
          scrollTrigger: { trigger: "[data-chart]", start: "top 75%", end: "bottom 45%", scrub: 0.6 },
        });
        gsap.from("[data-dot]", {
          scale: 0,
          transformOrigin: "center",
          stagger: 0.08,
          ease: "back.out(2)",
          scrollTrigger: { trigger: "[data-chart]", start: "top 60%" },
        });
      });
      return () => mm.revert();
    },
    { scope: root }
  );

  return (
    <section ref={root} data-theme="dark" className="relative bg-ink py-28 text-white md:py-40" aria-labelledby="growth-title">
      <div className="shell">
        <div className="grid-12 gap-y-6">
          <p className="t-label col-span-12 text-white/70 md:col-span-3">Growth</p>
          <SplitReveal id="growth-title" className="t-h1 col-span-12 text-balance md:col-span-9">
            From one company in {facts.firstYear} to {facts.count} by {facts.latestYear}.
          </SplitReveal>
        </div>
        <div data-chart className="relative mt-16 md:mt-24">
          <svg
            viewBox={`0 0 ${W} ${H}`}
            className="w-full overflow-visible"
            role="img"
            aria-label={`Cumulative number of group companies by year of incorporation, from 1 in ${facts.firstYear} to ${facts.count} in ${facts.latestYear}.`}
          >
            {[0, 5, 10, facts.count].map((n) => (
              <g key={n}>
                <line x1="20" x2={W - 20} y1={yy(n)} y2={yy(n)} stroke="white" strokeOpacity=".1" />
                <text x={W - 20} y={yy(n) - 8} textAnchor="end" className="fill-white/40 font-mono text-[11px]">
                  {n}
                </text>
              </g>
            ))}
            <path data-line d={d} fill="none" stroke="#ff8a3d" strokeWidth="2" />
            {chronicle.map((c) => {
              const n = cum.find((k) => k.y === c.year)!.n;
              return (
                <g key={c.year}>
                  <circle data-dot cx={x(c.year)} cy={yy(n)} r="5" fill="#ff8a3d" />
                  <circle cx={x(c.year)} cy={yy(n)} r="11" fill="none" stroke="#ff8a3d" strokeOpacity=".35" />
                  <text x={x(c.year)} y={H} textAnchor="middle" className="fill-white/50 font-mono text-[11px]">
                    {c.year}
                  </text>
                  <text x={x(c.year)} y={yy(n) - 20} textAnchor="middle" className="fill-white font-mono text-[11px]">
                    +{c.companies.length}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      </div>
    </section>
  );
}
