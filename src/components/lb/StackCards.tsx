"use client";

import dynamic from "next/dynamic";
import { Building2, Globe2 } from "lucide-react";
import { useEffect, useRef } from "react";
import { companies, companiesInSector } from "@/lib/data";
import { gsap, ScrollTrigger, prefersReducedMotion } from "@/lib/gsap";

const GlassLoop = dynamic(() => import("@/components/cs/fx/GlassLoops").then((m) => m.GlassLoop), { ssr: false });

const panIndia = companies.filter((c) => c.regions === "Pan India").length;

const cards = [
  {
    icon: <Building2 strokeWidth={1.5} />,
    title: "Built Across Five Sectors",
    tone: "stone",
    features: [
      `${companiesInSector("business").length} companies in business and workforce services`,
      `${companiesInSector("finance").length} companies in financial services`,
      `${companiesInSector("infrastructure").length + companiesInSector("food").length + companiesInSector("education").length} across infrastructure, food and education`,
    ],
    kind: "corridor" as const,
  },
  {
    icon: <Globe2 strokeWidth={1.5} />,
    title: "Operating Across Three Countries",
    tone: "white",
    features: [
      `${panIndia} companies operating pan-India`,
      "Regional operations from Gujarat to Uttar Pradesh",
      "KPO services for the USA and Australia",
    ],
    kind: "ring" as const,
  },
];

/** Sticky card stack from main: each card pins, then shrinks and fades as the next slides over it. */
export function StackCards() {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el || prefersReducedMotion() || window.innerWidth < 768) return;
    const ctx = gsap.context(() => {
      el.querySelectorAll<HTMLElement>(".st-card").forEach((c) => {
        gsap.to(c, {
          yPercent: -30,
          scale: 0.9,
          opacity: 0,
          ease: "none",
          scrollTrigger: { trigger: c, start: () => `top top+=${window.innerHeight * 0.22}`, scrub: true },
        });
      });
    }, el);
    const t = setTimeout(() => ScrollTrigger.refresh(), 400);
    return () => {
      clearTimeout(t);
      ctx.revert();
    };
  }, []);

  return (
    <div ref={root} className="st-cards" style={{ ["--cards" as string]: cards.length }}>
      {cards.map((c) => (
        <div key={c.title} className={`st-card st-card--${c.tone}`}>
          <div className="st-card__body">
            <span className="st-card__icon" aria-hidden="true">
              {c.icon}
            </span>
            <div className="st-card__copy">
              <h3 className="st-card__title">{c.title}</h3>
              <ul className="st-card__features">
                {c.features.map((f) => (
                  <li key={f}>{f}</li>
                ))}
              </ul>
            </div>
          </div>
          <div className="st-card__media" aria-hidden="true">
            <GlassLoop kind={c.kind} />
          </div>
        </div>
      ))}
    </div>
  );
}
