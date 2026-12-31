"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { useExperience } from "@/components/providers/Experience";
import { Arrow, cssVars } from "@/components/sq/ui";
import { TLink } from "@/components/ui/TLink";
import { companiesByYear } from "@/lib/data";
import { savePitch } from "@/lib/pitch";
import { tones } from "@/lib/tones";
import { companyBuilding, founderBuilding } from "./buildings";

const count = companiesByYear.length;
const inWords: Record<number, string> = { 13: "Thirteen", 14: "Fourteen", 15: "Fifteen", 16: "Sixteen" };

/** The group's companies as a row of line buildings, with an empty plot where a founder draws their own. */
export function Fourteenth() {
  const { navigate } = useExperience();
  const [company, setCompany] = useState("");
  const [does, setDoes] = useState("");
  const [drawn, setDrawn] = useState("");
  const [active, setActive] = useState<number | null>(null);
  const row = useRef<HTMLDivElement>(null);
  const label = company.trim();

  // Small screens start at the newest companies and the empty plot; swipe back for 2004.
  const showPlot = () => {
    const el = row.current!;
    el.scrollLeft = el.scrollWidth;
  };
  useEffect(showPlot, []);

  // Draw once the typing pauses, so the building doesn't change with every letter.
  useEffect(() => {
    const t = setTimeout(() => setDrawn(label), label ? 280 : 0);
    return () => clearTimeout(t);
  }, [label]);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    savePitch(company, does);
    navigate("/contact#form");
  };

  const yours = label ? founderBuilding(drawn) : [];
  const shown = active === null ? null : companiesByYear[active];

  return (
    <section className="aix-next" aria-labelledby="aix-next-title">
      <div className="sq-wrap">
        <h2 id="aix-next-title">{inWords[count] ?? count} companies. Imagine the next.</h2>
      </div>
      <div ref={row} data-in="" className="aix-next__row">
        <ol style={cssVars({ "--n": count + 1 })}>
          {companiesByYear.map((c, i) => (
            <li key={c.slug} className="aix-next__built" style={cssVars({ "--tone": tones[c.sector], "--i": i })}>
              <button type="button" onMouseEnter={() => setActive(i)} onFocus={() => setActive(i)} onClick={() => setActive(i)}>
                <span className="aix-next__year">{c.year}</span>
                <span className="aix-next__lot">
                  <svg viewBox="0 0 80 130" aria-hidden="true">
                    {companyBuilding(c.slug, c.sector).map((d) => (
                      <path key={d} d={d} />
                    ))}
                  </svg>
                </span>
                <span className="aix-next__name">{c.short}</span>
                <span className="sr-only">{c.business}</span>
              </button>
            </li>
          ))}
          <li className="aix-next__plot" aria-hidden="true" style={cssVars({ "--i": count })}>
            <span className="aix-next__year">next</span>
            <span className="aix-next__lot" data-empty={!yours.length}>
              <svg key={drawn} viewBox="0 0 80 130" className="aix-next__yours">
                {yours.map((d, i) => (
                  <path key={i} d={d} pathLength={1} style={{ animationDelay: `${Math.min(i * 0.05, 0.8)}s` }} />
                ))}
              </svg>
            </span>
            <span className="aix-next__name">{label || "yours?"}</span>
          </li>
        </ol>
      </div>
      <div className="sq-wrap">
        <p className="aix-next__caption" aria-hidden="true">
          {shown ? (
            <>
              <b>{shown.short}</b> {shown.business}, since {shown.year}
            </>
          ) : (
            "Pick a building to see what the company does."
          )}
        </p>
        <form onSubmit={submit} className="aix-next__form">
          <div>
            <label htmlFor="next-company">My company is called</label>
            <input id="next-company" value={company} maxLength={40} autoComplete="off" placeholder="its name" onFocus={showPlot} onChange={(e) => setCompany(e.target.value)} />
          </div>
          <div>
            <label htmlFor="next-does">It uses AI to</label>
            <input id="next-does" value={does} maxLength={90} autoComplete="off" placeholder="what it does" onChange={(e) => setDoes(e.target.value)} />
          </div>
          <div className="aix-next__send">
            <button type="submit" className="aix-btn">
              Send it to us <Arrow />
            </button>
            <p>This is a drawing, not an offer to invest.</p>
          </div>
        </form>
        <noscript>
          <TLink href="/contact" className="aix-btn">
            Talk to us
          </TLink>
        </noscript>
      </div>
    </section>
  );
}
