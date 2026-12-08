"use client";

import { useEffect, useRef } from "react";
import { gsap } from "@/lib/gsap";

/** Soft follower cursor for fine pointers. Grows over links, shows a label over [data-cursor-label]. */
export function Cursor() {
  const dot = useRef<HTMLDivElement>(null);
  const label = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = dot.current;
    if (!el) return;
    const mq = window.matchMedia("(pointer: fine) and (prefers-reduced-motion: no-preference)");
    if (!mq.matches) return;
    document.documentElement.classList.add("has-cursor");
    const xTo = gsap.quickTo(el, "x", { duration: 0.45, ease: "power3.out" });
    const yTo = gsap.quickTo(el, "y", { duration: 0.45, ease: "power3.out" });
    let shown = false;
    const move = (e: PointerEvent) => {
      if (!shown) {
        gsap.set(el, { x: e.clientX, y: e.clientY });
        gsap.to(el, { autoAlpha: 1, duration: 0.3 });
        shown = true;
      }
      xTo(e.clientX);
      yTo(e.clientY);
      const t = e.target as HTMLElement | null;
      const lab = t?.closest<HTMLElement>("[data-cursor-label]");
      const link = t?.closest("a,button,[data-cursor='link']");
      if (lab) {
        if (label.current) label.current.textContent = lab.dataset.cursorLabel ?? "";
        el.dataset.state = "label";
      } else el.dataset.state = link ? "link" : "";
    };
    const leave = () => {
      gsap.to(el, { autoAlpha: 0, duration: 0.3 });
      shown = false;
    };
    window.addEventListener("pointermove", move, { passive: true });
    document.addEventListener("pointerleave", leave);
    return () => {
      window.removeEventListener("pointermove", move);
      document.removeEventListener("pointerleave", leave);
      document.documentElement.classList.remove("has-cursor");
    };
  }, []);

  return (
    <div
      ref={dot}
      aria-hidden="true"
      className="cursor pointer-events-none invisible fixed left-0 top-0 z-[90] mix-blend-difference"
    >
      <div className="cursor-ring -translate-x-1/2 -translate-y-1/2 rounded-full bg-white">
        <span ref={label} className="t-label block whitespace-nowrap text-ink opacity-0" />
      </div>
    </div>
  );
}
