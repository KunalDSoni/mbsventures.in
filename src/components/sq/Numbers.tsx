"use client";

import { useEffect, useRef, useState } from "react";
import { companies, sectors, stats, companiesInSector } from "@/lib/data";
import { cssVars } from "./ui";

const palette: Record<string, string> = {
  business: "#8fb2e0",
  finance: "#ffffff",
  infrastructure: "#4f7fbf",
  food: "#2fa36b",
  education: "#e9e0cd",
};

function useInView<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setInView(true);
          io.disconnect();
        }
      },
      { threshold: 0.3 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return [ref, inView] as const;
}

function CountUp({ to, run, plain }: { to: number; run: boolean; plain?: boolean }) {
  const [n, setN] = useState(to);
  const started = useRef(false);
  useEffect(() => {
    if (!run || started.current || plain) return;
    started.current = true;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const from = 0;
    const t0 = performance.now();
    const dur = 1800;
    let raf = 0;
    const step = (t: number) => {
      const p = Math.min(1, (t - t0) / dur);
      const eased = 1 - Math.pow(1 - p, 4);
      setN(Math.round(from + (to - from) * eased));
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [run, to, plain]);
  return <>{n}</>;
}

/** Navy data band: large figures, hairline rules, sector breakdown bar. */
export function Numbers({ title = "A group built over two decades, one company at a time." }: { title?: string }) {
  const [ref, inView] = useInView<HTMLDivElement>();
  return (
    <section className="sq-numbers" aria-labelledby="numbers-title">
      <div className="sq-wrap" style={{ position: "relative" }}>
        <div className="sq-sechead" data-sq-reveal="fade">
          <p className="sq-mono sq-sechead__label">By the numbers</p>
          <p className="sq-mono" style={{ color: "rgba(255,255,255,.55)" }}>
            Source: group incorporation register
          </p>
        </div>
        <div className="sq-numbers__head">
          <h2 id="numbers-title" className="sq-h2" data-sq-reveal>
            {title}
          </h2>
          <p data-sq-reveal style={cssVars({ "--d": 1 })}>
            Every figure on this page is taken directly from the register of companies in the group — nothing
            estimated, nothing rounded.
          </p>
        </div>
        <div ref={ref} className={`sq-stats${inView ? " is-in" : ""}`}>
          {stats.map((s, i) => (
            <div key={s.label} className="sq-stat" style={cssVars({ "--d": i })}>
              <p className="sq-mono sq-stat__label">{s.label}</p>
              <p className="sq-stat__value">
                <CountUp to={s.value} run={inView} plain={"isYear" in s && s.isYear} />
              </p>
              {"note" in s && s.note ? <p className="sq-stat__note">{s.note}</p> : null}
            </div>
          ))}
        </div>
        <div className="sq-bars" data-sq-reveal="fade">
          <p className="sq-mono" style={{ color: "rgba(255,255,255,.55)", marginBottom: 18 }}>
            Companies by sector · {companies.length} total
          </p>
          <div className="sq-bars__track" role="img" aria-label={sectors.map((s) => `${s.name}: ${companiesInSector(s.id).length}`).join(", ")}>
            {sectors.map((s, i) => (
              <span
                key={s.id}
                className="sq-bars__seg"
                style={cssVars({ "--w": companiesInSector(s.id).length, "--c": palette[s.id], "--d": i })}
              />
            ))}
          </div>
          <ul className="sq-bars__legend">
            {sectors.map((s) => (
              <li key={s.id} style={cssVars({ "--c": palette[s.id] })}>
                <b>
                  <i />
                  {String(companiesInSector(s.id).length).padStart(2, "0")}
                </b>
                {s.name}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
