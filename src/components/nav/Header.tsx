"use client";

import { ChevronDown, ArrowRight } from "lucide-react";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { gsap } from "@/lib/gsap";
import { nav } from "@/lib/site";
import { sectors, companiesInSector, facts } from "@/lib/data";
import { Wordmark } from "@/components/ui/Logo";
import { TLink } from "@/components/ui/TLink";
import { PillButton } from "@/components/ui/Button";
import { useExperience } from "@/components/providers/Experience";

type MenuId = "portfolio" | "group" | null;

/** Routes whose first section is light. */
const LIGHT_TOP = new Set(["/contact"]);

function useSectionTheme(ref: React.RefObject<HTMLElement | null>, initial: "dark" | "light") {
  const [theme, setTheme] = useState<"dark" | "light">(initial);
  useEffect(() => {
    let raf = 0;
    let last = "";
    const check = () => {
      raf = 0;
      const header = ref.current;
      const y = 32;
      const stack = document.elementsFromPoint(window.innerWidth / 2, y);
      const hit = stack.find((n) => !header?.contains(n) && !(n as HTMLElement).closest(".intro-overlay"));
      const t = (hit?.closest("[data-theme]") as HTMLElement | null)?.dataset.theme ?? "light";
      if (t !== last) {
        last = t;
        setTheme(t === "dark" ? "dark" : "light");
      }
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(check);
    };
    check();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    const iv = window.setInterval(check, 600); // catches pinned / transformed sections
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      window.clearInterval(iv);
      cancelAnimationFrame(raf);
    };
  }, [ref]);
  return theme;
}

export function Header() {
  const pathname = usePathname();
  const headerRef = useRef<HTMLElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState<MenuId>(null);
  const [mobile, setMobile] = useState(false);
  const theme = useSectionTheme(headerRef, LIGHT_TOP.has(pathname) ? "light" : "dark");
  const closeTimer = useRef<number | undefined>(undefined);
  const openedAt = useRef(0);
  const { lenis } = useExperience();
  const dark = theme === "dark" && !open;

  const close = useCallback(() => setOpen(null), []);

  // Close on route change
  useEffect(() => {
    setOpen(null);
    setMobile(false);
  }, [pathname]);

  // Esc / outside click
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(null);
        setMobile(false);
      }
    };
    const onDown = (e: PointerEvent) => {
      if (!headerRef.current?.contains(e.target as Node)) setOpen(null);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onDown);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onDown);
    };
  }, []);

  // Animate mega panel
  useEffect(() => {
    const p = panelRef.current;
    if (!p) return;
    if (open) {
      gsap.to(p, { height: "auto", duration: 0.7, ease: "expo.out" });
      gsap.fromTo(
        p.querySelectorAll(`[data-menu="${open}"] [data-item]`),
        { autoAlpha: 0, y: 14 },
        { autoAlpha: 1, y: 0, duration: 0.8, stagger: 0.035, ease: "expo.out", delay: 0.08 }
      );
    } else {
      gsap.to(p, { height: 0, duration: 0.5, ease: "expo.inOut" });
    }
  }, [open]);

  // Lock scroll for mobile sheet
  useEffect(() => {
    if (mobile) lenis?.stop();
    else lenis?.start();
    document.documentElement.style.overflow = mobile ? "hidden" : "";
  }, [mobile, lenis]);

  const hoverOpen = (id: MenuId) => {
    if (!window.matchMedia("(hover: hover)").matches) return;
    window.clearTimeout(closeTimer.current);
    setOpen((o) => {
      if (o !== id) openedAt.current = performance.now();
      return id;
    });
  };
  const hoverClose = () => {
    if (!window.matchMedia("(hover: hover)").matches) return;
    closeTimer.current = window.setTimeout(close, 220);
  };

  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[120] focus:rounded-full focus:bg-white focus:px-4 focus:py-2 focus:text-ink"
      >
        Skip to content
      </a>
      <header
        ref={headerRef}
        className="pointer-events-none fixed inset-x-0 top-0 z-50 px-3 pt-3 sm:px-5 sm:pt-4"
        onMouseLeave={hoverClose}
      >
        <div
          className={`pointer-events-auto mx-auto max-w-[1220px] overflow-hidden rounded-[30px] border backdrop-blur-xl transition-[background-color,border-color,color,box-shadow] duration-500 ${
            dark
              ? "border-white/15 bg-white/[0.08] text-white"
              : "border-ink/[0.07] bg-white/80 text-ink shadow-[0_10px_40px_-20px_rgba(7,10,36,0.35)]"
          }`}
        >
          <div className="flex h-[60px] items-center justify-between pl-5 pr-2 sm:pl-6">
            <TLink href="/" aria-label="MBS Ventures — home" className="rounded-md">
              <Wordmark />
            </TLink>

            <nav aria-label="Primary" className="hidden lg:block">
              <ul className="flex items-center gap-1">
                {nav.primary.map((item) =>
                  item.menu ? (
                    <li key={item.label} onMouseEnter={() => hoverOpen(item.menu!)}>
                      <button
                        type="button"
                        aria-expanded={open === item.menu}
                        aria-controls="mega-panel"
                        onClick={() =>
                          setOpen((o) => {
                            // A click right after hover-open should not immediately close it.
                            if (o === item.menu && performance.now() - openedAt.current > 400) return null;
                            openedAt.current = performance.now();
                            return item.menu!;
                          })
                        }
                        className={`flex items-center gap-1.5 rounded-full px-4 py-2 text-[0.94rem] tracking-[-0.01em] transition-colors ${
                          open === item.menu ? "bg-ink/[0.06]" : "hover:bg-current/[0.08]"
                        }`}
                      >
                        {item.label}
                        <ChevronDown
                          className={`h-3.5 w-3.5 transition-transform duration-500 ${open === item.menu ? "rotate-180" : ""}`}
                          strokeWidth={1.75}
                        />
                      </button>
                    </li>
                  ) : (
                    <li key={item.label} onMouseEnter={() => hoverOpen(null)}>
                      <TLink
                        href={item.href}
                        aria-current={pathname === item.href ? "page" : undefined}
                        className="block rounded-full px-4 py-2 text-[0.94rem] tracking-[-0.01em] transition-colors hover:bg-current/[0.08]"
                      >
                        {item.label}
                      </TLink>
                    </li>
                  )
                )}
              </ul>
            </nav>

            <div className="flex items-center gap-2">
              <div className="hidden sm:block">
                <PillButton href="/contact" variant={dark ? "light" : "solid"}>
                  Get in touch
                </PillButton>
              </div>
              <button
                type="button"
                className={`flex h-12 items-center gap-2 rounded-full px-5 text-[0.94rem] font-medium lg:hidden ${
                  dark ? "bg-white text-ink" : "bg-ultra text-white"
                }`}
                aria-expanded={mobile}
                aria-controls="mobile-menu"
                onClick={() => setMobile(true)}
              >
                Menu
              </button>
            </div>
          </div>

          {/* Mega panel */}
          <div
            id="mega-panel"
            ref={panelRef}
            className="hidden h-0 overflow-hidden lg:block"
            onMouseEnter={() => window.clearTimeout(closeTimer.current)}
          >
            <div className="border-t border-ink/[0.07] px-6 pb-6 pt-7">
              {open === "portfolio" && (
                <div data-menu="portfolio" className="grid grid-cols-12 gap-6">
                  <div className="col-span-3" data-item>
                    <p className="t-label text-ink/60">Portfolio</p>
                    <p className="mt-4 max-w-[16rem] text-[0.95rem] leading-snug text-ink/70">
                      {facts.count} operating companies, organised across five sectors.
                    </p>
                  </div>
                  <ul className="col-span-5 grid gap-1">
                    {sectors.map((s) => (
                      <li key={s.id} data-item>
                        <TLink
                          href={`/portfolio#${s.id}`}
                          className="group flex items-baseline justify-between gap-4 rounded-xl px-3 py-2.5 transition-colors hover:bg-mist"
                        >
                          <span className="flex items-baseline gap-4">
                            <span className="t-label text-ink/60">{s.index}</span>
                            <span className="text-[1.05rem] tracking-[-0.02em]">{s.name}</span>
                          </span>
                          <span className="t-label text-ink/60 transition-colors group-hover:text-ultra">
                            {String(companiesInSector(s.id).length).padStart(2, "0")}
                          </span>
                        </TLink>
                      </li>
                    ))}
                  </ul>
                  <TLink
                    href="/portfolio"
                    data-item
                    className="group relative col-span-4 flex min-h-[220px] flex-col justify-between overflow-hidden rounded-2xl bg-ultra p-6 text-white"
                  >
                    <MenuArt />
                    <span className="t-label relative text-white/70">Index</span>
                    <span className="relative flex items-end justify-between">
                      <span className="t-h3 max-w-[12rem]">All {facts.count} companies</span>
                      <ArrowRight className="h-5 w-5 transition-transform duration-500 group-hover:translate-x-1" />
                    </span>
                  </TLink>
                </div>
              )}
              {open === "group" && (
                <div data-menu="group" className="grid grid-cols-12 gap-6">
                  <div className="col-span-3" data-item>
                    <p className="t-label text-ink/60">Group</p>
                    <p className="mt-4 max-w-[16rem] text-[0.95rem] leading-snug text-ink/70">
                      Built company by company since {facts.firstYear}.
                    </p>
                  </div>
                  <ul className="col-span-5 grid content-start gap-1">
                    {nav.group.map((g) => (
                      <li key={g.href} data-item>
                        <TLink
                          href={g.href}
                          className="group flex items-baseline justify-between rounded-xl px-3 py-3 transition-colors hover:bg-mist"
                        >
                          <span className="text-[1.05rem] tracking-[-0.02em]">{g.label}</span>
                          <span className="text-[0.85rem] text-ink/60">{g.note}</span>
                        </TLink>
                      </li>
                    ))}
                  </ul>
                  <TLink
                    href="/insights"
                    data-item
                    className="group relative col-span-4 flex min-h-[200px] flex-col justify-between overflow-hidden rounded-2xl bg-ink p-6 text-white"
                  >
                    <span className="t-label text-white/70">Chronicle</span>
                    <span className="flex items-end justify-between">
                      <span className="t-h2 tabular-nums">
                        {facts.firstYear}
                        <span className="text-white/70">–{String(facts.latestYear).slice(2)}</span>
                      </span>
                      <ArrowRight className="h-5 w-5 transition-transform duration-500 group-hover:translate-x-1" />
                    </span>
                  </TLink>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      <MobileMenu open={mobile} onClose={() => setMobile(false)} />
    </>
  );
}

function MenuArt() {
  return (
    <svg className="absolute -right-6 -top-6 h-[180px] w-[220px] opacity-60" viewBox="0 0 220 180" aria-hidden="true">
      {Array.from({ length: 13 }).map((_, i) => (
        <rect
          key={i}
          x={20 + i * 14}
          y={140 - i * 9}
          width="8"
          height={30 + i * 9}
          rx="2"
          fill="white"
          opacity={0.15 + i * 0.05}
          className="transition-transform duration-700 group-hover:-translate-y-2"
          style={{ transitionDelay: `${i * 25}ms` }}
        />
      ))}
    </svg>
  );
}

function MobileMenu({ open, onClose }: { open: boolean; onClose: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const first = useRef(true);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (first.current) {
      first.current = false;
      gsap.set(el, { autoAlpha: 0 });
      return;
    }
    if (open) {
      gsap.set(el, { autoAlpha: 1 });
      gsap.fromTo(el, { clipPath: "inset(0% 0% 100% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 0.8, ease: "expo.inOut" });
      gsap.fromTo(
        el.querySelectorAll("[data-m]"),
        { yPercent: 110 },
        { yPercent: 0, duration: 1, stagger: 0.05, ease: "expo.out", delay: 0.3 }
      );
      el.querySelector<HTMLButtonElement>("[data-close]")?.focus();
    } else {
      gsap.to(el, {
        clipPath: "inset(0% 0% 100% 0%)",
        duration: 0.6,
        ease: "expo.inOut",
        onComplete: () => {
          gsap.set(el, { autoAlpha: 0 });
        },
      });
    }
  }, [open]);

  const links = [
    { label: "Home", href: "/" },
    { label: "Portfolio", href: "/portfolio" },
    { label: "Group", href: "/group" },
    { label: "Insights", href: "/insights" },
    { label: "Contact", href: "/contact" },
  ];

  return (
    <div
      ref={ref}
      id="mobile-menu"
      role="dialog"
      aria-modal="true"
      aria-label="Menu"
      aria-hidden={!open}
      inert={!open}
      className="invisible fixed inset-0 z-[60] flex flex-col bg-ultra text-white lg:hidden"
    >
      <div className="flex h-[84px] items-center justify-between px-6 pt-3">
        <Wordmark />
        <button
          data-close
          type="button"
          onClick={onClose}
          className="flex h-12 items-center rounded-full bg-white px-5 text-[0.94rem] font-medium text-ink"
        >
          Close
        </button>
      </div>
      <nav aria-label="Mobile" className="flex flex-1 flex-col justify-center px-6">
        <ul>
          {links.map((l, i) => (
            <li key={l.href} className="overflow-hidden border-b border-white/15">
              <TLink href={l.href} onClick={onClose} className="flex items-baseline justify-between py-3">
                <span data-m className="block text-[2.6rem] leading-[1.05] tracking-[-0.045em]">
                  {l.label}
                </span>
                <span data-m className="t-label block text-white/70">
                  0{i + 1}
                </span>
              </TLink>
            </li>
          ))}
        </ul>
      </nav>
      <div className="px-6 pb-8">
        <p className="t-label text-white/70">Sectors</p>
        <ul className="mt-3 flex flex-wrap gap-2">
          {sectors.map((s) => (
            <li key={s.id}>
              <TLink
                href={`/portfolio#${s.id}`}
                onClick={onClose}
                className="block rounded-full border border-white/25 px-3.5 py-1.5 text-[0.85rem]"
              >
                {s.name}
              </TLink>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
