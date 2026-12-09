"use client";

import dynamic from "next/dynamic";
import { useRef } from "react";
import { companies, companiesByYear, sectors, sectorById, facts } from "@/lib/data";
import { CsButton } from "./CsButton";
import { useScrollFrame, clamp01 } from "./useScrollFrame";

const NeonPanes = dynamic(() => import("./fx/NeonPanes").then((m) => m.NeonPanes), { ssr: false });

/**
 * Reference ("studio-highlights"): a sticky wordmark on the light ground that the
 * dark (#040313) block scrolls over; a centred headline + button + product view;
 * a left-set statement; a 2×2 card grid (#0D111D, r 12); and a rolling "For …"
 * list whose lines brighten as they pass the label.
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
const accents = ["#7b6cf6", "#34a36c", "#3488a3", "#ffffff", "#e85030"];

export function Showcase() {
  const listRef = useRef<HTMLDivElement>(null);
  const forRef = useRef<HTMLParagraphElement>(null);

  useScrollFrame(listRef, (reduced) => {
    const list = listRef.current;
    const label = forRef.current;
    if (!list || !label) return;
    const anchor = label.getBoundingClientRect().top + label.offsetHeight / 2;
    const lh = label.offsetHeight * 1.26;
    list.querySelectorAll<HTMLElement>("li").forEach((li) => {
      const b = li.getBoundingClientRect();
      const d = Math.abs(b.top + b.height / 2 - anchor) / lh;
      li.style.setProperty("--lit", reduced ? "1" : (1 - clamp01(d - 0.4)).toFixed(3));
    });
  });

  return (
    <section className="cs-show" aria-labelledby="show-title">
      <div className="cs-show__mark" data-theme="light">
        <p className="cs-show__wordmark">
          MBS Ventures <span>Portfolio</span>
        </p>
      </div>

      <div className="cs-show__dark" data-theme="dark">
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
          <div className="cs-tile cs-tile--wide">
            <h4>Incorporations by year</h4>
            <YearChart />
          </div>
          <div className="cs-tile">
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
          <div className="cs-tile">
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
          <div className="cs-tile cs-tile--wide">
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

        <div ref={listRef} className="cs-show__for">
          <div className="cs-show__for-sticky">
            <p ref={forRef} className="cs-show__for-label">
              Across
            </p>
          </div>
          <ul>
            {across.map((a, i) => (
              <li key={`${a}${i}`} style={{ ["--accent" as string]: accents[i % accents.length] }}>
                {a}
              </li>
            ))}
          </ul>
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
          <span key={y} style={{ ["--n" as string]: n }} title={`${y}: ${n}`}>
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
