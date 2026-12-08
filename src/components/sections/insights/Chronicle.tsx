"use client";

import { useRef, useState } from "react";
import { ScrollTrigger, useGSAP } from "@/lib/gsap";
import { chronicle, sectorById, facts, type Company } from "@/lib/data";
import { SectorArt } from "@/components/ui/SectorArt";
import { Rise } from "@/components/ui/Motion";
import { useExperience } from "@/components/providers/Experience";

/** Facts derivable from the register, phrased editorially. */
function notesFor(year: number, list: Company[]) {
  const before = chronicle.filter((c) => c.year < year).flatMap((c) => c.companies);
  const runningTotal = before.length + list.length;
  const notes: string[] = [];
  for (const c of list) {
    if (!before.some((b) => b.sector === c.sector) && !list.slice(0, list.indexOf(c)).some((b) => b.sector === c.sector)) {
      notes.push(`First company in ${sectorById[c.sector].name}.`);
    }
    if (c.international) notes.push("First operations outside India — in the USA and Australia.");
  }
  notes.push(`Group total: ${runningTotal} of ${facts.count}.`);
  return notes;
}

export function Chronicle() {
  const root = useRef<HTMLElement>(null);
  const [active, setActive] = useState(chronicle[0].year);
  const { scrollTo } = useExperience();

  useGSAP(
    () => {
      chronicle.forEach((c) =>
        ScrollTrigger.create({
          trigger: `#y${c.year}`,
          start: "top 50%",
          end: "bottom 50%",
          onToggle: (self) => self.isActive && setActive(c.year),
        })
      );
    },
    { scope: root }
  );

  return (
    <section ref={root} data-theme="light" className="bg-bone text-ink" aria-label="Chronicle">
      <div className="shell grid-12 pb-28 pt-16 md:pb-40 md:pt-24">
        {/* Year rail */}
        <nav aria-label="Years" className="col-span-12 hidden md:col-span-2 md:block">
          <ol className="sticky top-32 grid gap-1">
            {chronicle.map((c) => (
              <li key={c.year}>
                <a
                  href={`#y${c.year}`}
                  onClick={(e) => {
                    e.preventDefault();
                    scrollTo(`#y${c.year}`);
                    history.replaceState(null, "", `#y${c.year}`);
                  }}
                  aria-current={active === c.year ? "true" : undefined}
                  className={`flex items-center gap-3 py-1 font-mono text-[0.85rem] transition-colors ${
                    active === c.year ? "text-ink" : "text-ink/60 hover:text-ink/70"
                  }`}
                >
                  <span
                    className={`h-px bg-current transition-[width] duration-500 ${active === c.year ? "w-8" : "w-3"}`}
                  />
                  {c.year}
                </a>
              </li>
            ))}
          </ol>
        </nav>

        <div className="col-span-12 md:col-span-10">
          {chronicle.map((entry) => (
            <article
              key={entry.year}
              id={`y${entry.year}`}
              className="grid-12 scroll-mt-28 gap-y-8 border-t border-ink/12 py-14 md:py-20"
              aria-labelledby={`t${entry.year}`}
            >
              <div className="col-span-12 lg:col-span-5">
                <h2
                  id={`t${entry.year}`}
                  className="text-[clamp(4.5rem,10vw,10rem)] font-medium leading-[0.85] tracking-[-0.06em] tabular-nums"
                >
                  {entry.year}
                </h2>
                <ul className="mt-6 grid gap-2">
                  {notesFor(entry.year, entry.companies).map((n) => (
                    <li key={n} className="flex gap-3 text-[0.92rem] text-ink/60">
                      <span className="mt-[0.55em] h-1 w-1 shrink-0 rounded-full bg-saffron" />
                      {n}
                    </li>
                  ))}
                </ul>
              </div>
              <Rise className="col-span-12 grid gap-[var(--gutter)] lg:col-span-7">
                {entry.companies.map((c) => (
                  <div
                    key={c.slug}
                    data-stagger
                    className="group grid grid-cols-[96px_1fr] gap-5 overflow-hidden rounded-[18px] bg-white p-4 shadow-[0_1px_0_rgba(7,10,36,0.06)] sm:grid-cols-[150px_1fr] sm:p-5"
                  >
                    <div className="relative aspect-square overflow-hidden rounded-[12px]">
                      <div className="absolute inset-0 transition-transform duration-[1200ms] ease-[var(--ease-out-expo)] group-hover:scale-110">
                        <SectorArt id={c.sector} />
                      </div>
                    </div>
                    <div className="flex flex-col justify-between py-1">
                      <p className="t-label text-ink/60">{sectorById[c.sector].name}</p>
                      <div>
                        <h3 className="mt-3 text-[clamp(1.2rem,1.7vw,1.55rem)] leading-tight tracking-[-0.025em]">{c.name}</h3>
                        <p className="mt-2 text-[0.93rem] text-ink/60">
                          {c.business} · {c.regions}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </Rise>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
