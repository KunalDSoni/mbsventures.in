"use client";

import { useId } from "react";
import { companiesByYear, sectors, sectorById, facts } from "@/lib/data";

/* Original, data-driven artwork. Nothing here is taken from the reference site. */

/** 13 glass slabs, one per company, ordered by year; height encodes year of incorporation. */
export function YearBarsArt({ className = "" }: { className?: string }) {
  const u = useId().replace(/[^a-zA-Z0-9]/g, "");
  const min = facts.firstYear;
  const max = facts.latestYear;
  return (
    <svg viewBox="0 0 400 340" preserveAspectRatio="xMidYMid slice" className={`cs-art ${className}`} aria-hidden="true">
      <defs>
        <radialGradient id={`bg${u}`} cx=".7" cy=".1" r="1.2">
          <stop offset="0" stopColor="#3a35f0" />
          <stop offset=".75" stopColor="#07062a" />
        </radialGradient>
        <linearGradient id={`gb${u}`} x1="0" x2="1" y1="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity=".95" />
          <stop offset=".45" stopColor="#9bbcfd" stopOpacity=".4" />
          <stop offset="1" stopColor="#2e21de" stopOpacity=".05" />
        </linearGradient>
      </defs>
      <rect width="400" height="340" fill={`url(#bg${u})`} />
      {companiesByYear.map((c, i) => {
        const h = 90 + ((c.year - min) / (max - min)) * 170;
        const x = 46 + i * 24;
        return (
          <g key={c.slug} transform={`skewY(-12) translate(0 ${i * 4})`}>
            {/* inner group carries the hover "play" motion so the attribute transform stays intact */}
            <g className="cs-art__bar" style={{ animationDelay: `${-i * 0.18}s` }}>
              <rect x={x} y={300 - h} width="16" height={h} rx="2" fill={`url(#gb${u})`} />
              <rect x={x} y={300 - h} width="16" height="2" fill={sectorById[c.sector].hue} />
            </g>
          </g>
        );
      })}
    </svg>
  );
}

/** Concentric rings — one per sector, arc length proportional to its company count. */
export function SectorRingsArt({ className = "", ground = true }: { className?: string; ground?: boolean }) {
  const u = useId().replace(/[^a-zA-Z0-9]/g, "");
  return (
    <svg viewBox="0 0 400 340" preserveAspectRatio="xMidYMid slice" className={`cs-art ${className}`} aria-hidden="true">
      <defs>
        <radialGradient id={`rg${u}`} cx=".3" cy=".8" r="1.1">
          <stop offset="0" stopColor="#4655ff" />
          <stop offset=".55" stopColor="#14117a" />
          <stop offset="1" stopColor="#07062a" />
        </radialGradient>
      </defs>
      {ground && <rect width="400" height="340" fill={`url(#rg${u})`} />}
      <g transform="translate(200 172) rotate(-90)">
        {sectors.map((s, i) => {
          const r = 46 + i * 23;
          const count = companiesByYear.filter((c) => c.sector === s.id).length;
          const C = 2 * Math.PI * r;
          const len = (count / facts.count) * C * 2.2;
          return (
            <g key={s.id}>
              <circle r={r} fill="none" stroke={ground ? "white" : "#2e21de"} strokeOpacity={ground ? 0.12 : 0.15} />
              <circle
                r={r}
                fill="none"
                stroke={s.hue}
                strokeWidth="9"
                strokeLinecap="round"
                strokeDasharray={`${len} ${C}`}
                className="cs-art__ring"
                style={{ animationDuration: `${10 + i * 3}s`, animationDirection: i % 2 ? "reverse" : "normal" }}
              />
            </g>
          );
        })}
      </g>
    </svg>
  );
}

/** Animated 80px line-art glyphs for the metrics strip (rotating rings). */
export function LoopGlyph({ variant }: { variant: number }) {
  const v = variant % 4;
  return (
    <svg viewBox="0 0 80 80" className={`cs-glyph cs-glyph--${v}`} aria-hidden="true">
      {v === 0 &&
        [0, 1, 2, 3, 4].map((i) => (
          <ellipse key={i} cx="40" cy="40" rx="30" ry={6 + i * 6} className="cs-glyph__spin" style={{ animationDelay: `${-i * 0.6}s` }} />
        ))}
      {v === 1 &&
        Array.from({ length: 9 }).map((_, i) => (
          <ellipse key={i} cx="40" cy="40" rx="30" ry="11" transform={`rotate(${i * 20} 40 40)`} />
        ))}
      {v === 2 &&
        [0, 1, 2, 3, 4].map((i) => <circle key={i} cx="40" cy="40" r={8 + i * 6} className="cs-glyph__pulse" style={{ animationDelay: `${i * 0.35}s` }} />)}
      {v === 3 &&
        [0, 1, 2, 3, 4, 5].map((i) => (
          <ellipse key={i} cx="40" cy={22 + i * 7} rx={10 + Math.sin((i / 5) * Math.PI) * 22} ry="4" className="cs-glyph__spin" style={{ animationDelay: `${-i * 0.4}s` }} />
        ))}
    </svg>
  );
}
