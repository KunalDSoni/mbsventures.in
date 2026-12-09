"use client";

import { useEffect, useRef, useState } from "react";

export type StatRow = { value: number; prefix?: string; label: string; plain?: boolean };

function Count({ to, plain }: { to: number; plain?: boolean }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [n, setN] = useState(to);
  useEffect(() => {
    const el = ref.current;
    if (!el || plain || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        const t0 = performance.now();
        const step = (t: number) => {
          const p = Math.min(1, (t - t0) / 1600);
          setN(Math.round(to * (1 - Math.pow(1 - p, 4))));
          if (p < 1) raf = requestAnimationFrame(step);
        };
        raf = requestAnimationFrame(step);
      },
      { threshold: 0.6 }
    );
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [to, plain]);
  return <span ref={ref}>{n}</span>;
}

/** Black band of oversized figures, each on its own ruled row. */
export function StatRows({ rows, id }: { rows: StatRow[]; id?: string }) {
  return (
    <section id={id} className="lb-stats" aria-label="Key figures">
      <div className="sq-wrap">
        <ul>
          {rows.map((r, i) => (
            <li key={r.label} className="lb-stats__row" data-sq-reveal style={{ ["--d" as string]: i }}>
              <span className="lb-stats__num">
                {r.prefix}
                <Count to={r.value} plain={r.plain} />
              </span>
              <span className="lb-stats__label">{r.label}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
