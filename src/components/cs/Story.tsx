"use client";

import { useRef } from "react";
import { facts } from "@/lib/data";
import { gsap, ScrollTrigger, bellEase } from "@/lib/gsap";
import { useSectionAnim } from "./useSectionAnim";
import { StoryFilm } from "./fx/StoryFilm";

/**
 * Reference ("reasons"), from its GSAP setup:
 *  - 400vh section pulled up 50vh; a sticky 100vh background; one 100vh title block per scene.
 *  - Each block's ScrollTrigger runs from its top at the viewport bottom to its top at the
 *    viewport top. Entering makes that scene active; its overlay opacity is
 *    1 − sin(progress·π) (the last scene clears for good past halfway), so scenes cross
 *    through a solid colour. The first scene's overlay is blueberry (#2e21de) until its
 *    halfway point, then the light ground (#f7f9ff).
 *  - Headline: y 20→−20 with opacity on a bell ease (0→1→0), start "top+=100px bottom",
 *    end "top top". Supporting line: y −20→20 on the same bell, "top bottom" → "top center".
 */
const stages = [
  { title: `It began in ${facts.firstYear} with a single payroll management company`, sub: "" },
  {
    title: "Over two decades, the group added company after company, sector by sector…",
    sub: "Like corporate services in 2011, forex in 2014 and HR-tech in 2018",
  },
  { title: `Leading to thirteen operating companies across India, the USA and Australia`, sub: "" },
];

export function Story() {
  const root = useRef<HTMLElement>(null);
  const overlay = useRef<HTMLDivElement>(null);
  const stageP = useRef(0);

  useSectionAnim(
    root,
    ({ reduced }) => {
      const el = root.current!;
      const ov = overlay.current!;
      const blocks = Array.from(el.querySelectorAll<HTMLElement>(".cs-story__stage"));
      if (reduced) {
        ov.style.opacity = "0";
        gsap.set(el.querySelectorAll(".cs-story__title, .cs-story__sub"), { opacity: 1, y: 0 });
        stageP.current = 0.5;
        return;
      }
      const n = blocks.length;
      const vals = blocks.map(() => 1);
      let active = 0;
      let firstColor = "#2e21de";
      const paint = () => {
        ov.style.opacity = String(vals[active]);
        ov.style.backgroundColor = active === 0 ? firstColor : "#f7f9ff";
      };
      paint();

      blocks.forEach((b, r) => {
        const activate = () => {
          active = r;
          paint();
        };
        ScrollTrigger.create({
          trigger: b,
          start: "top bottom",
          end: "top top",
          onEnter: activate,
          onEnterBack: activate,
          onUpdate: ({ progress: S }) => {
            const T = Number(Math.sin(S * Math.PI).toFixed(2));
            vals[r] = r + 1 < n ? 1 - T : S > 0.5 ? 0 : 1 - T;
            if (r === 0) firstColor = S > 0.5 ? "#f7f9ff" : "#2e21de";
            if (r === active) {
              stageP.current = r + S;
              paint();
            }
          },
        });

        gsap.fromTo(
          b.querySelector(".cs-story__title"),
          { y: 20, opacity: 0 },
          {
            y: -20,
            opacity: 1,
            ease: bellEase(),
            scrollTrigger: { trigger: b.querySelector(".cs-story__title"), start: () => "top+=100px bottom", end: () => "top top", scrub: true },
          }
        );
        const sub = b.querySelector(".cs-story__sub");
        if (sub && sub.textContent) {
          gsap.fromTo(
            sub,
            { y: -20, opacity: 0 },
            {
              y: 20,
              opacity: 1,
              ease: bellEase(),
              scrollTrigger: { trigger: sub, start: () => "top bottom", end: () => "top center", scrub: true },
            }
          );
        }
      });
    }
  );

  return (
    <section ref={root} className="cs-story" data-theme="light" aria-label="How the group was built">
      <div className="cs-story__bg" aria-hidden="true">
        <div className="cs-scene">
          <StoryFilm progress={stageP} />
        </div>
        <div className="cs-story__shade" />
        <div ref={overlay} className="cs-story__overlay" />
      </div>

      {stages.map((s, k) => (
        <div key={k} className="cs-story__stage" style={{ ["--k" as string]: k }}>
          <h2 className="cs-story__title">{s.title}</h2>
          <p className="cs-story__sub">{s.sub}</p>
        </div>
      ))}
    </section>
  );
}
