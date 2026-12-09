"use client";

import { useEffect, useLayoutEffect, useRef } from "react";
import { gsap, ScrollTrigger, prefersReducedMotion } from "@/lib/gsap";
import { onReady } from "@/components/ui/Motion";

export type AnimEnv = { vw: number; vh: number; reduced: boolean; firstBuild: boolean };

/**
 * Mirrors how the reference wires each homepage section:
 *  - initial states are set on mount (before paint),
 *  - the tweens/ScrollTriggers are built once the page loader is "ready",
 *  - everything is torn down (clearProps) and rebuilt when the viewport width changes.
 * `build` runs inside a gsap.context scoped to `scope`, so revert() undoes it all.
 */
const useIso = typeof window !== "undefined" ? useLayoutEffect : useEffect;

export function useSectionAnim(
  scope: React.RefObject<HTMLElement | null>,
  build: (env: AnimEnv) => void | (() => void),
  initial?: (env: AnimEnv) => void
) {
  const buildRef = useRef(build);
  const initRef = useRef(initial);
  useLayoutEffect(() => {
    buildRef.current = build;
    initRef.current = initial;
  });

  useIso(() => {
    const el = scope.current;
    if (!el) return;
    let ctx: gsap.Context | null = null;
    let extra: void | (() => void);
    let first = true;
    const env = (): AnimEnv => ({
      vw: window.innerWidth,
      vh: window.innerHeight,
      reduced: prefersReducedMotion(),
      firstBuild: first,
    });

    let init = gsap.context(() => initRef.current?.(env()), el);

    const run = () => {
      ctx?.revert();
      if (typeof extra === "function") extra();
      extra = undefined;
      ctx = gsap.context(() => {
        extra = buildRef.current(env());
      }, el);
      first = false;
    };
    const offReady = onReady(run);

    let w = window.innerWidth;
    let t = 0;
    const onResize = () => {
      if (window.innerWidth === w) return;
      w = window.innerWidth;
      window.clearTimeout(t);
      t = window.setTimeout(() => {
        ctx?.revert();
        ctx = null;
        init.revert();
        init = gsap.context(() => initRef.current?.(env()), el);
        run();
        ScrollTrigger.refresh();
      }, 150);
    };
    window.addEventListener("resize", onResize);

    return () => {
      offReady();
      window.removeEventListener("resize", onResize);
      window.clearTimeout(t);
      if (typeof extra === "function") extra();
      ctx?.revert();
      init.revert();
    };
  }, [scope]);
}
