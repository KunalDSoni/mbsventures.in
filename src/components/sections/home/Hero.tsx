"use client";

import dynamic from "next/dynamic";
import { ArrowDown } from "lucide-react";
import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { stats, facts } from "@/lib/data";
import { SplitReveal, Rise, Counter } from "@/components/ui/Motion";
import { PillButton } from "@/components/ui/Button";
import { useExperience } from "@/components/providers/Experience";

const PrismField = dynamic(() => import("@/components/three/PrismField"), { ssr: false });

export function Hero() {
  const root = useRef<HTMLElement>(null);
  const progress = useRef(0);
  const { scrollTo } = useExperience();

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.to(progress, {
          current: 1,
          ease: "none",
          scrollTrigger: { trigger: "[data-hero-stage]", start: "top top", end: "bottom top", scrub: true },
        });
        gsap.to("[data-hero-copy]", {
          yPercent: -35,
          autoAlpha: 0,
          ease: "none",
          scrollTrigger: { trigger: "[data-hero-stage]", start: "top top", end: "70% top", scrub: true },
        });
      });
      return () => mm.revert();
    },
    { scope: root }
  );

  return (
    <section ref={root} data-theme="dark" className="relative bg-ultra text-white" aria-labelledby="hero-title">
      <div data-hero-stage className="relative h-[100svh] min-h-[640px] overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(90%_70%_at_50%_30%,#3b41f0_0%,#14177a_100%)]" />
        <PrismField palette="dark" layout="fan" progress={progress} />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-b from-transparent to-ultra/90" />

        <div data-hero-copy className="shell relative flex h-full flex-col justify-end pb-10 md:pb-14">
          <div className="grid-12 items-end gap-y-8">
            <div className="col-span-12 xl:col-span-9">
              <Rise trigger="load" delay={0.5}>
                <p className="t-label text-white/70">MBS Ventures · Est. {facts.firstYear}</p>
              </Rise>
              <SplitReveal
                as="h1"
                id="hero-title"
                trigger="load"
                delay={0.15}
                className="mt-5 text-[clamp(2.9rem,6.5vw,9rem)] font-medium leading-[0.94] tracking-[-0.05em]"
              >
                Thirteen companies.
                <br />
                One enduring group.
              </SplitReveal>
            </div>
            <Rise trigger="load" delay={0.75} className="col-span-12 md:col-span-8 xl:col-span-3 xl:pb-2">
              <p data-stagger className="t-lead max-w-[30rem] text-white/80">
                MBS Ventures brings together operating businesses in workforce services, finance, infrastructure,
                food and education — built company by company since {facts.firstYear}.
              </p>
              <div data-stagger className="mt-7 flex items-center gap-3">
                <PillButton href="/portfolio" variant="light">
                  Explore the portfolio
                </PillButton>
                <button
                  type="button"
                  aria-label="Scroll to next section"
                  onClick={() => scrollTo("#figures")}
                  className="grid h-12 w-12 place-items-center rounded-full border border-white/30 transition-colors hover:border-white"
                >
                  <ArrowDown className="h-4 w-4" strokeWidth={1.75} />
                </button>
              </div>
            </Rise>
          </div>
        </div>
      </div>

      {/* Figures — derived from the incorporation register */}
      <div id="figures" className="shell relative pb-24 pt-16 md:pb-32 md:pt-24">
        <Rise className="grid grid-cols-2 gap-x-[var(--gutter)] gap-y-12 lg:grid-cols-4">
          {stats.map((s) => (
            <div key={s.label} data-stagger className="border-t border-white/25 pt-5">
              <p className="text-[clamp(3rem,6vw,6.25rem)] font-medium leading-none tracking-[-0.055em] tabular-nums">
                <Counter value={s.value} plain={"isYear" in s} />
              </p>
              <p className="mt-4 text-[0.98rem] text-white/75">{s.label}</p>
              {"note" in s && <p className="t-label mt-2 text-white/70">{s.note}</p>}
            </div>
          ))}
        </Rise>
      </div>
    </section>
  );
}
