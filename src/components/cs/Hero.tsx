"use client";

import { ArrowDown } from "lucide-react";
import { useEffect, useRef } from "react";
import { companies, companiesByYear, sectors, facts } from "@/lib/data";
import { useExperience } from "@/components/providers/Experience";
import { gsap, bp } from "@/lib/gsap";
import { useSectionAnim } from "./useSectionAnim";

/** Reference keeps this in a session store: the launch intro plays once per page load. */
let heroPlayed = false;
/** Length of the reference launch video (3.78s); scrolling is held until it ends. */
const INTRO = 3.8;

/**
 * Reference ("header"), straight from its GSAP setup:
 *  - 200vh header, sticky 100vh inner. Scroll is stopped while the launch
 *    sequence plays; title + scroll button rise y 80→0 (power2.inOut, 2s,
 *    stagger .25, delay 2 on first play).
 *  - Then, scrubbed over the header (top top → bottom bottom): header yPercent −6,
 *    description y 80→0 / opacity 0→1 (linear) and the dashboard sequence.
 *  - Scroll button fades out (opacity 1→0, y −10) over the first 250px.
 *  - ≤1290px: no scrub; title, button, description rise together (1s, stagger .1).
 */
export function Hero() {
  const root = useRef<HTMLElement>(null);
  const board = useRef<HTMLDivElement>(null);
  const { lenis } = useExperience();
  const lenisRef = useRef(lenis);
  const holding = useRef(false);
  useEffect(() => {
    lenisRef.current = lenis;
    // Lenis can arrive after the intro has started: honour the scroll hold.
    if (lenis && holding.current) lenis.stop();
  }, [lenis]);

  useSectionAnim(
    root,
    ({ vw, reduced }) => {
      const r = root.current!;
      const b = board.current!;
      const title = r.querySelector(".cs-hero__title");
      const btn = r.querySelector(".cs-hero__down");
      const desc = r.querySelector(".cs-hero__desc");
      const btnWrap = r.querySelector(".cs-hero__down-wrap");
      r.classList.add("ready");

      if (reduced) {
        b.style.setProperty("--p", "1");
        b.classList.add("is-in");
        gsap.set([title, btn, desc], { opacity: 1, y: 0 });
        return;
      }

      if (vw <= bp.medium) {
        // Compact: the dashboard plays through on its own (reference "full video").
        b.classList.add("is-in");
        gsap.fromTo(b, { "--p": 0 }, { "--p": 1, duration: INTRO, ease: "power1.inOut" });
        gsap.fromTo(
          [title, btn, desc],
          { y: 80, opacity: 0 },
          { y: 0, opacity: 1, ease: "power2.out", stagger: 0.1, duration: 1, delay: heroPlayed ? 0 : 2 }
        );
        heroPlayed = true;
        return;
      }

      const replay = heroPlayed;
      const lenisNow = lenisRef.current;
      b.style.setProperty("--p", "0");
      if (replay) {
        // Returning to the page: the scroll sequence eases in instead of the launch.
        b.classList.add("is-in", "no-intro");
        gsap.fromTo(b, { y: 40, opacity: 0, scale: 0.95 }, { y: 0, opacity: 1, scale: 1, ease: "power2.inOut", duration: 1.5, delay: 0.5 });
      } else {
        holding.current = true;
        lenisNow?.stop();
        b.classList.add("is-in");
      }
      gsap.fromTo(
        [title, btn],
        { y: 80, opacity: 0 },
        { y: 0, opacity: 1, ease: "power2.inOut", stagger: 0.25, duration: 2, delay: replay ? 0 : 2 }
      );

      const startScroll = () => {
        heroPlayed = true;
        holding.current = false;
        lenisRef.current?.start();
        gsap.to(r, {
          yPercent: -6,
          ease: "none",
          scrollTrigger: { trigger: r, start: "top top", end: "bottom bottom", scrub: true },
        });
        gsap.fromTo(
          btnWrap,
          { scale: 1, opacity: 1 },
          {
            opacity: 0,
            y: -10,
            ease: "none",
            scrollTrigger: { trigger: r, start: "top top", end: "top+=250px top", scrub: true },
          }
        );
        gsap.fromTo(
          desc,
          { y: 80, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            ease: "none",
            scrollTrigger: {
              trigger: r,
              start: "top top",
              end: "bottom bottom",
              scrub: true,
              onUpdate: ({ progress }) => b.style.setProperty("--p", progress.toFixed(4)),
            },
          }
        );
      };
      const call = gsap.delayedCall(replay ? 0 : INTRO, startScroll);
      return () => {
        call.kill();
        holding.current = false;
        lenisRef.current?.start();
      };
    },
    () => {
      const r = root.current!;
      gsap.set([r.querySelector(".cs-hero__title"), r.querySelector(".cs-hero__down"), r.querySelector(".cs-hero__desc")], {
        y: 40,
        opacity: 0,
      });
    }
  );

  const scrollDown = () => {
    const y = window.innerWidth > bp.small ? window.innerHeight * 2 : window.innerHeight;
    if (lenis) lenis.scrollTo(y, { duration: 2 });
    else window.scrollTo({ top: y, behavior: "smooth" });
  };

  return (
    <header ref={root} className="cs-hero" data-theme="light" aria-labelledby="hero-title">
      <div className="cs-hero__stage">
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
          <p className="cs-hero__desc">
            MBS Ventures brings together operating businesses in workforce services, finance, infrastructure, food and
            education, across India, the USA and Australia, built company by company since {facts.firstYear}.
          </p>
        </div>
        <span className="cs-hero__down-wrap">
          <button type="button" className="cs-hero__down" aria-label="Scroll down" onClick={scrollDown}>
            <span className="cs-hero__down-pill">
              <ArrowDown strokeWidth={1.5} aria-hidden="true" />
            </span>
          </button>
        </span>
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
