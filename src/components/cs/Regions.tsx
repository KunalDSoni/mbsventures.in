"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { companies } from "@/lib/data";
import { CsButton } from "./CsButton";

const DotGlobe = dynamic(() => import("./fx/DotGlobe").then((m) => m.DotGlobe), { ssr: false });

/**
 * Reference ("exchanges"): centred 48px statement, a region name beneath it,
 * a glowing region on a dark globe, and a bottom-left list with "+ N more" and
 * "See all". The region advances on its own (observed ≈10–12s per region).
 */
const india = companies.filter((c) => !c.international);
const intl = companies.filter((c) => c.international);

const regions = [
  {
    name: "India",
    country: "India",
    lon: 79,
    lat: 22,
    list: india.slice(0, 5),
    more: india.length - 5,
  },
  {
    name: "USA",
    country: "United States of America",
    lon: -98,
    lat: 39,
    list: intl,
    more: 0,
  },
  {
    name: "Australia",
    country: "Australia",
    lon: 134,
    lat: -25,
    list: intl,
    more: 0,
  },
];

const CYCLE_MS = 10500;

export function Regions() {
  const [i, setI] = useState(0);
  const paused = useRef(false);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = window.setInterval(() => {
      if (!paused.current && !document.hidden) setI((x) => (x + 1) % regions.length);
    }, CYCLE_MS);
    return () => window.clearInterval(t);
  }, []);

  const r = regions[i];

  return (
    <section
      className="cs-regions"
      data-theme="dark"
      aria-labelledby="regions-title"
      onMouseEnter={() => (paused.current = true)}
      onMouseLeave={() => (paused.current = false)}
    >
      <div className="cs-regions__map" aria-hidden="true">
        <DotGlobe targets={regions} active={i} />
      </div>

      <div className="cs-regions__head">
        <h2 id="regions-title" className="cs-regions__title">
          MBS Ventures operates its companies across India, the USA and Australia
        </h2>
        <div className="cs-regions__tabs" role="tablist" aria-label="Region">
          {regions.map((g, k) => (
            <button
              key={g.name}
              role="tab"
              aria-selected={k === i}
              className={`cs-regions__name ${k === i ? "is-on" : ""}`}
              onClick={() => setI(k)}
              tabIndex={k === i ? 0 : -1}
              onKeyDown={(e) => {
                if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
                  const n = (k + (e.key === "ArrowRight" ? 1 : regions.length - 1)) % regions.length;
                  setI(n);
                  (e.currentTarget.parentElement?.children[n] as HTMLElement | undefined)?.focus();
                }
              }}
            >
              {g.name}
            </button>
          ))}
        </div>
      </div>

      <div className="cs-regions__list" aria-live="polite">
        <ul key={r.name}>
          {r.list.map((c) => (
            <li key={c.slug}>
              <p>{c.short}</p>
              <p className="muted">({c.regions})</p>
            </li>
          ))}
        </ul>
        {r.more > 0 && <p className="cs-regions__more">+ {r.more} more in {r.name}</p>}
        <CsButton href="/portfolio" size="small">
          See all
        </CsButton>
      </div>
    </section>
  );
}
