"use client";

import { useEffect, useRef } from "react";

/** Striped panel with an eye whose pupil follows the pointer. */
export function Eye() {
  const root = useRef<SVGSVGElement>(null);
  const pupil = useRef<SVGGElement>(null);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    let tx = 0;
    let ty = 0;
    let x = 0;
    let y = 0;
    const onMove = (e: PointerEvent) => {
      const r = root.current?.getBoundingClientRect();
      if (!r) return;
      const dx = e.clientX - (r.left + r.width / 2);
      const dy = e.clientY - (r.top + r.height * 0.6);
      const d = Math.hypot(dx, dy) || 1;
      const k = Math.min(1, d / 600);
      tx = (dx / d) * 34 * k;
      ty = (dy / d) * 18 * k;
    };
    const tick = () => {
      x += (tx - x) * 0.08;
      y += (ty - y) * 0.08;
      pupil.current?.setAttribute("transform", `translate(${x.toFixed(2)} ${y.toFixed(2)})`);
      raf = requestAnimationFrame(tick);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    raf = requestAnimationFrame(tick);
    return () => {
      window.removeEventListener("pointermove", onMove);
      cancelAnimationFrame(raf);
    };
  }, []);
  return (
    <svg ref={root} viewBox="0 0 400 320" className="lb-eye" aria-hidden="true" focusable="false" preserveAspectRatio="xMidYMid slice">
      <rect width="400" height="320" fill="#f0ede8" />
      {Array.from({ length: 8 }, (_, i) => (
        <rect key={i} x="0" y={i * 20} width="400" height="10" fill="#007354" className="lb-s lb-s--left" style={{ ["--o" as string]: i * 0.3 }} />
      ))}
      <rect x="0" y="160" width="400" height="160" fill="#e03c39" />
      <path d="M10 200 Q200 40 390 200 Q200 360 10 200 Z" fill="#fff" className="lb-s lb-s--grow" style={{ ["--o" as string]: 2 }} />
      <g ref={pupil}>
        <circle cx="200" cy="200" r="78" fill="#0504aa" className="lb-s lb-s--grow" style={{ ["--o" as string]: 3 }} />
        <circle cx="200" cy="200" r="38" fill="#f0ede8" className="lb-s lb-s--grow" style={{ ["--o" as string]: 4 }} />
      </g>
    </svg>
  );
}
