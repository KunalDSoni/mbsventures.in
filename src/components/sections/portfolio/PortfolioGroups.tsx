"use client";

import { useEffect, useRef, useState } from "react";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { sectors, companiesInSector, type SectorId, type Company } from "@/lib/data";
import { SectorArt } from "@/components/ui/SectorArt";
import { Rise } from "@/components/ui/Motion";
import { useExperience } from "@/components/providers/Experience";

export function PortfolioGroups() {
  const root = useRef<HTMLElement>(null);
  const preview = useRef<HTMLDivElement>(null);
  const [current, setCurrent] = useState<SectorId>(sectors[0].id);
  const [hover, setHover] = useState<Company | null>(null);
  const [last, setLast] = useState<Company | null>(null);
  useEffect(() => {
    if (hover) setLast(hover);
  }, [hover]);
  const { scrollTo } = useExperience();
  const place = useRef<((x: number, y: number) => void) | null>(null);

  // Track which sector group is in view for the sticky nav
  useGSAP(
    () => {
      sectors.forEach((s) => {
        ScrollTrigger.create({
          trigger: `#${s.id}`,
          start: "top 45%",
          end: "bottom 45%",
          onToggle: (self) => self.isActive && setCurrent(s.id),
        });
      });
    },
    { scope: root }
  );

  // Floating preview follows the cursor over rows
  useEffect(() => {
    const el = preview.current;
    if (!el || !window.matchMedia("(pointer: fine)").matches) return;
    const xTo = gsap.quickTo(el, "x", { duration: 0.6, ease: "power3.out" });
    const yTo = gsap.quickTo(el, "y", { duration: 0.6, ease: "power3.out" });
    place.current = (x: number, y: number) => {
      xTo(x + 24);
      yTo(y - 110);
    };
    const move = (e: PointerEvent) => place.current?.(e.clientX, e.clientY);
    window.addEventListener("pointermove", move, { passive: true });
    return () => window.removeEventListener("pointermove", move);
  }, []);

  useEffect(() => {
    const el = preview.current;
    if (!el) return;
    gsap.to(el, { autoAlpha: hover ? 1 : 0, scale: hover ? 1 : 0.85, duration: 0.5, ease: "expo.out" });
  }, [hover]);

  return (
    <section ref={root} data-theme="light" className="relative bg-bone text-ink" aria-label="Companies by sector">
      {/* Sticky sector nav */}
      <div className="sticky top-[84px] z-20 py-3 sm:top-[92px]">
        <nav aria-label="Sectors" className="shell">
          <ul className="flex gap-2 overflow-x-auto rounded-full border border-ink/[0.07] bg-white/80 p-1.5 backdrop-blur-xl [scrollbar-width:none]">
            {sectors.map((s) => (
              <li key={s.id} className="shrink-0">
                <a
                  href={`#${s.id}`}
                  onClick={(e) => {
                    e.preventDefault();
                    scrollTo(`#${s.id}`);
                    history.replaceState(null, "", `#${s.id}`);
                  }}
                  aria-current={current === s.id ? "true" : undefined}
                  className={`flex items-center gap-2 rounded-full px-4 py-2 text-[0.88rem] tracking-[-0.01em] transition-colors duration-500 ${
                    current === s.id ? "bg-ink text-white" : "text-ink/60 hover:text-ink"
                  }`}
                >
                  <span className="h-1.5 w-1.5 rounded-full" style={{ background: s.hue }} />
                  {s.name}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>

      <div className="shell pb-28 pt-10 md:pb-40">
        {sectors.map((s) => {
          const list = companiesInSector(s.id);
          return (
            <section key={s.id} id={s.id} className="grid-12 scroll-mt-40 gap-y-8 border-t border-ink/12 py-14 md:py-20" aria-labelledby={`h-${s.id}`}>
              <div className="col-span-12 md:col-span-4">
                <div className="md:sticky md:top-44">
                  <p className="t-label text-ink/60">
                    {s.index} · {String(list.length).padStart(2, "0")} {list.length === 1 ? "company" : "companies"}
                  </p>
                  <h2 id={`h-${s.id}`} className="t-h2 mt-4 max-w-[12ch]">
                    {s.name}
                  </h2>
                  <p className="mt-5 max-w-[22rem] text-[1rem] leading-relaxed text-ink/65">{s.summary}</p>
                  <div className="relative mt-8 hidden aspect-[4/3] overflow-hidden rounded-[18px] md:block">
                    <SectorArt id={s.id} />
                  </div>
                </div>
              </div>
              <Rise as="ol" className="col-span-12 md:col-span-8">
                {list.map((c, i) => (
                  <li
                    key={c.slug}
                    data-stagger
                    onMouseEnter={(e) => {
                      if (!hover) gsap.set(preview.current, { x: e.clientX + 24, y: e.clientY - 110 });
                      setHover(c);
                    }}
                    onMouseLeave={() => setHover(null)}
                    className="group relative border-b border-ink/12 first:border-t md:first:border-t-0"
                  >
                    <article className="grid grid-cols-[2.5rem_1fr] gap-x-4 gap-y-4 py-7 md:grid-cols-[3rem_1fr_auto] md:py-9">
                      <span className="t-label pt-2 text-ink/60">{String(i + 1).padStart(2, "0")}</span>
                      <div>
                        <h3 className="text-[clamp(1.5rem,2.5vw,2.4rem)] font-medium leading-[1.05] tracking-[-0.035em] transition-transform duration-700 ease-[var(--ease-out-expo)] group-hover:translate-x-2">
                          {c.name}
                        </h3>
                        <dl className="mt-5 grid gap-x-10 gap-y-3 text-[0.94rem] sm:grid-cols-2">
                          <div>
                            <dt className="t-label text-ink/60">Business</dt>
                            <dd className="mt-1.5">{c.business}</dd>
                          </div>
                          <div>
                            <dt className="t-label text-ink/60">Area of operations</dt>
                            <dd className="mt-1.5">{c.regions}</dd>
                          </div>
                        </dl>
                      </div>
                      <div className="col-start-2 md:col-start-auto md:text-right">
                        <span className="t-label text-ink/60">Incorporated</span>
                        <p className="mt-1.5 font-mono text-[1.05rem] tabular-nums">{c.year}</p>
                      </div>
                    </article>
                    <span className="pointer-events-none absolute inset-x-0 bottom-[-1px] h-px origin-left scale-x-0 bg-ultra transition-transform duration-700 ease-[var(--ease-out-expo)] group-hover:scale-x-100" />
                  </li>
                ))}
              </Rise>
            </section>
          );
        })}
      </div>

      {/* Cursor-following preview */}
      <div
        ref={preview}
        aria-hidden="true"
        className="pointer-events-none invisible fixed left-0 top-0 z-30 hidden h-[200px] w-[260px] overflow-hidden rounded-[16px] shadow-2xl lg:block"
      >
        {sectors.map((s) => (
          <div key={s.id} className={`absolute inset-0 transition-opacity duration-500 ${last?.sector === s.id ? "opacity-100" : "opacity-0"}`}>
            <SectorArt id={s.id} />
          </div>
        ))}
        {last && (
          <div className="absolute inset-0 flex flex-col justify-between p-5 text-white">
            <span className="t-label text-white/70">{last.business}</span>
            <span className="text-[3.4rem] font-medium leading-none tracking-[-0.05em] tabular-nums">{last.year}</span>
          </div>
        )}
      </div>
    </section>
  );
}
