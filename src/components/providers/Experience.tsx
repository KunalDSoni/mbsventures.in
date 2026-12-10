"use client";

import Lenis from "lenis";
import { useRouter } from "next/navigation";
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
  const [lenis, setLenis] = useState<Lenis | null>(null);
  const lenisRef = useRef<Lenis | null>(null);
  useEffect(() => {
    lenisRef.current = lenis;
  }, [lenis]);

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
    // Lenis only exists in the browser, so it is created here and handed to context consumers.
    // eslint-disable-next-line react-hooks/set-state-in-effect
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

  /* ── First load ────────────────────────────────────────── */
  // Reference default layout: the page loader reports "ready" 200ms after mount and the
  // menu bar drops in at 1.5s (y −40 → 0, opacity 0 → 1, power2.out, 2s). No overlay.
  useIsoLayoutEffect(() => {
    const reduce = prefersReducedMotion();
    const ready = () => {
      document.documentElement.dataset.ready = "1";
      window.dispatchEvent(new Event("mbs:ready"));
    };
    const menu = () => {
      document.documentElement.dataset.menu = "1";
      window.dispatchEvent(new Event("mbs:menu-enter"));
    };
    if (reduce) {
      ready();
      menu();
      return;
    }
    const t1 = window.setTimeout(ready, 200);
    const t2 = window.setTimeout(menu, 1500);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, []);

  /* ── Page transitions ──────────────────────────────────── */
  // Reference: the leaving page fades out (autoAlpha 1 → 0, .25s, power4.out); 250ms after
  // the new page mounts it fades in (.25s, delay .3s) and its loader reports ready.
  const pageEls = () =>
    [document.getElementById("main"), document.querySelector<HTMLElement>("body > footer, .cs-footer, .sq-footer")].filter(
      Boolean
    ) as HTMLElement[];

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
      if (prefersReducedMotion()) {
        router.push(href);
        return;
      }
      const hash = url.hash || null;
      const from = window.location.pathname;
      lenis?.stop();
      const els = pageEls();
      gsap.fromTo(
        els,
        { autoAlpha: 1 },
        {
          autoAlpha: 0,
          duration: 0.25,
          ease: "power4.out",
          onComplete: () => {
            // Keep the hash so the new page can react to it (e.g. open the linked accordion row).
            router.push(url.pathname + url.search + url.hash, { scroll: false });
            // Enter once the new route is live: 250ms after mount, fade in (.25s, delay .3s).
            const t0 = performance.now();
            const wait = () => {
              if (window.location.pathname === from && performance.now() - t0 < 4000) return requestAnimationFrame(wait);
              window.scrollTo(0, 0);
              lenisRef.current?.scrollTo(0, { immediate: true, force: true });
              window.setTimeout(() => {
                ScrollTrigger.refresh();
                gsap.to(pageEls(), {
                  autoAlpha: 1,
                  duration: 0.25,
                  delay: 0.3,
                  onComplete: () => {
                    gsap.set(pageEls(), { clearProps: "opacity,visibility" });
                    lenisRef.current?.start();
                    if (hash) setTimeout(() => scrollTo(hash), 50);
                  },
                });
              }, 250);
            };
            requestAnimationFrame(wait);
          },
        }
      );
    },
    [lenis, router, scrollTo]
  );


  /* Native anchor on first load */
  useEffect(() => {
    if (!lenis || !window.location.hash) return;
    const t = setTimeout(() => scrollTo(window.location.hash, true), 300);
    return () => clearTimeout(t);
  }, [lenis, scrollTo]);

  return (
    <Ctx.Provider value={{ lenis, navigate, scrollTo }}>
      {children}
    </Ctx.Provider>
  );
}
