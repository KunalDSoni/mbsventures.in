import type { CSSProperties } from "react";

export type Composition = "portfolio" | "story" | "expertise" | "dots" | "eye" | "contact";

const C = {
  black: "#007354",
  red: "#e03c39",
  blue: "#0504aa",
  stone: "#cbc1b4",
  paper: "#f0ede8",
  white: "#fff",
};

/** order → animation delay step; from → which way the shape grows in. */
const s = (o: number, from: "grow" | "up" | "down" | "left" | "right" | "fade" | "drop" = "grow") => ({
  className: `lb-s lb-s--${from}`,
  style: { "--o": o } as CSSProperties,
});

/** Flat Bauhaus-style compositions in the group palette. Shapes animate in when the parent gets .is-in. */
export function Shapes({ kind, className = "" }: { kind: Composition; className?: string }) {
  return (
    <svg viewBox="0 0 400 400" className={`lb-shapes ${className}`} aria-hidden="true" focusable="false">
      {kind === "portfolio" && (
        <>
          <rect x="0" y="0" width="200" height="400" fill={C.stone} {...s(0, "down")} />
          <rect x="200" y="0" width="200" height="400" fill={C.red} {...s(1, "up")} />
          <path d="M200 0 A200 200 0 0 1 200 400 Z" fill={C.black} {...s(2, "left")} />
          <circle cx="100" cy="300" r="100" fill={C.blue} {...s(3, "drop")} />
        </>
      )}
      {kind === "story" && (
        <>
          <rect x="0" y="0" width="400" height="400" fill={C.stone} {...s(0, "fade")} />
          <path d="M100 120 A100 100 0 0 1 300 120 Z" fill={C.paper} {...s(1, "up")} />
          <path d="M60 130 A140 140 0 0 0 340 130 Z" fill={C.red} {...s(2, "down")} />
          <path d="M100 290 A100 100 0 0 1 300 290 Z" fill={C.black} {...s(3, "up")} />
          <path d="M60 300 A140 140 0 0 0 340 300 Z" fill={C.blue} {...s(4, "down")} />
        </>
      )}
      {kind === "expertise" && (
        <>
          <rect x="0" y="0" width="400" height="200" fill={C.black} {...s(0, "down")} />
          <rect x="0" y="200" width="400" height="80" fill={C.red} {...s(1, "left")} />
          <path d="M0 200 A100 100 0 0 0 200 200 Z" fill={C.stone} {...s(2, "down")} />
          <path d="M200 200 A100 100 0 0 0 400 200 Z" fill={C.stone} {...s(3, "down")} />
          <path d="M0 280 A100 100 0 0 0 200 280 Z" fill={C.blue} {...s(4, "down")} />
          <path d="M200 280 A100 100 0 0 0 400 280 Z" fill={C.blue} {...s(5, "down")} />
        </>
      )}
      {kind === "dots" && (
        <>
          {Array.from({ length: 36 }, (_, i) => {
            const col = i % 6;
            const row = Math.floor(i / 6);
            const fill = [C.black, C.stone, C.red, C.blue, C.black, C.stone, C.red][(i * 5 + row) % 7];
            return <circle key={i} cx={50 + col * 60} cy={50 + row * 60} r="26" fill={fill} {...s(i * 0.25)} />;
          })}
        </>
      )}
      {kind === "contact" && (
        <>
          <rect x="0" y="0" width="400" height="400" fill={C.blue} {...s(0, "fade")} />
          <path d="M0 400 A200 200 0 0 1 400 400 Z" fill={C.red} {...s(1, "up")} />
          <circle cx="200" cy="140" r="70" fill={C.paper} {...s(2)} />
          <circle cx="230" cy="140" r="34" fill={C.black} {...s(3)} />
        </>
      )}
    </svg>
  );
}
