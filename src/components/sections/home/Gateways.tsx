"use client";

import { useId, useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { companiesByYear, sectors, sectorById, facts } from "@/lib/data";
import { TLink } from "@/components/ui/TLink";
import { PlusDisc } from "@/components/ui/Button";
import { Rise } from "@/components/ui/Motion";

/** Two large entry panels with generative, data-driven art. */
export function Gateways() {
  const root = useRef<HTMLElement>(null);
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.utils.toArray<HTMLElement>("[data-parallax]").forEach((el) => {
          gsap.fromTo(
            el,
            { yPercent: -8 },
            { yPercent: 8, ease: "none", scrollTrigger: { trigger: el.parentElement, scrub: true } }
          );
        });
      });
      return () => mm.revert();
    },
    { scope: root }
  );

  return (
    <section ref={root} data-theme="dark" className="relative bg-ultra pb-28 text-white md:pb-40" aria-label="Explore">
      <div className="shell grid-12 gap-y-16">
        <Rise className="col-span-12 md:col-span-6">
          <Panel
            href="/portfolio"
            label="Portfolio"
            title={`${facts.count} operating companies`}
            body="From payroll management to turnkey infrastructure — each company listed with its business, regions and year of incorporation."
          >
            <YearBars />
          </Panel>
        </Rise>
        <Rise className="col-span-12 md:col-span-6 md:mt-40" delay={0.1}>
          <Panel
            href="/group"
            label="Group"
            title="Five sectors, one structure"
            body="How the group is organised across business services, finance, infrastructure, food and hospitality, and education."
          >
            <SectorRings />
          </Panel>
        </Rise>
      </div>
    </section>
  );
}

function Panel({
  href,
  label,
  title,
  body,
  children,
}: {
  href: string;
  label: string;
  title: string;
  body: string;
  children: React.ReactNode;
}) {
  return (
    <TLink href={href} className="group block" data-cursor-label="Open">
      <p className="t-label mb-5 text-white/70">{label}</p>
      <div className="relative aspect-[4/3.4] overflow-hidden rounded-[22px] bg-ultra-800">
        <div data-parallax className="absolute -inset-y-[10%] inset-x-0">
          {children}
        </div>
        <PlusDisc className="absolute bottom-5 right-5 bg-white !text-ultra" />
      </div>
      <h3 className="t-h3 mt-7">{title}</h3>
      <p className="mt-3 max-w-[32rem] text-[1rem] leading-relaxed text-white/70">{body}</p>
    </TLink>
  );
}

/** 13 glass bars, one per company, ordered by year of incorporation; height encodes year. */
function YearBars() {
  const min = facts.firstYear;
  const max = facts.latestYear;
  const u = useId().replace(/[^a-zA-Z0-9]/g, "");
  return (
    <div className="absolute inset-0 bg-[radial-gradient(120%_90%_at_70%_10%,#3b41f0_0%,#0c1033_75%)]">
      <svg viewBox="0 0 400 340" className="absolute inset-0 h-full w-full" preserveAspectRatio="xMidYMid slice">
        <defs>
          <linearGradient id={`gb${u}`} x1="0" x2="1" y1="0" y2="1">
            <stop offset="0" stopColor="#ffffff" stopOpacity=".9" />
            <stop offset=".45" stopColor="#9aa1ff" stopOpacity=".35" />
            <stop offset="1" stopColor="#2b30d9" stopOpacity=".05" />
          </linearGradient>
          <linearGradient id={`gbe${u}`} x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor="#fff" stopOpacity=".9" />
            <stop offset="1" stopColor="#fff" stopOpacity="0" />
          </linearGradient>
        </defs>
        {companiesByYear.map((c, i) => {
          const h = 90 + ((c.year - min) / (max - min)) * 170;
          const x = 46 + i * 24;
          const hue = sectorById[c.sector].hue;
          return (
            <g
              key={c.slug}
              className="transition-transform duration-[900ms] ease-[var(--ease-out-expo)] group-hover:-translate-y-3"
              style={{ transitionDelay: `${i * 30}ms` }}
              transform={`skewY(-12) translate(0 ${i * 4})`}
            >
              <rect x={x} y={300 - h} width="16" height={h} rx="2" fill={`url(#gb${u})`} />
              <rect x={x} y={300 - h} width="16" height="2" fill={hue} />
              <rect x={x + 15} y={300 - h} width="1" height={h} fill={`url(#gbe${u})`} opacity=".6" />
            </g>
          );
        })}
      </svg>
      <div className="absolute bottom-5 left-5 flex gap-4 font-mono text-[0.7rem] text-white/70">
        <span>{min}</span>
        <span className="text-white/70">→</span>
        <span>{max}</span>
      </div>
    </div>
  );
}

/** Concentric rings — one per sector, arc length proportional to its company count. */
function SectorRings() {
  const total = facts.count;
  return (
    <div className="absolute inset-0 bg-[radial-gradient(100%_100%_at_30%_80%,#5b63ff_0%,#14177a_55%,#0c1033_100%)]">
      <svg viewBox="0 0 400 340" className="absolute inset-0 h-full w-full" preserveAspectRatio="xMidYMid slice">
        <g transform="translate(200 175) rotate(-90)">
          {sectors.map((s, i) => {
            const r = 46 + i * 23;
            const count = companiesByYear.filter((c) => c.sector === s.id).length;
            const C = 2 * Math.PI * r;
            const len = (count / total) * C * 2.2;
            return (
              <g key={s.id}>
                <circle r={r} fill="none" stroke="white" strokeOpacity=".12" strokeWidth="1" />
                <circle
                  r={r}
                  fill="none"
                  stroke={s.hue}
                  strokeWidth="9"
                  strokeLinecap="round"
                  strokeDasharray={`${len} ${C}`}
                  className="origin-center transition-transform duration-[1200ms] ease-[var(--ease-out-expo)] group-hover:rotate-[60deg]"
                  style={{ transitionDelay: `${i * 50}ms` }}
                />
              </g>
            );
          })}
        </g>
      </svg>
    </div>
  );
}
