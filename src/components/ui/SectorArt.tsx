"use client";

import { useId } from "react";
import { sectorById, type SectorId } from "@/lib/data";

/** Original, abstract generative artwork for each sector — no stock imagery. */
export function SectorArt({ id, className = "" }: { id: SectorId; className?: string }) {
  const hue = sectorById[id].hue;
  const uid = `${id}-${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  return (
    <div
      className={`absolute inset-0 ${className}`}
      style={{ background: `radial-gradient(110% 90% at 75% 20%, ${hue}55 0%, #0c1033 55%, #070a24 100%)` }}
    >
      <svg viewBox="0 0 500 400" className="absolute inset-0 h-full w-full" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <defs>
          <linearGradient id={`fade-${uid}`} x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor="#fff" stopOpacity=".9" />
            <stop offset="1" stopColor={hue} stopOpacity=".05" />
          </linearGradient>
        </defs>
        {id === "business" && <Network hue={hue} />}
        {id === "finance" && <Flows hue={hue} />}
        {id === "infrastructure" && <Beams id={uid} />}
        {id === "food" && <Ripples hue={hue} />}
        {id === "education" && <Steps id={uid} hue={hue} />}
      </svg>
    </div>
  );
}

function Network({ hue }: { hue: string }) {
  const pts: [number, number][] = [];
  for (let y = 0; y < 7; y++) for (let x = 0; x < 10; x++) pts.push([60 + x * 42 + (y % 2) * 21, 70 + y * 42]);
  const hubs = [12, 25, 33, 47, 58];
  return (
    <g>
      {hubs.map((h, i) =>
        hubs.slice(i + 1).map((k) => (
          <line key={`${h}-${k}`} x1={pts[h][0]} y1={pts[h][1]} x2={pts[k][0]} y2={pts[k][1]} stroke={hue} strokeOpacity=".45" strokeWidth="1" />
        ))
      )}
      {pts.map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={hubs.includes(i) ? 7 : 2} fill={hubs.includes(i) ? "#fff" : hue} opacity={hubs.includes(i) ? 1 : 0.55}>
          {hubs.includes(i) && <animate attributeName="r" values="6;9;6" dur={`${3 + (i % 3)}s`} repeatCount="indefinite" />}
        </circle>
      ))}
    </g>
  );
}

function Flows({ hue }: { hue: string }) {
  return (
    <g fill="none">
      {Array.from({ length: 14 }).map((_, i) => {
        const y = 90 + i * 17;
        const a = 30 + i * 3;
        const d = `M-20 ${y} C 120 ${y - a}, 200 ${y + a}, 300 ${y} S 460 ${y - a}, 540 ${y}`;
        return (
          <path key={i} d={d} stroke={i === 6 ? "#fff" : hue} strokeOpacity={i === 6 ? 0.95 : 0.2 + (i % 4) * 0.12} strokeWidth={i === 6 ? 1.6 : 1}>
            <animateTransform attributeName="transform" type="translate" values={`0 0; -40 0; 0 0`} dur={`${9 + i * 0.4}s`} repeatCount="indefinite" />
          </path>
        );
      })}
    </g>
  );
}

function Beams({ id }: { id: string }) {
  return (
    <g transform="translate(250 230)">
      {Array.from({ length: 6 }).map((_, r) =>
        Array.from({ length: 6 - r }).map((__, c) => {
          const x = (c - (5 - r) / 2) * 56;
          const y = -r * 44;
          return (
            <g key={`${r}-${c}`} transform={`translate(${x} ${y})`}>
              <path d="M0 -24 L26 -10 L0 4 L-26 -10 Z" fill="#fff" opacity={0.18 + r * 0.12} />
              <path d="M-26 -10 L0 4 L0 34 L-26 20 Z" fill={`url(#fade-${id})`} opacity=".55" />
              <path d="M26 -10 L0 4 L0 34 L26 20 Z" fill={`url(#fade-${id})`} opacity=".3" />
            </g>
          );
        })
      )}
    </g>
  );
}

function Ripples({ hue }: { hue: string }) {
  return (
    <g transform="translate(250 210)" fill="none">
      {Array.from({ length: 11 }).map((_, i) => (
        <ellipse key={i} rx={20 + i * 22} ry={(20 + i * 22) * 0.42} stroke={i % 3 === 0 ? "#fff" : hue} strokeOpacity={0.9 - i * 0.07} strokeWidth="1.2">
          <animate attributeName="ry" values={`${(20 + i * 22) * 0.42};${(20 + i * 22) * 0.5};${(20 + i * 22) * 0.42}`} dur={`${5 + i * 0.3}s`} repeatCount="indefinite" />
        </ellipse>
      ))}
      <circle r="9" fill="#fff" />
    </g>
  );
}

function Steps({ id, hue }: { id: string; hue: string }) {
  return (
    <g>
      {Array.from({ length: 9 }).map((_, i) => (
        <g key={i}>
          <rect x={70 + i * 40} y={320 - i * 28} width="38" height={i * 28 + 10} fill={`url(#fade-${id})`} opacity={0.15 + i * 0.07} />
          <rect x={70 + i * 40} y={320 - i * 28} width="38" height="2" fill={i === 8 ? "#fff" : hue} />
        </g>
      ))}
    </g>
  );
}
