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
/**
 * The dashboard rig. Reference: a 3.78s launch film, then a 76-frame sequence scrubbed by
 * the header's scroll progress (frame = floor(map(0→1, 1→75, p))). Measured from those
 * frames: three flat slabs arrive edge-on (seen rotated ~45°, stacked), merge into one,
 * swing round to face the camera as a bright base plate, and the panels lift off it.
 * On scroll the stack flattens and the camera pulls back — flat by ~55% of the header,
 * then holding — ending at ~55% of the viewport width.
 */
type Rig = { rx: number; rz: number; sc: number; ty: number; spread: number; gap: number; slabs: number; plate: number };
const S0 = { rx: 48, rz: -3, ty: 0.17, spread: 1 };
const FLAT_AT = 0.55;

function makeRig(board: HTMLElement) {
  const slabs = Array.from(board.querySelectorAll<HTMLElement>(".cs-slab"));
  const plate = board.querySelector<HTMLElement>(".cs-board__plate")!;
  const panes = Array.from(board.querySelectorAll<HTMLElement>(".cs-pane")).map((el) => ({
    el,
    x: Number(el.dataset.x),
    y: Number(el.dataset.y),
    z: Number(el.dataset.z),
    o: 0,
    lift: 0,
  }));
  const r: Rig = { rx: S0.rx, rz: S0.rz, sc: 1, ty: S0.ty, spread: 1, gap: 0, slabs: 0, plate: 1 };
  const apply = () => {
    const H = board.offsetHeight;
    const u = H / 585; // pane offsets are authored for the 1040×585 desktop board
    board.style.transform = `translate3d(0, ${(r.ty * H).toFixed(2)}px, 0) rotateX(${r.rx.toFixed(3)}deg) rotateZ(${r.rz.toFixed(3)}deg) scale(${r.sc.toFixed(4)})`;
    plate.style.opacity = r.plate.toFixed(3);
    slabs.forEach((sl, i) => {
      sl.style.opacity = r.slabs.toFixed(3);
      sl.style.transform = `translateZ(${(i * 150 * u * r.gap).toFixed(2)}px)`;
    });
    panes.forEach((p) => {
      const k = r.spread * p.lift;
      p.el.style.opacity = p.o.toFixed(3);
      p.el.style.transform = `translate3d(${(p.x * u * k).toFixed(2)}px, ${(p.y * u * k).toFixed(2)}px, ${(p.z * u * k + 2).toFixed(2)}px)`;
    });
  };
  return { r, panes, apply };
}

/** Scroll progress → rig (the image-sequence trajectory). */
function scrollPose(rig: ReturnType<typeof makeRig>, p: number, scFlat: number, sc0: number) {
  const x = Math.min(1, Math.max(0, p / FLAT_AT));
  const q = x * x * (3 - 2 * x);
  const { r } = rig;
  r.rx = S0.rx * (1 - q);
  r.rz = S0.rz * (1 - q);
  r.ty = S0.ty * (1 - q);
  r.sc = sc0 + (scFlat - sc0) * q;
  r.spread = 1 - q;
  rig.apply();
}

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
      const persp = r.querySelector<HTMLElement>(".cs-hero__persp")!;
      const title = r.querySelector(".cs-hero__title");
      const btn = r.querySelector(".cs-hero__down");
      const desc = r.querySelector(".cs-hero__desc");
      const btnWrap = r.querySelector(".cs-hero__down-wrap");
      r.classList.add("ready");
      const rig = makeRig(b);
      const compact = vw <= bp.medium;
      // desktop: 1040px board ends at 800px (≈55% of 1440); compact boards are sized flat in CSS
      const scFlat = compact ? 1 : 0.77;
      const sc0 = compact ? 1.05 : 0.8;
      const settle = () => {
        rig.panes.forEach((p) => ((p.o = 1), (p.lift = 1)));
        Object.assign(rig.r, { slabs: 0, plate: 1, gap: 0 });
      };

      if (reduced) {
        settle();
        scrollPose(rig, 1, scFlat, sc0);
        gsap.set([title, btn, desc], { opacity: 1, y: 0 });
        return;
      }

      const replay = heroPlayed;
      /** Launch film, rebuilt as a timeline on the rig (≈3.8s). */
      const launch = () => {
        const R = rig.r;
        Object.assign(R, { rx: 78, rz: 45, sc: sc0 * 0.34, ty: 0.62, spread: 0, gap: 1, slabs: 0, plate: 0 });
        rig.panes.forEach((p) => ((p.o = 0), (p.lift = 0)));
        rig.apply();
        const tl = gsap.timeline({ onUpdate: rig.apply });
        tl.to(R, { slabs: 1, duration: 0.5, ease: "power1.out" }, 0.15)
          .to(R, { ty: 0.05, sc: sc0 * 0.5, duration: 1.35, ease: "power2.out" }, 0.15)
          .to(R, { gap: 0, duration: 1.0, ease: "power2.inOut" }, 0.55)
          .to(R, { rz: S0.rz, rx: S0.rx, sc: sc0, ty: S0.ty, duration: 1.25, ease: "power3.inOut" }, 1.35)
          .to(R, { plate: 1, duration: 0.45, ease: "none" }, 1.75)
          .to(R, { slabs: 0, duration: 0.35, ease: "none" }, 2.0)
          .to(R, { spread: 1, duration: 0.01 }, 1.9);
        rig.panes.forEach((p, i) =>
          tl.to(p, { o: 1, duration: 0.45, ease: "power1.out" }, 2.05 + i * 0.14).to(
            p,
            { lift: 1, duration: 1.25, ease: "power3.out" },
            2.05 + i * 0.14
          )
        );
        return tl;
      };

      if (compact) {
        // Compact: the launch plays, then the board settles flat (reference "full video").
        const tl = launch();
        const end = { p: 0 };
        tl.to(end, { p: 1, duration: 1.4, ease: "power2.inOut", onUpdate: () => scrollPose(rig, end.p, scFlat, sc0) });
        gsap.fromTo(
          [title, btn, desc],
          { y: 80, opacity: 0 },
          { y: 0, opacity: 1, ease: "power2.out", stagger: 0.1, duration: 1, delay: heroPlayed ? 0 : 2 }
        );
        heroPlayed = true;
        return () => tl.kill();
      }

      const lenisNow = lenisRef.current;
      let tl: gsap.core.Timeline | null = null;
      if (replay) {
        // Returning to the page: the scroll sequence eases in instead of the launch.
        settle();
        scrollPose(rig, 0, scFlat, sc0);
        gsap.fromTo(persp, { y: 40, opacity: 0, scale: 0.95 }, { y: 0, opacity: 1, scale: 1, ease: "power2.inOut", duration: 1.5, delay: 0.5 });
      } else {
        holding.current = true;
        lenisNow?.stop();
        tl = launch();
      }
      gsap.fromTo(
        [title, btn],
        { y: 80, opacity: 0 },
        { y: 0, opacity: 1, ease: "power2.inOut", stagger: 0.25, duration: 2, delay: replay ? 0 : 2 }
      );

      const startScroll = () => {
        heroPlayed = true;
        holding.current = false;
        settle();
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
              onUpdate: ({ progress }) => scrollPose(rig, progress, scFlat, sc0),
              onRefresh: ({ progress }) => scrollPose(rig, progress, scFlat, sc0),
            },
          }
        );
      };
      const call = gsap.delayedCall(replay ? 0 : INTRO, startScroll);
      return () => {
        call.kill();
        tl?.kill();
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
      <span className="cs-slab" />
      <span className="cs-slab" />
      <span className="cs-slab" />
      <div className="cs-board__plate" />
      <div className="cs-pane cs-pane--a" data-x="-24" data-y="-16" data-z="100">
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

      <div className="cs-pane cs-pane--b" data-x="-36" data-y="10" data-z="60">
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

      <div className="cs-pane cs-pane--c" data-x="32" data-y="-20" data-z="140">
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

      <div className="cs-pane cs-pane--d" data-x="46" data-y="4" data-z="85">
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
