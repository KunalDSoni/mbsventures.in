"use client";

import { useEffect, useLayoutEffect, useRef } from "react";
import { gsap } from "@/lib/gsap";

/**
 * Calls `fn(reduced)` on every animation frame while `ref` is near the viewport.
 * Scroll-linked effects read layout here, so they track scroll position in both
 * directions (no one-shot triggers), the way the reference does.
 */
export function useScrollFrame(ref: React.RefObject<HTMLElement | null>, fn: (reduced: boolean) => void) {
  const cb = useRef(fn);
  useLayoutEffect(() => {
    cb.current = fn;
  });
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    let visible = true;
    const io = new IntersectionObserver(
      ([e]) => {
        visible = e.isIntersecting;
        if (visible) cb.current(mq.matches);
      },
      { rootMargin: "100% 0px 100% 0px" }
    );
    io.observe(el);
    const tick = () => {
      if (visible) cb.current(mq.matches);
    };
    gsap.ticker.add(tick);
    const onMq = () => cb.current(mq.matches);
    mq.addEventListener("change", onMq);
    cb.current(mq.matches);
    return () => {
      io.disconnect();
      gsap.ticker.remove(tick);
      mq.removeEventListener("change", onMq);
    };
  }, [ref]);
}

export const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
export const smooth = (t: number) => {
  const x = clamp01(t);
  return x * x * (3 - 2 * x);
};
