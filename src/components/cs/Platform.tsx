"use client";

import dynamic from "next/dynamic";
import { Building2, Globe2 } from "lucide-react";
import { useRef } from "react";
import { companies, companiesInSector, facts } from "@/lib/data";
import { useScrollFrame } from "./useScrollFrame";
import { useSectionAnim } from "./useSectionAnim";
import { gsap, bp } from "@/lib/gsap";

const GlassLoop = dynamic(
  () => import("./fx/GlassLoops").then((m) => m.GlassLoop),
  { ssr: false },
);
const GlassBlades = dynamic(
  () => import("./fx/GlassBlades").then((m) => m.GlassBlades),
  { ssr: false },
);

/**
 * Reference ("global-market"): light #EAF2FF ground. A centred statement over
 * glass blades, then a left-set 85.7px headline, then two cards (1004×554, r 23.4)
 * in a column (gap 75px, height = card × (n + 1.6)), each sticky at 22vh.
 */
const FIXED_TOP = 0.22;
const panIndia = companies.filter((c) => c.regions === "Pan India").length;

const cards = [
  {
    icon: <Building2 strokeWidth={1.5} />,
    title: "Built Across Five Sectors",
    tone: "blue",
    features: [
      `${companiesInSector("business").length} companies in business and workforce services`,
      `${companiesInSector("finance").length} companies in financial services`,
      `${companiesInSector("infrastructure").length + companiesInSector("food").length + companiesInSector("education").length} across infrastructure, food and education`,
    ],
    art: <GlassLoop kind="corridor" />,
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
    art: <GlassLoop kind="ring" />,
  },
];

export function Platform() {
  const root = useRef<HTMLElement>(null);
  const cardEls = useRef<(HTMLDivElement | null)[]>([]);
  const intro = useRef<HTMLDivElement>(null);
  const bladeP = useRef(0);

  // Blades start their intro once the section's top reaches the viewport bottom
  // (reference: intro video plays on ScrollTrigger onEnter, "top bottom").
  useScrollFrame(root, () => {
    const it = intro.current;
    if (!it) return;
    const r0 = it.getBoundingClientRect();
    bladeP.current = r0.top < window.innerHeight ? 1 : 0;
  });

  // Reference card stack: every card (the last one too) tweens to yPercent −30,
  // scale .9, opacity 0 and background #D0E3FF, scrubbed from the moment it
  // sticks (top at 22vh) until its bottom reaches the top of the viewport.
  useSectionAnim(root, ({ vw, vh, reduced }) => {
    if (reduced || vw <= bp.small) return;
    cardEls.current.forEach((c) => {
      if (!c) return;
      gsap.to(c, {
        yPercent: -30,
        scale: 0.9,
        opacity: 0,
        backgroundColor: "#D0E3FF",
        ease: "none",
        scrollTrigger: { trigger: c, start: () => `top top+=${vh * FIXED_TOP}`, scrub: true },
      });
    });
  });

  return (
    <section
      ref={root}
      className="cs-platform"
      data-theme="light"
      aria-labelledby="platform-title"
    >
      <div ref={intro} className="cs-platform__intro">
        <GlassBlades progress={bladeP} />
        <p className="cs-platform__statement">
          This is where
          <br />
          MBS Ventures
          <br />
          comes in.
        </p>
      </div>

      <div className="cs-wrap">
        <h2 id="platform-title" className="cs-platform__title">
          A diversified group of operating companies, built since{" "}
          {facts.firstYear}
        </h2>

        <div className="cs-cards" style={{ ["--cards" as string]: cards.length }}>
          {cards.map((c, i) => (
            <div
              key={c.title}
              ref={(el) => void (cardEls.current[i] = el)}
              className={`cs-card cs-card--${c.tone}`}
            >
              <div className="cs-card__body">
                <span className="cs-card__icon" aria-hidden="true">
                  {c.icon}
                </span>
                <div>
                  <h3 className="cs-card__title">{c.title}</h3>
                  <ul className="cs-card__features">
                    {c.features.map((f) => (
                      <li key={f}>{f}</li>
                    ))}
                  </ul>
                </div>
              </div>
              <div className="cs-card__media" aria-hidden="true">
                {c.art}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
