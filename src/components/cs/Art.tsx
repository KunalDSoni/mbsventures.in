"use client";

/* Original, data-driven artwork. Nothing here is taken from the reference site. */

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
