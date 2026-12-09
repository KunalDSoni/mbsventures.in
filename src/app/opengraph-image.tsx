export const dynamic = "force-static";
import { ImageResponse } from "next/og";

export const alt = "MBS Ventures — We build the lasting companies that keep business moving.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// Site palette (src/app/sq.css).
const paper = "#fbf7f0";
const ink = "#0b0b0b";
const ink2 = "rgba(11, 11, 11, 0.62)";
const line = "rgba(11, 11, 11, 0.14)";
const green = "#007354";

const headline = "We build the lasting companies that keep business moving.";

/** A Google font subset to `text`; null (offline build) falls back to the default font. */
async function loadFont(family: string, text: string): Promise<ArrayBuffer | null> {
  try {
    const css = await (
      await fetch(`https://fonts.googleapis.com/css2?family=${family}:wght@400&text=${encodeURIComponent(text)}`)
    ).text();
    const src = css.match(/src: url\((.+?)\) format\('(?:opentype|truetype)'\)/)?.[1];
    if (!src) return null;
    const res = await fetch(src);
    return res.ok ? await res.arrayBuffer() : null;
  } catch {
    return null;
  }
}

const stats = [
  ["13", "operating companies"],
  ["5", "sectors"],
  ["2004", "first incorporation"],
  ["3", "countries"],
];

const uiText = `MBS Ventures mbsventures.in ${stats.flat().join(" ")}`;

export default async function OpengraphImage() {
  const [serif, sans] = await Promise.all([loadFont("Newsreader", headline), loadFont("Inter", uiText)]);
  const fonts = [
    ...(serif ? [{ name: "Newsreader", data: serif, weight: 400 as const, style: "normal" as const }] : []),
    ...(sans ? [{ name: "Inter", data: sans, weight: 400 as const, style: "normal" as const }] : []),
  ];
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "56px 72px",
          background: paper,
          color: ink,
          fontFamily: sans ? "Inter" : "sans-serif",
        }}
      >
        {/* Header: the logo mark and wordmark over a rule, as on the site. */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", paddingBottom: 24, borderBottom: `2px solid ${ink}` }}>
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <svg width="44" height="44" viewBox="0 0 22 22">
              <rect x="1" y="1" width="20" height="20" fill="none" stroke={ink} strokeWidth="1.6" />
              <rect x="5.5" y="9" width="2.6" height="9" fill={ink} />
              <rect x="9.7" y="5" width="2.6" height="13" fill={ink} />
              <rect x="13.9" y="11.5" width="2.6" height="6.5" fill={ink} />
            </svg>
            <div style={{ display: "flex", fontSize: 34, letterSpacing: -1 }}>MBS Ventures</div>
          </div>
          <div style={{ display: "flex", fontSize: 24, color: ink2 }}>mbsventures.in</div>
        </div>

        {/* The homepage statement, with "lasting" circled in green. */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            fontFamily: serif ? "Newsreader" : "serif",
            fontSize: 76,
            lineHeight: 1.15,
            letterSpacing: -2,
          }}
        >
          <div style={{ display: "flex", alignItems: "center" }}>
            <span>We build the&nbsp;</span>
            <span style={{ border: `3px solid ${green}`, borderRadius: 999, padding: "0 16px", marginLeft: -10, marginRight: 8 }}>
              lasting
            </span>
            <span>companies</span>
          </div>
          <span>that keep business moving.</span>
        </div>

        {/* Stats strip. */}
        <div style={{ display: "flex", gap: 56, paddingTop: 24, borderTop: `1px solid ${line}` }}>
          {stats.map(([n, label]) => (
            <div key={label} style={{ display: "flex", alignItems: "baseline", gap: 12 }}>
              <span style={{ fontSize: 40, letterSpacing: -1 }}>{n}</span>
              <span style={{ fontSize: 22, color: ink2 }}>{label}</span>
            </div>
          ))}
        </div>
      </div>
    ),
    { ...size, fonts: fonts.length ? fonts : undefined }
  );
}
