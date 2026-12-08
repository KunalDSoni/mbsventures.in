"use client";

import { useRef, type ElementType, type ReactNode, type ComponentPropsWithoutRef } from "react";
import { gsap, ScrollTrigger, SplitText, useGSAP } from "@/lib/gsap";

/** Runs `fn` once the intro has finished (or immediately if it already has). */
export function onReady(fn: () => void) {
  if (typeof document === "undefined") return () => {};
  if (document.documentElement.dataset.ready === "1") {
    fn();
    return () => {};
  }
  window.addEventListener("mbs:ready", fn, { once: true });
  return () => window.removeEventListener("mbs:ready", fn);
}

type SplitProps<T extends ElementType> = {
  as?: T;
  children: ReactNode;
  className?: string;
  /** "load" animates on mount (after intro); "scroll" when in view. */
  trigger?: "load" | "scroll";
  delay?: number;
  stagger?: number;
} & Omit<ComponentPropsWithoutRef<T>, "children" | "className">;

/** Masked line-by-line headline reveal. */
export function SplitReveal<T extends ElementType = "h2">({
  as,
  children,
  className,
  trigger = "scroll",
  delay = 0,
  stagger = 0.09,
  ...rest
}: SplitProps<T>) {
  const Tag = (as ?? "h2") as ElementType;
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const el = ref.current;
      if (!el) return;
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        let split: SplitText | null = null;
        let off = () => {};
        const run = () => {
          split = SplitText.create(el, {
            type: "lines",
            mask: "lines",
            linesClass: "split-line",
            autoSplit: true,
            onSplit(self) {
              gsap.set(el, { visibility: "visible" });
              return gsap.from(self.lines, {
                yPercent: 108,
                duration: 1.25,
                stagger,
                delay,
                ease: "expo.out",
                scrollTrigger:
                  trigger === "scroll" ? { trigger: el, start: "top 88%", once: true } : undefined,
              });
            },
          });
        };
        if (trigger === "load") off = onReady(run);
        else run();
        return () => {
          off();
          split?.revert();
        };
      });
      mm.add("(prefers-reduced-motion: reduce)", () => {
        gsap.set(el, { visibility: "visible" });
      });
      return () => mm.revert();
    },
    { scope: ref }
  );

  return (
    <Tag ref={ref} data-reveal className={className} {...rest}>
      {children}
    </Tag>
  );
}

/** Fade-and-rise for blocks of content. Children with [data-stagger] animate in sequence. */
export function Rise({
  children,
  className,
  as,
  delay = 0,
  y = 28,
  trigger = "scroll",
  ...rest
}: {
  children: ReactNode;
  className?: string;
  as?: ElementType;
  delay?: number;
  y?: number;
  trigger?: "load" | "scroll";
} & Record<string, unknown>) {
  const Tag = (as ?? "div") as ElementType;
  const ref = useRef<HTMLElement>(null);
  useGSAP(
    () => {
      const el = ref.current;
      if (!el) return;
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const items = el.querySelectorAll("[data-stagger]");
        const targets = items.length ? items : [el];
        gsap.set(el, { visibility: "visible" });
        gsap.set(targets, { autoAlpha: 0, y });
        let off = () => {};
        const play = () =>
          gsap.to(targets, {
            autoAlpha: 1,
            y: 0,
            duration: 1.2,
            delay,
            stagger: 0.08,
            ease: "expo.out",
            scrollTrigger: trigger === "scroll" ? { trigger: el, start: "top 90%", once: true } : undefined,
          });
        if (trigger === "load") off = onReady(play);
        else play();
        return () => off();
      });
      mm.add("(prefers-reduced-motion: reduce)", () => {
        gsap.set(el, { visibility: "visible" });
      });
      return () => mm.revert();
    },
    { scope: ref }
  );
  return (
    <Tag ref={ref} data-reveal className={className} {...rest}>
      {children}
    </Tag>
  );
}

/** Animated counter. Counts once when scrolled into view. */
export function Counter({
  value,
  className,
  plain = false,
}: {
  value: number;
  className?: string;
  /** No thousands separator (years) */
  plain?: boolean;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const fmt = (n: number) => (plain ? String(Math.round(n)) : Math.round(n).toLocaleString("en-IN"));
  useGSAP(
    () => {
      const el = ref.current;
      if (!el) return;
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const from = plain ? Math.max(0, value - 40) : 0;
        const obj = { n: from };
        el.textContent = fmt(from);
        gsap.to(obj, {
          n: value,
          duration: 2.2,
          ease: "expo.out",
          scrollTrigger: { trigger: el, start: "top 92%", once: true },
          onUpdate: () => {
            el.textContent = fmt(obj.n);
          },
        });
      });
      return () => mm.revert();
    },
    { scope: ref }
  );
  return (
    <span className={className}>
      <span className="sr-only">{fmt(value)}</span>
      <span ref={ref} aria-hidden="true">
        {fmt(value)}
      </span>
    </span>
  );
}

export { ScrollTrigger };
