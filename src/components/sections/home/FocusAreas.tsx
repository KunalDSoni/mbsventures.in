"use client";

import { ArrowRight } from "lucide-react";
import { useRef, useState } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { sectors, companiesInSector, type SectorId } from "@/lib/data";
import { SplitReveal, Rise } from "@/components/ui/Motion";
import { TLink } from "@/components/ui/TLink";
import { SectorArt } from "@/components/ui/SectorArt";

export function FocusAreas() {
  const [active, setActive] = useState<SectorId>(sectors[0].id);
  const panel = useRef<HTMLDivElement>(null);
  const sector = sectors.find((s) => s.id === active)!;
  const list = companiesInSector(active);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.fromTo(
          "[data-swap]",
          { autoAlpha: 0, y: 18 },
          { autoAlpha: 1, y: 0, duration: 0.9, stagger: 0.05, ease: "expo.out" }
        );
      });
      return () => mm.revert();
    },
    { scope: panel, dependencies: [active] }
  );

  return (
    <section data-theme="light" className="relative bg-mist py-28 text-ink md:py-40" aria-labelledby="focus-title">
      <div className="shell">
        <div className="grid-12 gap-y-6">
          <Rise className="col-span-12 md:col-span-3">
            <p className="t-label text-ink/60">Focus areas</p>
          </Rise>
          <SplitReveal id="focus-title" className="t-h1 col-span-12 text-balance md:col-span-9">
            Five sectors, each anchored by operating companies.
          </SplitReveal>
        </div>

        <div className="grid-12 mt-16 gap-y-10 md:mt-24">
          {/* Selector */}
          <div className="col-span-12 lg:col-span-6" role="tablist" aria-label="Sectors" aria-orientation="vertical">
            {sectors.map((s) => {
              const on = s.id === active;
              const count = companiesInSector(s.id).length;
              return (
                <div key={s.id} className="border-t border-ink/12 last:border-b">
                  <button
                    role="tab"
                    id={`tab-${s.id}`}
                    aria-selected={on}
                    aria-controls="sector-panel"
                    onMouseEnter={() => window.matchMedia("(hover: hover)").matches && setActive(s.id)}
                    onFocus={() => setActive(s.id)}
                    onClick={() => setActive(s.id)}
                    onKeyDown={(e) => {
                      const i = sectors.findIndex((x) => x.id === s.id);
                      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
                        e.preventDefault();
                        const n = sectors[(i + (e.key === "ArrowDown" ? 1 : sectors.length - 1)) % sectors.length];
                        document.getElementById(`tab-${n.id}`)?.focus();
                      }
                    }}
                    className="group flex w-full items-center gap-5 py-6 text-left md:py-7"
                  >
                    <span className={`t-label w-8 shrink-0 transition-colors ${on ? "text-ultra" : "text-ink/60"}`}>
                      {s.index}
                    </span>
                    <span
                      className={`t-h3 flex-1 transition-[color,transform] duration-700 ease-[var(--ease-out-expo)] ${
                        on ? "translate-x-2 text-ink" : "text-ink/60 group-hover:text-ink"
                      }`}
                    >
                      {s.name}
                    </span>
                    <span
                      className={`grid h-9 min-w-9 place-items-center rounded-full px-2 font-mono text-[0.75rem] transition-colors duration-500 ${
                        on ? "bg-ultra text-white" : "bg-ink/[0.05] text-ink/60"
                      }`}
                    >
                      {String(count).padStart(2, "0")}
                    </span>
                  </button>
                  {/* Mobile: inline details */}
                  <div className={`grid transition-[grid-template-rows] duration-700 ease-[var(--ease-out-expo)] lg:hidden ${on ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}>
                    <div className="overflow-hidden">
                      <ul className="pb-6 pl-[3.25rem]">
                        {companiesInSector(s.id).map((c) => (
                          <li key={c.slug} className="flex justify-between gap-4 border-t border-ink/10 py-3 text-[0.95rem]">
                            <span>{c.short}</span>
                            <span className="font-mono text-[0.75rem] text-ink/60">{c.year}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Detail panel */}
          <div
            ref={panel}
            id="sector-panel"
            role="tabpanel"
            aria-labelledby={`tab-${active}`}
            className="relative col-span-12 hidden lg:col-span-5 lg:col-start-8 lg:block"
          >
            <div className="sticky top-28">
              <div className="relative aspect-[5/4] overflow-hidden rounded-[22px] bg-ink">
                <div data-swap className="absolute inset-0">
                  <SectorArt id={active} />
                </div>
                <p data-swap className="t-label absolute left-6 top-6 text-white/70">
                  {sector.index} — {sector.name}
                </p>
              </div>
              <p data-swap className="t-lead mt-7 text-ink/75">
                {sector.summary}
              </p>
              <ul className="mt-6">
                {list.map((c) => (
                  <li data-swap key={c.slug} className="grid grid-cols-[1fr_auto] gap-4 border-t border-ink/12 py-4">
                    <span>
                      <span className="block text-[1.05rem] tracking-[-0.015em]">{c.name}</span>
                      <span className="mt-1 block text-[0.88rem] text-ink/60">
                        {c.business} · {c.regions}
                      </span>
                    </span>
                    <span className="font-mono text-[0.78rem] text-ink/60">{c.year}</span>
                  </li>
                ))}
              </ul>
              <TLink
                data-swap
                href={`/portfolio#${active}`}
                className="group mt-6 inline-flex items-center gap-2 text-[0.95rem] text-ultra"
              >
                <span className="link-sweep">View in portfolio</span>
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" strokeWidth={1.75} />
              </TLink>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
