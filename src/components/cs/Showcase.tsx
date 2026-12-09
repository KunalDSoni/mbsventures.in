"use client";

import dynamic from "next/dynamic";
import { useRef } from "react";
import { companies, companiesByYear, sectors, sectorById, facts } from "@/lib/data";
import { gsap, bp } from "@/lib/gsap";
import { CsButton } from "./CsButton";
import { useSectionAnim } from "./useSectionAnim";

const NeonPanes = dynamic(() => import("./fx/NeonPanes").then((m) => m.NeonPanes), { ssr: false });

/**
 * Reference ("studio-highlights"), from its GSAP setup:
 *  - Section pulled up 100vh over the light platform ground. A 300vh intro holds a
 *    sticky 100vh wordmark that scales .75→1 / fades in while it rises into view.
 *  - Once the intro reaches the top, the wordmark zooms ×300 (power2.inOut, over 100vh)
 *    into one letter, while a midnight copy of the wordmark fades in (opacity = progress×2),
 *    so the screen fills with the letter's dark fill.
 *  - The dark content (margin-top −210vh) fades 0→1 and settles scale 1.05→1 over the
 *    second half of that zoom.
 *  - Cards replay their animation on hover (at most every 2s); the "For" list rolls in a
 *    6s linear CSS loop under top/bottom fades.
 */
const across = [
  "Pan India",
  "Gujarat",
  "Madhya Pradesh",
  "Rajasthan",
  "Uttar Pradesh",
  "Maharashtra",
  "Southern India",
  "Delhi",
  "the USA",
  "Australia",
];

function Wordmark({ overlay = false }: { overlay?: boolean }) {
  return (
    <p className={`cs-show__wordmark${overlay ? " cs-show__wordmark--overlay" : ""}`} aria-hidden={overlay || undefined}>
      MBS Ventures{" "}
      <span>
        Portfo<i className="center-letter">l</i>io
      </span>
    </p>
  );
}

export function Showcase() {
  const root = useRef<HTMLElement>(null);

  useSectionAnim(root, ({ vw, vh, reduced }) => {
    const el = root.current!;
    const content = el.querySelector<HTMLElement>(".cs-show__dark")!;
    const inner = el.querySelector<HTMLElement>(".cs-show__inner")!;
    if (reduced || vw <= bp.small) {
      gsap.set(content, { opacity: 1 });
      return;
    }
    const intro = el.querySelector<HTMLElement>(".cs-show__intro")!;
    const logo = el.querySelector<HTMLElement>(".cs-show__logo")!;
    const wrap = el.querySelector<HTMLElement>(".cs-show__wrap")!;
    const overlay = el.querySelector<HTMLElement>(".cs-show__wordmark--overlay")!;
    const letter = wrap.querySelector<HTMLElement>(".center-letter")!;

    // Zoom origin: the centre of the chosen letter in the wrapper's own (untransformed) box.
    // The reference's letter sits at the middle of its wordmark; ours is off-centre, so the
    // fixed point also drifts to the viewport centre as the zoom runs (keeps the screen inside the ink).
    let dx = 0;
    let dy = 0;
    const measure = () => {
      const ox = Math.round(letter.offsetLeft + letter.offsetWidth / 2);
      const oy = Math.round(letter.offsetTop + letter.offsetHeight / 2 - 1);
      wrap.style.setProperty("--originX", `${ox}px`);
      wrap.style.setProperty("--originY", `${oy}px`);
      dx = window.innerWidth / 2 - ((logo.clientWidth - wrap.offsetWidth) / 2 + ox);
      dy = window.innerHeight / 2 - ((logo.clientHeight - wrap.offsetHeight) / 2 + oy);
    };
    measure();
    document.fonts?.ready.then(measure);

    const introTop = () => intro.getBoundingClientRect().top + window.scrollY;
    // g: scroll position where the intro's bottom meets the viewport bottom.
    const g = () => introTop() + intro.offsetHeight - vh;

    const ground = el.querySelector<HTMLElement>(".cs-show__ground")!;
    const S = { x: 1 };
    gsap.to(S, {
      x: 300,
      ease: "power2.inOut",
      onUpdate: function (this: gsap.core.Tween) {
        const p = this.progress();
        const d = 1 - Math.pow(1 - Math.min(1, p / 0.5), 2); // drift done by halfway
        wrap.style.transform = `matrix(${S.x}, 0, 0, ${S.x}, ${(dx * d).toFixed(2)}, ${(dy * d).toFixed(2)})`;
        // midnight ground behind the letter closes the last slivers at the screen edges
        ground.style.opacity = String(Math.min(1, Math.max(0, (p - 0.42) / 0.16)));
      },
      scrollTrigger: {
        trigger: el,
        start: () => introTop(),
        end: () => g() - vh,
        scrub: true,
        onRefresh: measure,
        onUpdate: ({ progress }) => {
          overlay.style.opacity = String(Math.min(1, progress * 2));
        },
      },
    });
    gsap.fromTo(
      logo,
      { scale: 0.75, opacity: 0 },
      { scale: 1, opacity: 1, ease: "none", scrollTrigger: { trigger: logo, start: "top bottom", end: () => introTop(), scrub: true } }
    );
    gsap.fromTo(
      content,
      { opacity: 0 },
      { opacity: 1, ease: "none", scrollTrigger: { trigger: el, start: () => g() - vh * 1.5, end: () => g() - vh, scrub: true } }
    );
    gsap.fromTo(
      inner,
      { scale: 1.05 },
      { scale: 1, ease: "none", scrollTrigger: { trigger: el, start: () => g() - vh * 1.5, end: () => g() - vh, scrub: true } }
    );
    return () => {
      wrap.style.transform = "";
      overlay.style.opacity = "";
      ground.style.opacity = "";
    };
  });

  // Hover replays a tile's animation (reference: Rive reset + play, throttled to 2s).
  const replay = (e: React.MouseEvent<HTMLElement>) => {
    const t = e.currentTarget;
    if (t.dataset.busy === "1") return;
    t.dataset.busy = "1";
    t.classList.remove("is-replay");
    void t.offsetWidth;
    t.classList.add("is-replay");
    window.setTimeout(() => (t.dataset.busy = "0"), 2000);
  };

  return (
    <section ref={root} className="cs-show" aria-labelledby="show-title">
      <div className="cs-show__intro" aria-hidden="true">
        <div className="cs-show__logo">
          <span className="cs-show__ground" />
          <div className="cs-show__wrap">
            <Wordmark />
            <Wordmark overlay />
          </div>
        </div>
      </div>

      <div className="cs-show__dark" data-theme="light">
        <div className="cs-show__inner">
          <div className="cs-show__hero">
            <NeonPanes side="left" />
            <h2 id="show-title" className="cs-show__title">
              The portfolio index, with every company in the group in one view
            </h2>
            <CsButton href="/portfolio">Explore the portfolio</CsButton>
            <div className="cs-show__product" aria-hidden="true">
              <IndexView />
            </div>
          </div>

          <div className="cs-show__statement">
            <NeonPanes side="right" />
            <p className="cs-show__label">
              MBS Ventures <span>Portfolio</span>
            </p>
            <p className="cs-show__big">
              Thirteen companies, five sectors and one register
              <span> showing what each company does and where it operates</span>
            </p>
            <CsButton href="/portfolio">View portfolio</CsButton>
          </div>

          <div className="cs-show__grid">
            <div className="cs-show__row">
              <div className="cs-tile cs-tile--wide" onMouseEnter={replay}>
                <h4>Incorporations by year</h4>
                <YearChart />
              </div>
              <div className="cs-tile" onMouseEnter={replay}>
                <h4>Sectors</h4>
                <ul className="cs-tile__sectors">
                  {sectors.map((s) => (
                    <li key={s.id}>
                      <i style={{ background: s.hue }} />
                      <span>{s.name}</span>
                      <b>{companies.filter((c) => c.sector === s.id).length}</b>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
            <div className="cs-show__row">
              <div className="cs-tile" onMouseEnter={replay}>
                <h4>Countries</h4>
                <ul className="cs-tile__countries">
                  <li>
                    <b>India</b>
                    <span>{companies.filter((c) => !c.international).length} companies</span>
                  </li>
                  <li>
                    <b>USA</b>
                    <span>KPO services</span>
                  </li>
                  <li>
                    <b>Australia</b>
                    <span>KPO services</span>
                  </li>
                </ul>
              </div>
              <div className="cs-tile cs-tile--wide" onMouseEnter={replay}>
                <h4>Company index</h4>
                <table className="cs-tile__table">
                  <tbody>
                    {companiesByYear.slice(-5).map((c) => (
                      <tr key={c.slug}>
                        <td>{c.short}</td>
                        <td>{sectorById[c.sector].name.split(" ")[0]}</td>
                        <td>{c.year}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          <div className="cs-show__for">
            <p className="cs-show__for-label">Across</p>
            <div className="cs-roll" aria-label={`Across ${across.join(", ")}`} role="img">
              {[0, 1].map((copy) => (
                <ul key={copy} className={`cs-roll__list${copy ? " cs-roll__list--ghost" : ""}`} aria-hidden="true">
                  {across.map((a) => (
                    <li key={a} className="cs-roll__item">
                      <span>{a}</span>
                    </li>
                  ))}
                </ul>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function YearChart() {
  const ys = Array.from({ length: facts.latestYear - facts.firstYear + 1 }, (_, i) => facts.firstYear + i);
  return (
    <div className="cs-tile__bars">
      {ys.map((y) => {
        const n = companies.filter((c) => c.year === y).length;
        return (
          <span key={y} style={{ ["--n" as string]: n, ["--i" as string]: y - facts.firstYear }} title={`${y}: ${n}`}>
            <em>{String(y).slice(2)}</em>
          </span>
        );
      })}
    </div>
  );
}

function IndexView() {
  return (
    <div className="cs-index">
      <div className="cs-index__bar">
        <span className="cs-index__brand">MBS Ventures · Portfolio index</span>
        <span className="cs-index__chips">
          <i className="on">All {facts.count}</i>
          {sectors.map((s) => (
            <i key={s.id}>{s.name.split(" ")[0]}</i>
          ))}
        </span>
      </div>
      <div className="cs-index__cols">
        <span>Company</span>
        <span>Business</span>
        <span>Regions</span>
        <span>Year</span>
      </div>
      {companiesByYear.slice(0, 9).map((c) => (
        <div key={c.slug} className="cs-index__row">
          <span>
            <i style={{ background: sectorById[c.sector].hue }} />
            {c.name}
          </span>
          <span>{c.business}</span>
          <span>{c.regions}</span>
          <span>{c.year}</span>
        </div>
      ))}
    </div>
  );
}
