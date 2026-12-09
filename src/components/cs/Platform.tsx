"use client";

import dynamic from "next/dynamic";
import { Building2, Globe2 } from "lucide-react";
import { useRef, Fragment } from "react";
import { companies, companiesInSector, facts } from "@/lib/data";
import { useScrollFrame, clamp01 } from "./useScrollFrame";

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
 * sticky at top 198px. As the next card slides over, the previous one scales
 * down (≈0.91) and lifts (≈−150px), tracking scroll in both directions.
 */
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
  const letters = useRef<HTMLSpanElement[]>([]);
  const bladeP = useRef(0);

  useScrollFrame(root, (reduced) => {
    // Statement: each letter sharpens out of a defocus blur on its own schedule
    // as the intro crosses the viewport (reference: depth-of-field pull in the film).
    const it = intro.current;
    if (it) {
      const vh0 = window.innerHeight;
      const r0 = it.getBoundingClientRect();
      const q = clamp01((vh0 - r0.top) / (vh0 + r0.height * 0.5)); // 0 entering → 1 past centre
      bladeP.current = reduced
        ? 0.5
        : clamp01((vh0 - r0.top) / (vh0 + r0.height));
      letters.current.forEach((l, i) => {
        if (!l) return;
        const d = ((i * 7919) % 97) / 97; // stable pseudo-random stagger
        const k = reduced ? 1 : clamp01((q - 0.12 - d * 0.28) / 0.25);
        const e = k * k * (3 - 2 * k);
        l.style.filter =
          e >= 0.999 ? "" : `blur(${((1 - e) * 16).toFixed(2)}px)`;
        l.style.opacity = (0.15 + e * 0.85).toFixed(3);
        l.style.transform = `scale(${(1.25 - e * 0.25).toFixed(3)})`;
      });
    }
    const vh = window.innerHeight;
    const stickTop = Math.min(198, vh * 0.22);
    cardEls.current.forEach((c, i) => {
      const next = cardEls.current[i + 1];
      if (!c) return;
      // Below 1024px the reference stacks the cards in normal flow (no sticky stack).
      if (!next || reduced || window.innerWidth < 1024) {
        c.style.transform = "";
        c.style.setProperty("--dim", "0");
        return;
      }
      const q = clamp01(
        1 - (next.getBoundingClientRect().top - stickTop) / (vh - stickTop),
      );
      c.style.transform = `translate3d(0, ${(-166 * q).toFixed(1)}px, 0) scale(${(1 - 0.1 * q).toFixed(4)})`;
      c.style.setProperty("--dim", q.toFixed(3));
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
        <p
          className="cs-platform__statement"
          aria-label="This is where MBS Ventures comes in."
        >
          {["This is where", "MBS Ventures comes in."].map((line, li) => (
            <span key={li} className="cs-split__line" aria-hidden="true">
              {line.split(" ").map((word, wi, words) => {
                const start =
                  words.slice(0, wi).join(" ").length + (wi ? 1 : 0);
                return (
                  <Fragment key={wi}>
                    <span className="cs-split__word">
                      {Array.from(word).map((ch, k) => {
                        const idx = li * 100 + start + k;
                        return (
                          <span
                            key={k}
                            ref={(el) =>
                              void (el && (letters.current[idx] = el))
                            }
                            className="cs-split__ch"
                          >
                            {ch}
                          </span>
                        );
                      })}
                    </span>
                    {wi < words.length - 1 ? " " : null}
                  </Fragment>
                );
              })}
            </span>
          ))}
        </p>
      </div>

      <div className="cs-wrap">
        <h2 id="platform-title" className="cs-platform__title">
          A diversified group of operating companies, built since{" "}
          {facts.firstYear}
        </h2>

        <div className="cs-cards">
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
