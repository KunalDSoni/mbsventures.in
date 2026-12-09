"use client";

import { useEffect, useRef } from "react";

/**
 * "Build better / Grow beyond": a headline over a hidden grid of half-circles.
 *  - Fine pointer: each shape reveals the first time the pointer passes over it.
 *    Its outline draws in (1.5s), then its fill fades in (1.5s, after 1s).
 *    A dot cursor (white + difference blend, so it reads black on paper and
 *    inverts over colour) follows the pointer inside the section.
 *  - Touch: once the section is in view, every shape reveals in random order, 250ms apart.
 *  - Reduced motion: all shapes are shown at once, with no draw-in.
 */
const SHAPES: { d: string; fill?: string }[] = [
  { d: "M728.5 440c-79.387 0-143.812 63.908-144.5 143h289c-.688-79.095-65.113-143-144.5-143z", fill: "var(--g-white)" },
  { d: "M438.212 294.232c-80.068 0-145.044 64.347-145.738 143.982h291.475c-.694-79.639-65.67-143.982-145.737-143.982z" },
  { d: "M438.301 147.77c0 80.067 64.347 145.043 143.982 145.738V2.032c-79.639.694-143.982 65.67-143.982 145.738z" },
  { d: "M584 438H292c.695 79.648 65.79 144 146.002 144S583.305 517.648 584 438z", fill: "var(--g-red)" },
  { d: "M147.633 294.127V1C67.543 1.698 2.835 67.044 2.835 147.565c0 80.522 64.708 145.864 144.798 146.562z", fill: "var(--g-sand)" },
  { d: "M292.43 147.564C292.43 67.043 227.718 1.698 147.632 1v293.127c80.09-.698 144.798-66.042 144.798-146.563z", fill: "var(--g-black)" },
  { d: "M1021 437.5c0 79.937 64.35 144.807 144 145.5V292c-79.65.693-144 65.563-144 145.5z", fill: "var(--g-white)" },
  { d: "M292 438H1c.693 79.648 65.564 144 145.502 144 79.937 0 144.805-64.352 145.498-144z", fill: "var(--g-white)" },
  { d: "M146.738 438.214c80.067 0 145.043-64.347 145.737-143.982H1c.694 79.639 65.67 143.982 145.738 143.982z", fill: "var(--g-blue)" },
  { d: "M873.887 146.645h292.123c-.69-79.816-65.82-144.303-146.06-144.303-80.249 0-145.368 64.487-146.063 144.303z", fill: "var(--g-red)" },
  { d: "M1019.95 146.645c-80.247 0-145.368 64.49-146.064 144.302h292.124c-.69-79.816-65.82-144.302-146.06-144.302z", fill: "var(--g-sand)" },
  { d: "M874 292v291c79.648-.693 144-65.564 144-145.502 0-79.937-64.352-144.805-144-145.498z", fill: "var(--g-black)" },
  { d: "M584.102 438.769h288.592c-.687-78.85-65.022-142.558-144.298-142.558s-143.607 63.707-144.294 142.558z", fill: "var(--g-blue)" },
  { d: "M438.301 293.507V2.032c-79.638.694-143.982 65.671-143.982 145.739s64.344 145.042 143.982 145.736z", fill: "var(--g-red)" },
  { d: "M727.199 293.507V2.032c79.638.694 143.982 65.671 143.982 145.739s-64.344 145.042-143.982 145.736z", fill: "var(--g-sand)" },
  { d: "M727.199 147.77c0 80.067-64.347 145.043-143.982 145.738V2.032c79.639.694 143.982 65.67 143.982 145.738z", fill: "var(--g-white)" },
];

export function GrowBand({ lines = ["Build better", "Grow beyond"] }: { lines?: string[] }) {
  const root = useRef<HTMLElement>(null);
  const svg = useRef<SVGSVGElement>(null);
  const cursor = useRef<HTMLDivElement>(null);

  // Title reveal + touch / reduced-motion auto reveal once the section is on screen.
  useEffect(() => {
    const el = root.current;
    const paths = Array.from(svg.current?.querySelectorAll("path") ?? []);
    if (!el) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const touch = !window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    if (reduced) {
      el.classList.add("is-static");
      paths.forEach((p) => p.classList.add("is-shown"));
    }
    const timers: number[] = [];
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        el.classList.add("is-in");
        io.disconnect();
        if (touch && !reduced) {
          const order = [...paths].sort(() => Math.random() - 0.5);
          order.forEach((p, i) => timers.push(window.setTimeout(() => p.classList.add("is-shown"), 250 * i)));
        }
      },
      { threshold: 0.35 }
    );
    io.observe(el);
    return () => {
      io.disconnect();
      timers.forEach(clearTimeout);
    };
  }, []);

  // Hover reveal + dot cursor (fine pointers only).
  useEffect(() => {
    const el = root.current;
    const dot = cursor.current;
    const s = svg.current;
    if (!el || !dot || !s) return;
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    el.classList.add("has-dot");
    const over = (e: Event) => {
      const t = e.target as Element;
      if (t.tagName === "path") t.classList.add("is-shown");
    };
    const move = (e: PointerEvent) => {
      dot.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0)`;
    };
    const enter = (e: PointerEvent) => {
      // Jump to the entry point without the follow transition, then show.
      dot.style.transition = "none";
      move(e);
      void dot.offsetWidth;
      dot.style.transition = "";
      dot.classList.add("is-shown");
    };
    const leave = () => dot.classList.remove("is-shown");
    s.addEventListener("mouseover", over);
    el.addEventListener("pointermove", move, { passive: true });
    el.addEventListener("pointerenter", enter);
    el.addEventListener("pointerleave", leave);
    return () => {
      s.removeEventListener("mouseover", over);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerenter", enter);
      el.removeEventListener("pointerleave", leave);
      el.classList.remove("has-dot");
    };
  }, []);

  return (
    <section ref={root} className="lb-grow" aria-labelledby="grow-title">
      <div className="lb-grow__inner">
        <div className="lb-grow__content">
          <h2 id="grow-title" className="lb-grow__title">
            {lines.map((l, i) => (
              <span key={l}>
                {i > 0 && <br />}
                {l}
              </span>
            ))}
          </h2>
        </div>
        <div className="lb-grow__bg">
          <svg ref={svg} width="1167" height="584" viewBox="0 0 1167 584" fill="none" aria-hidden="true" focusable="false">
            <g stroke="var(--g-sand)">
              {SHAPES.map((s, i) => (
                <path key={i} d={s.d} fill={s.fill} pathLength={1} />
              ))}
            </g>
          </svg>
        </div>
      </div>
      <div ref={cursor} className="lb-grow__cursor" aria-hidden="true" />
    </section>
  );
}
