export const dynamic = "force-static";
import { ImageResponse } from "next/og";

export const alt = "MBS Ventures — Thirteen companies. One enduring group.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  const bars = Array.from({ length: 13 }, (_, i) => i);
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 72,
          color: "white",
          background: "radial-gradient(circle at 80% 10%, #4a52ff 0%, #2b30d9 40%, #14177a 100%)",
          fontFamily: "sans-serif",
          position: "relative",
        }}
      >
        <div style={{ display: "flex", fontSize: 30, letterSpacing: -1 }}>
          <b>MBS</b>&nbsp;Ventures
        </div>
        <div style={{ display: "flex", position: "absolute", right: 72, bottom: 0, alignItems: "flex-end", gap: 10 }}>
          {bars.map((i) => (
            <div
              key={i}
              style={{ width: 22, height: 120 + i * 22, background: "rgba(255,255,255,0.16)", borderTop: "2px solid rgba(255,255,255,0.7)" }}
            />
          ))}
        </div>
        <div style={{ display: "flex", flexDirection: "column", fontSize: 92, lineHeight: 0.95, letterSpacing: -4, fontWeight: 600 }}>
          <span>Thirteen companies.</span>
          <span>One enduring group.</span>
        </div>
      </div>
    ),
    size
  );
}
