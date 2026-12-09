"use client";

import dynamic from "next/dynamic";
import { useRef, useState } from "react";
import { companies, locations } from "@/lib/data";

const Globe = dynamic(() => import("@/components/three/Globe"), { ssr: false });

const at = (name: string) => companies.filter((c) => c.regions.includes(name));
const panIndia = companies.filter((c) => c.regions === "Pan India");

/** Locations from the register beside an interactive dot globe; hovering a row lights its marker. */
export function GlobeFootprint() {
  const active = useRef(-1);
  const [hover, setHover] = useState(-1);
  const set = (i: number) => {
    active.current = i;
    setHover(i);
  };
  return (
    <div className="lb-panel lb-globe" data-sq-reveal>
      <div className="lb-globe__list">
        <ul className="sq-regions" onMouseLeave={() => set(-1)}>
          <li className="sq-region lb-globe__row">
            <span className="sq-region__name">Pan India</span>
            <span className="sq-region__cos">{panIndia.map((c) => c.short).join(" · ")}</span>
          </li>
          {locations
            .filter((l) => !("hideLabel" in l && l.hideLabel))
            .map((l) => {
              const i = locations.findIndex((x) => x.name === l.name);
              const intl = "international" in l && l.international;
              return (
                <li key={l.name} className="sq-region lb-globe__row" data-on={hover === i}>
                  <button
                    type="button"
                    className="lb-globe__btn"
                    onMouseEnter={() => set(i)}
                    onFocus={() => set(i)}
                    onBlur={() => set(-1)}
                  >
                    <span className="sq-region__name">
                      <i className="sq-dot" style={{ ["--c" as string]: intl ? "#0504aa" : "#e03c39" }} />
                      {l.name}
                      {l.region && <small> · {l.region}</small>}
                    </span>
                    <span className="sq-region__cos">{at(l.name).map((c) => c.short).join(" · ")}</span>
                  </button>
                </li>
              );
            })}
        </ul>
      </div>
      <div className="lb-globe__stage">
        <Globe active={active} />
        <p className="sq-mono lb-globe__hint">Drag to rotate</p>
      </div>
    </div>
  );
}
