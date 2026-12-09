"use client";

import Lenis from "lenis";
import { usePathname, useRouter } from "next/navigation";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { gsap, ScrollTrigger, prefersReducedMotion } from "@/lib/gsap";
import { Monogram } from "@/components/ui/Logo";

type ExperienceCtx = {
  lenis: Lenis | null;
  navigate: (href: string) => void;
  scrollTo: (target: string | number | HTMLElement, immediate?: boolean) => void;
};

const Ctx = createContext<ExperienceCtx>({
  lenis: null,
  navigate: () => {},
  scrollTo: () => {},
});

export const useExperience = () => useContext(Ctx);

const useIsoLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

export function ExperienceProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [lenis, setLenis] = useState<Lenis | null>(null);
  const overlay = useRef<HTMLDivElement>(null);
  const pending = useRef<{ hash: string | null } | null>(null);
  const first = useRef(true);

  /* ── Smooth scroll ─────────────────────────────────────── */
  useEffect(() => {
    if (prefersReducedMotion()) return;
    // Reference: Lenis defaults (lerp .1, smoothWheel), driven by the GSAP ticker,
    // with manual scroll restoration so ScrollTriggers always measure from the top.
    const l = new Lenis({ anchors: false });
    l.on("scroll", ScrollTrigger.update);
    ScrollTrigger.clearScrollMemory("manual");
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";
    const tick = (t: number) => l.raf(t * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    setLenis(l);
    return () => {
      gsap.ticker.remove(tick);
      l.destroy();
      setLenis(null);
    };
  }, []);

  const scrollTo = useCallback<ExperienceCtx["scrollTo"]>(
    (target, immediate) => {
      // Next keeps previous routes mounted but hidden, so pick the visible match.
      const el =
        typeof target === "string"
          ? ([...document.querySelectorAll<HTMLElement>(target)].find((n) => n.offsetParent !== null) ?? null)
          : target;
      if (el === null) return;
      if (lenis) lenis.scrollTo(el, { immediate, offset: 0, duration: 1.4 });
      else if (typeof el === "number") window.scrollTo({ top: el });
      else el.scrollIntoView({ behavior: immediate ? "auto" : "smooth" });
    },
    [lenis]
  );

  /* ── Intro sequence (first load only) ──────────────────── */
  useIsoLayoutEffect(() => {
    const el = overlay.current;
    if (!el) return;
    const reduce = prefersReducedMotion();
    const seen = sessionStorage.getItem("mbs-intro") === "1";
    if (reduce || seen) {
      gsap.set(el, { autoAlpha: 0 });
      document.documentElement.dataset.ready = "1";
      window.dispatchEvent(new Event("mbs:ready"));
      return;
    }
    sessionStorage.setItem("mbs-intro", "1");
    const tl = gsap.timeline({
      delay: 0.15,
      onComplete: () => {
        gsap.set(el, { autoAlpha: 0 });
      },
    });
    tl.fromTo(
      el.querySelectorAll("[data-intro-char]"),
      { yPercent: 110 },
      { yPercent: 0, duration: 1, stagger: 0.035, ease: "expo.out" }
    )
      .fromTo(
        el.querySelector("[data-intro-bar]"),
        { scaleX: 0 },
        { scaleX: 1, duration: 0.9, ease: "power3.inOut" },
        0.2
      )
      .to(el.querySelector("[data-intro-inner]"), { yPercent: -30, autoAlpha: 0, duration: 0.7, ease: "power3.in" }, "+=0.15")
      .call(() => {
        document.documentElement.dataset.ready = "1";
        window.dispatchEvent(new Event("mbs:ready"));
      })
      .to(el, { clipPath: "inset(0% 0% 100% 0%)", duration: 1.05, ease: "expo.inOut" }, "<-0.1");
    // Failsafe: never hold the page behind the intro (e.g. a long shader compile on slow GPUs).
    const failsafe = window.setTimeout(() => {
      if (tl.progress() < 1) tl.progress(1);
    }, 4500);
    return () => {
      window.clearTimeout(failsafe);
      tl.kill();
    };
  }, []);

  /* ── Page transitions ──────────────────────────────────── */
  const navigate = useCallback(
    (href: string) => {
      const url = new URL(href, window.location.href);
      const base = process.env.NEXT_PUBLIC_BASE_PATH || "";
      const current = window.location.pathname.slice(base.length).replace(/\/$/, "") || "/";
      const samePath = url.pathname === current;
      if (samePath) {
        if (url.hash) scrollTo(url.hash);
        else scrollTo(0);
        if (url.hash) history.replaceState(null, "", url.hash);
        return;
      }
      const el = overlay.current;
      if (!el || prefersReducedMotion()) {
        router.push(href);
        return;
      }
      pending.current = { hash: url.hash || null };
      lenis?.stop();
      el.querySelector<HTMLElement>("[data-intro-inner]")?.style.setProperty("visibility", "hidden");
      gsap
        .timeline()
        .set(el, { autoAlpha: 1, clipPath: "inset(100% 0% 0% 0%)" })
        .to(el, { clipPath: "inset(0% 0% 0% 0%)", duration: 0.7, ease: "expo.inOut" })
        .fromTo(
          el.querySelector("[data-mark]"),
          { autoAlpha: 0, scale: 0.85 },
          { autoAlpha: 1, scale: 1, duration: 0.4 },
          "-=0.25"
        )
        .call(() => router.push(url.pathname + url.search, { scroll: false }));
    },
    [lenis, router, scrollTo]
  );

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    const el = overlay.current;
    window.scrollTo(0, 0);
    lenis?.scrollTo(0, { immediate: true, force: true });
    lenis?.start();
    requestAnimationFrame(() => ScrollTrigger.refresh());
    const p = pending.current;
    pending.current = null;
    if (!el || !p) return;
    gsap
      .timeline({ delay: 0.12 })
      .to(el.querySelector("[data-mark]"), { autoAlpha: 0, duration: 0.25 })
      .to(el, { clipPath: "inset(0% 0% 100% 0%)", duration: 0.85, ease: "expo.inOut" }, "<")
      .set(el, { autoAlpha: 0 })
      .call(() => {
        if (p.hash) setTimeout(() => scrollTo(p.hash!), 50);
      });
  }, [pathname]); // eslint-disable-line react-hooks/exhaustive-deps

  /* Native anchor on first load */
  useEffect(() => {
    if (!lenis || !window.location.hash) return;
    const t = setTimeout(() => scrollTo(window.location.hash, true), 300);
    return () => clearTimeout(t);
  }, [lenis, scrollTo]);

  const word = "MBS Ventures";

  return (
    <Ctx.Provider value={{ lenis, navigate, scrollTo }}>
      {children}
      <div
        ref={overlay}
        aria-hidden="true"
        className="intro-overlay pointer-events-none fixed inset-0 z-[100] flex items-center justify-center bg-ultra text-white"
        style={{ clipPath: "inset(0% 0% 0% 0%)" }}
      >
        <div
          className="absolute inset-0 opacity-80"
          style={{
            background:
              "radial-gradient(120% 80% at 50% 110%, #0c1033 0%, rgba(12,16,51,0) 60%), radial-gradient(60% 50% at 80% 0%, #5b63ff 0%, rgba(91,99,255,0) 70%)",
          }}
        />
        <div data-intro-inner className="relative flex flex-col items-center gap-6">
          <div className="t-h2 flex overflow-hidden">
            {word.split("").map((ch, i) => (
              <span key={i} data-intro-char className="inline-block whitespace-pre">
                {ch}
              </span>
            ))}
          </div>
          <div className="h-px w-48 overflow-hidden bg-white/20">
            <div data-intro-bar className="h-full w-full origin-left bg-white" />
          </div>
        </div>
        <div data-mark className="invisible absolute">
          <Monogram className="h-14 w-14" />
        </div>
      </div>
    </Ctx.Provider>
  );
}
