"use client";

import dynamic from "next/dynamic";
import { useId, useRef } from "react";
import { gsap, SplitText, useGSAP } from "@/lib/gsap";
import { facts } from "@/lib/data";

const PrismField = dynamic(() => import("@/components/three/PrismField"), { ssr: false });

const statements = [
  { kicker: String(facts.firstYear), text: "It began with a single payroll management company." },
  { kicker: "Two decades", text: `Company by company, the group grew to ${facts.count}.` },
  { kicker: "Today", text: "Five sectors. Three countries. One group." },
];

/** Pinned, scroll-scrubbed storytelling over an abstract architectural field. */
export function Narrative() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const items = gsap.utils.toArray<HTMLElement>("[data-statement]");
        const splits = items.map((el) =>
          SplitText.create(el.querySelector("[data-text]")!, { type: "words", wordsClass: "inline-block" })
        );
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: root.current,
            start: "top top",
            end: "bottom bottom",
            scrub: 0.6,
          },
        });
        gsap.set(items, { autoAlpha: 1 });
        items.forEach((el, i) => {
          const words = splits[i].words;
          const kicker = el.querySelector("[data-kicker]");
          tl.fromTo(kicker, { autoAlpha: 0, y: 20 }, { autoAlpha: 1, y: 0, duration: 0.4 }, i * 2)
            .fromTo(
              words,
              { autoAlpha: 0.08, filter: "blur(10px)", y: 30 },
              { autoAlpha: 1, filter: "blur(0px)", y: 0, stagger: 0.06, duration: 0.6 },
              i * 2
            );
          if (i < items.length - 1)
            tl.to([kicker, ...words], { autoAlpha: 0, y: -30, filter: "blur(8px)", stagger: 0.02, duration: 0.5 }, i * 2 + 1.4);
        });
        tl.fromTo("[data-towers]", { scale: 1 }, { scale: 1.35, ease: "none", duration: tl.duration() }, 0);
        tl.fromTo("[data-progress]", { scaleY: 0 }, { scaleY: 1, ease: "none", duration: tl.duration() }, 0);
        return () => splits.forEach((s) => s.revert());
      });
      return () => mm.revert();
    },
    { scope: root }
  );

  return (
    <section
      ref={root}
      data-theme="dark"
      className="relative bg-ink text-white motion-safe:h-[340vh]"
      aria-label="The story of the group"
    >
      <div className="grain sticky top-0 h-[100svh] overflow-hidden motion-reduce:relative motion-reduce:h-auto">
        <Towers />
        <div className="absolute inset-0 bg-[radial-gradient(70%_60%_at_50%_50%,rgba(7,10,36,0.2)_0%,rgba(7,10,36,0.92)_100%)]" />
        <div className="absolute left-[var(--pad)] top-1/2 hidden h-40 w-px -translate-y-1/2 bg-white/15 md:block">
          <div data-progress className="h-full w-full origin-top bg-white" />
        </div>
        <div className="shell relative grid h-full place-items-center motion-reduce:gap-24 motion-reduce:py-32">
          {statements.map((s, i) => (
            <div
              key={i}
              data-statement
              className="col-start-1 row-start-1 w-full max-w-[1100px] text-center motion-safe:invisible motion-reduce:row-auto"
            >
              <p data-kicker className="t-label text-saffron">
                {s.kicker}
              </p>
              <p data-text className="t-h1 mx-auto mt-6 max-w-[17ch] text-balance">
                {s.text}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/** Abstract architectural field — deterministic so server and client agree. */
function Towers() {
  const g = `tw${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
  const cols = Array.from({ length: 46 }).map((_, i) => {
    const w = 8 + rnd() * 34;
    const h = 30 + rnd() * 62;
    const o = 0.04 + rnd() * 0.16;
    const lit = Array.from({ length: Math.floor(rnd() * 9) }).map(() => ({ y: rnd() * 0.9, o: 0.2 + rnd() * 0.6 }));
    return { i, w, h, o, lit };
  });
  let x = 0;
  return (
    <svg
      data-towers
      viewBox="0 0 1200 800"
      preserveAspectRatio="xMidYMax slice"
      className="absolute inset-0 h-full w-full origin-[50%_80%]"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={g} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#9aa1ff" stopOpacity=".7" />
          <stop offset="1" stopColor="#2b30d9" stopOpacity="0" />
        </linearGradient>
      </defs>
      {cols.map((c) => {
        const cx = x;
        x += c.w + 4 + (c.i % 5 === 0 ? 14 : 0);
        const top = 800 - (c.h / 100) * 800;
        return (
          <g key={c.i} opacity={c.o * 3}>
            <rect x={cx} y={top} width={c.w} height={800 - top} fill={`url(#${g})`} opacity={c.o} />
            <rect x={cx} y={top} width={c.w} height="1" fill="#c9ccf6" opacity=".5" />
            {c.lit.map((l, k) => (
              <rect key={k} x={cx + 2} y={top + l.y * (800 - top)} width={Math.max(2, c.w - 4)} height="2" fill="#ffffff" opacity={l.o * 0.5} />
            ))}
          </g>
        );
      })}
    </svg>
  );
}

/** Light interlude: the group introduces itself over the glass crown. */
export function Interlude() {
  return (
    <section
      data-theme="light"
      className="relative -mt-[6vh] h-[100svh] min-h-[620px] overflow-hidden rounded-t-[28px] bg-mist text-ultra"
      aria-labelledby="interlude-title"
    >
      <PrismField palette="light" layout="crown" />
      <div className="pointer-events-none relative grid h-full place-items-center px-6 text-center">
        <IntroTitle />
      </div>
    </section>
  );
}

function IntroTitle() {
  const ref = useRef<HTMLHeadingElement>(null);
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const split = SplitText.create(ref.current!, { type: "words,lines", mask: "lines" });
        gsap.set(ref.current, { visibility: "visible" });
        gsap.from(split.words, {
          yPercent: 110,
          stagger: 0.06,
          duration: 1.3,
          scrollTrigger: { trigger: ref.current, start: "top 75%" },
        });
        return () => split.revert();
      });
      return () => mm.revert();
    },
    { scope: ref }
  );
  return (
    <h2 ref={ref} id="interlude-title" data-reveal className="t-display max-w-[12ch] text-balance">
      This is MBS Ventures.
    </h2>
  );
}
