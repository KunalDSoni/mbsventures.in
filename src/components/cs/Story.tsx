"use client";

import { useRef } from "react";
import { facts } from "@/lib/data";
import { useScrollFrame, smooth, clamp01 } from "./useScrollFrame";
import { StoryFilm } from "./fx/StoryFilm";

/**
 * Reference ("reasons"): 3600px section pulled up 450px under the panels.
 * A 100vh sticky background holds three full-bleed scenes. Each headline scrolls
 * naturally and its opacity follows a bell around 40% of the viewport height
 * (rising width ≈ 0.5vh, falling width ≈ 0.38vh) with a ±20px counter-drift;
 * the supporting line peaks ≈110px later. Scenes cross through black at the
 * stage boundaries; a blueberry wash fades out as the section takes over.
 */
const stages = [
  { title: `It began in ${facts.firstYear} with a single payroll management company`, sub: "" },
  {
    title: "Over two decades, the group added company after company, sector by sector…",
    sub: "Like corporate services in 2011, forex in 2014 and HR-tech in 2018",
  },
  { title: `Leading to ${"thirteen"} operating companies across India, the USA and Australia`, sub: "" },
];

export function Story() {
  const root = useRef<HTMLElement>(null);
  const heads = useRef<(HTMLHeadingElement | null)[]>([]);
  const subs = useRef<(HTMLParagraphElement | null)[]>([]);
  const film = useRef<HTMLDivElement>(null);
  const wash = useRef<HTMLDivElement>(null);
  const stageP = useRef(0);

  useScrollFrame(root, (reduced) => {
    const r = root.current;
    if (!r) return;
    const vh = window.innerHeight;
    const P = -r.getBoundingClientRect().top / vh; // stage progress, 0 at section top
    stageP.current = Math.max(0, P);

    heads.current.forEach((h, k) => {
      if (!h) return;
      if (reduced) {
        h.style.opacity = "1";
        h.style.transform = "";
        return;
      }
      const y = h.getBoundingClientRect().top / vh; // 0..1 of viewport
      const peak = 0.4;
      const t = y >= peak ? 1 - (y - peak) / 0.5 : 1 - (peak - y) / 0.378;
      const o = smooth(t);
      h.style.opacity = o.toFixed(3);
      h.style.transform = `translate3d(0, ${(20 - 39 * o).toFixed(2)}px, 0)`;
      const s = subs.current[k];
      if (s) {
        const peakS = 0.3;
        const ts = y >= peakS ? 1 - (y - peakS) / 0.167 : 1 - (peakS - y) / 0.29;
        const os = smooth(ts);
        s.style.opacity = os.toFixed(3);
        s.style.transform = `translate3d(0, ${(-20 + 39 * os).toFixed(2)}px, 0)`;
      }
    });

    // Scene cross-fades through black at stage boundaries (P = 1, 2); the film
    // switches shots while the layer is fully black.
    const o0 = reduced ? 1 : 1 - clamp01((P - 0.62) / 0.38);
    const o1 = reduced ? 0 : clamp01((P - 1) / 0.3) * (1 - clamp01((P - 1.75) / 0.25));
    const o2 = reduced ? 0 : clamp01((P - 2) / 0.3);
    if (film.current) film.current.style.opacity = Math.max(o0, o1, o2).toFixed(3);
    if (wash.current) wash.current.style.opacity = reduced ? "0" : (1 - clamp01((P + 0.5) / 1.2)).toFixed(3);
  });

  return (
    <section ref={root} className="cs-story" data-theme="dark" aria-label="How the group was built">
      <div className="cs-story__bg" aria-hidden="true">
        <div ref={film} className="cs-scene">
          <StoryFilm progress={stageP} />
        </div>
        <div className="cs-story__shade" />
        <div ref={wash} className="cs-story__wash" />
      </div>

      {stages.map((s, k) => (
        <div key={k} className="cs-story__stage" style={{ ["--k" as string]: k }}>
          <h2 ref={(el) => void (heads.current[k] = el)} className="cs-story__title">
            {s.title}
          </h2>
          <p ref={(el) => void (subs.current[k] = el)} className="cs-story__sub">
            {s.sub}
          </p>
        </div>
      ))}
    </section>
  );
}
