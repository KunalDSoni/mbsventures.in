"use client";

import { ArrowDown } from "lucide-react";
import { useEffect, useRef } from "react";
import { companies, companiesByYear, sectors, facts } from "@/lib/data";
import { useExperience } from "@/components/providers/Experience";
import { onReady } from "@/components/ui/Motion";
import { useScrollFrame } from "./useScrollFrame";

/**
 * Reference behaviour (1440×900):
 *  - 1800px-tall header; inner stage is sticky for the first 900px of scroll.
 *  - The stage drifts up by 12% of scroll (−108px at 900px).
 *  - Media is scrubbed by scroll position over 0→900px (linear, both directions).
 *  - The description fades 0→1 and rises 80→0px over the same 0→900px, linearly.
 */
export function Hero() {
  const root = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const board = useRef<HTMLDivElement>(null);
  const desc = useRef<HTMLParagraphElement>(null);
  const introDone = useRef(false);
  const { scrollTo } = useExperience();

  useEffect(
    () =>
      onReady(() => {
        const b = board.current;
        if (!b) return;
        b.classList.add("is-in");
        window.setTimeout(() => (introDone.current = true), 1400);
      }),
    []
  );

  useScrollFrame(root, (reduced) => {
    const r = root.current;
    if (!r || !stage.current || !board.current || !desc.current) return;
    const vh = window.innerHeight;
    const y = Math.min(Math.max(-r.getBoundingClientRect().top, 0), vh);
    const p = reduced ? 1 : y / vh;
    // Below 1024px the reference hero is a single, non-sticky screen: no drift,
    // and the description is already visible on load.
    const compact = window.innerWidth < 1024;
    const still = reduced || compact;
    stage.current.style.transform = still ? "" : `translate3d(0, ${-0.12 * y}px, 0)`;
    desc.current.style.opacity = compact ? "1" : String(p);
    desc.current.style.transform = compact ? "none" : `translate3d(0, ${80 * (1 - p)}px, 0)`;
    board.current.style.setProperty("--p", String(reduced ? 1 : p));
  });

  return (
    <header ref={root} className="cs-hero" data-theme="light" aria-labelledby="hero-title">
      <div ref={stage} className="cs-hero__stage">
        <div className="cs-hero__media" aria-hidden="true">
          <div className="cs-hero__persp">
            <div ref={board} className="cs-board">
              <Dashboard />
            </div>
          </div>
        </div>
        <div className="cs-hero__copy">
          <h1 id="hero-title" className="cs-hero__title">
            Thirteen Operating Companies, One Group Built Since {facts.firstYear}
          </h1>
          <p ref={desc} className="cs-hero__desc">
            MBS Ventures brings together operating businesses in workforce services, finance, infrastructure, food and
            education, across India, the USA and Australia, built company by company since {facts.firstYear}.
          </p>
        </div>
        <button type="button" className="cs-hero__down" aria-label="Scroll down" onClick={() => scrollTo("#metrics")}>
          <span className="cs-hero__down-pill">
            <ArrowDown strokeWidth={1.5} aria-hidden="true" />
          </span>
        </button>
      </div>
    </header>
  );
}

/* ── Group dashboard: original UI built from the incorporation register ── */

const years = Array.from(new Set(companiesByYear.map((c) => c.year)));
const cumulative = (() => {
  const out: { year: number; n: number }[] = [];
  for (let y = facts.firstYear; y <= facts.latestYear; y++) {
    out.push({ year: y, n: companies.filter((c) => c.year <= y).length });
  }
  return out;
})();

function areaPath(w: number, h: number) {
  const n = cumulative.length - 1;
  const pts = cumulative.map((d, i) => [(i / n) * w, h - (d.n / facts.count) * (h - 6)] as const);
  let d = `M0 ${h} L${pts[0][0]} ${pts[0][1]}`;
  for (let i = 1; i < pts.length; i++) d += ` H${pts[i][0]} V${pts[i][1]}`;
  return { line: d.replace(`M0 ${h} L`, "M"), area: `${d} V${h} Z` };
}

function Dashboard() {
  const { line, area } = areaPath(600, 120);
  const C = 2 * Math.PI * 34;
  const counts = sectors.map((s) => companies.filter((c) => c.sector === s.id).length);
  const donut = sectors.map((s, i) => {
    const before = counts.slice(0, i).reduce((a, b) => a + b, 0);
    return {
      id: s.id,
      hue: s.hue,
      dash: `${(counts[i] / facts.count) * C - 2} ${C}`,
      off: -(before / facts.count) * C,
    };
  });
  return (
    <>
      <div className="cs-board__plate" />
      <div className="cs-pane cs-pane--a">
        <div className="cs-pane__head">
          <span>Group companies</span>
          <span className="cs-pane__tabs">
            {["2004", "2011", "2017", "2024"].map((t, i) => (
              <i key={t} className={i === 3 ? "on" : ""}>
                {t}
              </i>
            ))}
          </span>
        </div>
        <p className="cs-pane__big">{facts.count}</p>
        <p className="cs-pane__sub">Operating companies · cumulative by year of incorporation</p>
        <svg viewBox="0 0 600 120" preserveAspectRatio="none" className="cs-pane__chart">
          <defs>
            <linearGradient id="dashArea" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0" stopColor="#4fd1a5" stopOpacity=".55" />
              <stop offset="1" stopColor="#4fd1a5" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path d={area} fill="url(#dashArea)" />
          <path d={line} fill="none" stroke="#4fd1a5" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
        </svg>
        <div className="cs-pane__axis">
          {years.map((y) => (
            <span key={y}>{y}</span>
          ))}
        </div>
      </div>

      <div className="cs-pane cs-pane--b">
        <div className="cs-pane__head">
          <span>Company index</span>
          <span className="cs-pane__tabs">
            {["All", "Business", "Finance", "Infra", "Food", "Education"].map((t, i) => (
              <i key={t} className={i === 0 ? "on" : ""}>
                {t}
              </i>
            ))}
          </span>
        </div>
        <table className="cs-pane__table">
          <tbody>
            {companiesByYear.slice(0, 6).map((c) => (
              <tr key={c.slug}>
                <td>{c.short}</td>
                <td>{c.business}</td>
                <td>{c.regions}</td>
                <td>{c.year}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="cs-pane cs-pane--c">
        <div className="cs-pane__head">
          <span>Sectors</span>
        </div>
        <ul className="cs-pane__list">
          {sectors.map((s) => (
            <li key={s.id}>
              <i style={{ background: s.hue }} />
              {s.name}
              <b>{companies.filter((c) => c.sector === s.id).length}</b>
            </li>
          ))}
        </ul>
      </div>

      <div className="cs-pane cs-pane--d">
        <div className="cs-pane__head">
          <span>By sector</span>
        </div>
        <svg viewBox="0 0 100 100" className="cs-pane__donut">
          <g transform="translate(50 50) rotate(-90)">
            <circle r="34" fill="none" stroke="rgba(199,220,254,.12)" strokeWidth="9" />
            {donut.map((d) => (
              <circle key={d.id} r="34" fill="none" stroke={d.hue} strokeWidth="9" strokeDasharray={d.dash} strokeDashoffset={d.off} />
            ))}
          </g>
          <text x="50" y="49" textAnchor="middle" className="cs-pane__donut-n">
            {facts.count}
          </text>
          <text x="50" y="60" textAnchor="middle" className="cs-pane__donut-l">
            companies
          </text>
        </svg>
        <p className="cs-pane__sub">India · USA · Australia</p>
      </div>
    </>
  );
}
