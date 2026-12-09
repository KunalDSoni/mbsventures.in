"use client";

import { useState } from "react";
import { founders, type Founder } from "@/lib/founders";
import { cssVars } from "./ui";

const base = process.env.NEXT_PUBLIC_BASE_PATH || "";

/** Headshot with a small shape accent in the group palette. */
function Portrait({ f }: { f: Founder }) {
  return (
    <>
      {/* eslint-disable-next-line @next/next/no-img-element -- static export, images are unoptimized */}
      <img src={`${base}${f.photo}`} alt="" className="fd-photo" loading="lazy" decoding="async" />
      <svg viewBox="0 0 400 400" className="fd-accent" aria-hidden="true" focusable="false">
        <circle cx="352" cy="78" r="30" className="lb-s lb-s--grow" style={cssVars({ "--o": 2 })} fill={f.tone === "black" ? "#e03c39" : "#0504aa"} />
      </svg>
    </>
  );
}

/** Square founder cards (name over art, role in mono), with filter pills and expandable bios. */
export function Founders({ withFilter = true }: { withFilter?: boolean }) {
  const [view, setView] = useState<"spotlight" | "all">("spotlight");
  return (
    <div>
      {withFilter && (
        <div className="sq-filters fd-filters" role="group" aria-label="View">
          <button type="button" className="sq-filter fd-pill" aria-pressed={view === "spotlight"} onClick={() => setView("spotlight")}>
            Spotlights
          </button>
          <button type="button" className="sq-filter fd-pill" aria-pressed={view === "all"} onClick={() => setView("all")}>
            All founders
          </button>
        </div>
      )}
      {view === "spotlight" ? (
        <ul className="sq-grid">
          {founders.map((f, i) => (
            <li key={f.slug} className="sq-cell" data-sq-reveal style={cssVars({ "--d": i })}>
              <Card f={f} />
            </li>
          ))}
        </ul>
      ) : (
        <ul className="fd-list">
          {founders.map((f, i) => (
            <li key={f.slug} className="fd-row" style={cssVars({ "--i": i })}>
              <span className="fd-row__name">{f.name}</span>
              <span className="sq-mono fd-row__role">{f.role}</span>
              <span className="fd-row__focus">{f.focus.join(" · ")}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function Card({ f }: { f: Founder }) {
  const [open, setOpen] = useState(false);
  return (
    <article className="fd" data-open={open}>
      <div className={`sq-card sq-card--${f.tone === "black" ? "ink" : f.tone} fd-card`}>
        <div className="sq-card__media fd-media">
          <Portrait f={f} />
        </div>
        <div className="sq-card__top">
          <span className="sq-chip">
            <i />
            Founder
          </span>
          <button
            type="button"
            className="sq-card__cta fd-toggle"
            aria-expanded={open}
            aria-controls={`bio-${f.slug}`}
            onClick={() => setOpen((o) => !o)}
          >
            {open ? "Close bio" : "Read bio"}
          </button>
        </div>
        <div className="sq-card__bottom">
          <h3 className="fd-name">{f.name}</h3>
          <p className="sq-mono fd-role">{f.role}</p>
        </div>
      </div>
      <div id={`bio-${f.slug}`} className="fd-bio" role="region" aria-label={`${f.name} biography`}>
        <ul className="fd-focus">
          {f.focus.map((x) => (
            <li key={x} className="sq-mono">
              {x}
            </li>
          ))}
        </ul>
        {f.bio.map((p) => (
          <p key={p.slice(0, 20)}>{p}</p>
        ))}
      </div>
    </article>
  );
}
