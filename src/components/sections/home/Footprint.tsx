"use client";

import dynamic from "next/dynamic";
import { useRef, useState } from "react";
import { companies, locations } from "@/lib/data";
import { SplitReveal, Rise } from "@/components/ui/Motion";

const Globe = dynamic(() => import("@/components/three/Globe"), { ssr: false });

const at = (name: string) => companies.filter((c) => c.regions.includes(name));
const panIndia = companies.filter((c) => c.regions === "Pan India");

export function Footprint({ id = "footprint" }: { id?: string }) {
  const active = useRef(-1);
  const [hover, setHover] = useState(-1);
  const set = (i: number) => {
    active.current = i;
    setHover(i);
  };

  return (
    <section id={id} data-theme="light" className="relative overflow-hidden bg-bone py-28 text-ink md:py-40" aria-labelledby={`${id}-title`}>
      <div className="shell grid-12 gap-y-12">
        <div className="relative z-10 col-span-12 lg:col-span-5">
          <p className="t-label text-ink/60">Footprint</p>
          <SplitReveal id={`${id}-title`} className="t-h1 mt-5 text-balance">
            Operating across India, the USA and Australia.
          </SplitReveal>
          <Rise>
            <p data-stagger className="t-lead mt-8 max-w-[30rem] text-ink/70">
              Locations named in the group&apos;s register. {panIndia.length} companies operate pan-India.
            </p>
            <ul data-stagger className="mt-10 border-b border-ink/12" onMouseLeave={() => set(-1)}>
              {locations
                .filter((l) => !("hideLabel" in l && l.hideLabel))
                .map((l) => {
                  const i = locations.findIndex((x) => x.name === l.name);
                  const list = at(l.name);
                  const on = hover === i;
                  return (
                    <li key={l.name} className="border-t border-ink/12">
                      <button
                        type="button"
                        onMouseEnter={() => set(i)}
                        onFocus={() => set(i)}
                        onBlur={() => set(-1)}
                        className="grid w-full grid-cols-[1fr_auto] items-baseline gap-4 py-3.5 text-left"
                      >
                        <span className="flex items-baseline gap-3">
                          <span
                            className={`h-1.5 w-1.5 translate-y-[-2px] rounded-full ${
                              "international" in l && l.international ? "bg-ultra" : "bg-saffron"
                            }`}
                          />
                          <span className={`text-[1.1rem] tracking-[-0.02em] transition-colors ${on ? "text-ink" : "text-ink/75"}`}>
                            {l.name}
                            {l.region && <span className="text-ink/60"> · {l.region}</span>}
                          </span>
                        </span>
                        <span className={`text-right text-[0.82rem] transition-colors ${on ? "text-ink/80" : "text-ink/60"}`}>
                          {list.map((c) => c.short).join(", ")}
                        </span>
                      </button>
                    </li>
                  );
                })}
            </ul>
          </Rise>
        </div>
        <div className="relative col-span-12 aspect-square lg:col-span-7 lg:-my-16 lg:aspect-auto lg:min-h-[720px]">
          <Globe active={active} />
          <p className="t-label pointer-events-none absolute bottom-0 right-0 text-ink/60">Drag to rotate</p>
        </div>
      </div>
    </section>
  );
}
