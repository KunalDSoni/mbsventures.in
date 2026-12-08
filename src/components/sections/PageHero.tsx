"use client";

import { useId, useRef, type ReactNode } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { companiesByYear, sectorById, facts } from "@/lib/data";
import { SplitReveal, Rise, onReady } from "@/components/ui/Motion";

/** Interior page hero: monumental title over a rising field of 13 glass bars. */
export function PageHero({
  eyebrow,
  title,
  intro,
  aside,
}: {
  eyebrow: string;
  title: ReactNode;
  intro: ReactNode;
  aside?: ReactNode;
}) {
  const root = useRef<HTMLElement>(null);
  const g = `ph${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const bars = gsap.utils.toArray<SVGGElement>("[data-bar]");
        gsap.set(bars, { scaleY: 0, transformOrigin: "50% 100%" });
        const off = onReady(() =>
          gsap.to(bars, { scaleY: 1, duration: 1.6, stagger: 0.045, ease: "expo.out", delay: 0.2 })
        );
        gsap.to("[data-bars]", {
          yPercent: 18,
          ease: "none",
          scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: true },
        });
        return () => off();
      });
      return () => mm.revert();
    },
    { scope: root }
  );

  return (
    <section
      ref={root}
      data-theme="dark"
      className="relative overflow-hidden bg-ultra text-white"
      aria-labelledby="page-title"
    >
      <div className="absolute inset-0 bg-[radial-gradient(80%_70%_at_80%_10%,#4a52ff_0%,#2b30d9_40%,#14177a_100%)]" />
      <svg
        data-bars
        viewBox="0 0 600 500"
        preserveAspectRatio="xMaxYMax meet"
        className="absolute bottom-0 right-0 h-[78%] w-auto max-w-[70%] opacity-90"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={g} x1="0" x2="1" y1="0" y2="1">
            <stop offset="0" stopColor="#ffffff" stopOpacity=".55" />
            <stop offset=".5" stopColor="#9aa1ff" stopOpacity=".18" />
            <stop offset="1" stopColor="#2b30d9" stopOpacity="0" />
          </linearGradient>
        </defs>
        {companiesByYear.map((c, i) => {
          const h = 140 + ((c.year - facts.firstYear) / (facts.latestYear - facts.firstYear)) * 330;
          const x = 40 + i * 42;
          return (
            <g key={c.slug} data-bar>
              <rect x={x} y={500 - h} width="30" height={h} fill={`url(#${g})`} />
              <rect x={x} y={500 - h} width="30" height="2" fill={sectorById[c.sector].hue} />
              <rect x={x + 29} y={500 - h} width="1" height={h} fill="#fff" opacity=".35" />
            </g>
          );
        })}
      </svg>
      <div className="shell relative flex min-h-[86svh] flex-col justify-end pb-16 pt-40 md:min-h-[92svh] md:pb-20">
        <Rise trigger="load" delay={0.3}>
          <p className="t-label text-white/70">{eyebrow}</p>
        </Rise>
        <SplitReveal as="h1" id="page-title" trigger="load" className="t-display mt-6 max-w-[14ch]">
          {title}
        </SplitReveal>
        <div className="grid-12 mt-12 gap-y-8">
          <Rise trigger="load" delay={0.55} className="col-span-12 md:col-span-6 lg:col-span-5">
            <div className="t-lead text-white/80">{intro}</div>
          </Rise>
          {aside && (
            <Rise trigger="load" delay={0.7} className="col-span-12 md:col-span-5 md:col-start-8 lg:col-span-4 lg:col-start-9">
              {aside}
            </Rise>
          )}
        </div>
      </div>
    </section>
  );
}
