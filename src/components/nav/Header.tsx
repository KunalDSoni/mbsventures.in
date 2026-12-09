"use client";

import { ChevronDown } from "lucide-react";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { sectors, facts } from "@/lib/data";
import { nav } from "@/lib/site";
import { Monogram } from "@/components/ui/Logo";
import { TLink } from "@/components/ui/TLink";
import { CsButton } from "@/components/cs/CsButton";
import { YearBarsArt, SectorRingsArt } from "@/components/cs/Art";
import { useExperience } from "@/components/providers/Experience";
import { gsap } from "@/lib/gsap";

type MenuId = "portfolio" | "group" | null;

/**
 * The pill reads the theme of the section underneath it.
 * Sections declare data-theme="light" (frosted light pill) or "dark" (smoked pill).
 */
function useSectionTheme(ref: React.RefObject<HTMLElement | null>) {
  const [theme, setTheme] = useState<"dark" | "light">("light");
  useEffect(() => {
    let raf = 0;
    let last = "";
    const check = () => {
      raf = 0;
      const header = ref.current;
      const stack = document.elementsFromPoint(window.innerWidth / 2, 60);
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
    const iv = window.setInterval(check, 500);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      window.clearInterval(iv);
      cancelAnimationFrame(raf);
    };
  }, [ref]);
  return theme;
}

const useIso = typeof window !== "undefined" ? useLayoutEffect : useEffect;

export function Header() {
  const pathname = usePathname();
  const headerRef = useRef<HTMLElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const mobileRef = useRef<HTMLDivElement>(null);
  const menuBtnRef = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState<MenuId>(null);
  const [mobile, setMobile] = useState(false);
  const [panelH, setPanelH] = useState(0);
  const theme = useSectionTheme(headerRef);
  const closeTimer = useRef<number | undefined>(undefined);
  const { lenis } = useExperience();

  const close = useCallback(() => setOpen(null), []);

  // Reference "menu-enter": the bar drops in (y −40 → 0, opacity 0 → 1, power2.out, 2s).
  useEffect(() => {
    const nav = headerRef.current?.querySelector<HTMLElement>(".cs-nav");
    if (!nav) return;
    const enter = () =>
      gsap.fromTo(
        nav,
        { y: -40, opacity: 0 },
        { y: 0, opacity: 1, ease: "power2.out", duration: 2, onComplete: () => gsap.set(nav, { clearProps: "transform,opacity" }) }
      );
    if (document.documentElement.dataset.menu === "1") return;
    window.addEventListener("mbs:menu-enter", enter, { once: true });
    return () => window.removeEventListener("mbs:menu-enter", enter);
  }, []);

  // Close menus on route change (state derived from the previous path, no effect needed)
  const [lastPath, setLastPath] = useState(pathname);
  if (lastPath !== pathname) {
    setLastPath(pathname);
    setOpen(null);
    setMobile(false);
  }

  // Esc / outside pointer dismissal
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen((o) => {
        if (o) headerRef.current?.querySelector<HTMLElement>(`[data-trigger="${o}"]`)?.focus();
        return null;
      });
      setMobile((m) => {
        if (m) menuBtnRef.current?.focus();
        return false;
      });
    };
    const onDown = (e: PointerEvent) => {
      if (!headerRef.current?.contains(e.target as Node)) {
        setOpen(null);
        setMobile(false);
      }
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onDown);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onDown);
    };
  }, []);

  // Measure the expanded desktop panel so height can transition between two px values.
  useIso(() => {
    if (!open || !panelRef.current) return;
    setPanelH(panelRef.current.scrollHeight);
  }, [open]);

  // Mobile: lock page scroll while the card is open
  useEffect(() => {
    if (mobile) lenis?.stop();
    else lenis?.start();
    document.documentElement.style.overflow = mobile ? "hidden" : "";
    if (mobile) mobileRef.current?.querySelector<HTMLElement>("a,button")?.focus({ preventScroll: true });
  }, [mobile, lenis]);

  const hoverOpen = (id: MenuId) => {
    if (!window.matchMedia("(hover: hover)").matches) return;
    window.clearTimeout(closeTimer.current);
    setOpen(id);
  };
  const hoverClose = () => {
    if (!window.matchMedia("(hover: hover)").matches) return;
    closeTimer.current = window.setTimeout(close, 180);
  };

  const dark = theme === "dark";
  const expanded = open !== null;

  return (
    <>
      <a href="#main" className="cs-skip">
        Skip to content
      </a>
      <header
        ref={headerRef}
        className={`cs-header ${dark ? "is-dark" : "is-light"} ${expanded ? "is-open" : ""} ${mobile ? "is-mobile-open" : ""}`}
        onMouseLeave={hoverClose}
        onMouseEnter={() => window.clearTimeout(closeTimer.current)}
        onBlur={(e) => {
          // Focus moved to another element outside the header (pointer clicks are handled above).
          if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget as Node)) {
            setOpen(null);
            setMobile(false);
          }
        }}
      >
        <div
          className="cs-nav"
          style={{ ["--panel-h" as string]: `${expanded ? panelH : 0}px` }}
        >
          <div className="cs-nav__fill" aria-hidden="true" />
          <div className="cs-nav__bar">
            <TLink href="/" aria-label="MBS Ventures — home" className="cs-nav__logo" onMouseEnter={() => hoverOpen(null)}>
              <Monogram className="cs-nav__mark" />
              <span>
                <b>MBS</b> Ventures
              </span>
            </TLink>

            <nav aria-label="Primary" className="cs-nav__links">
              <ul>
                {nav.primary.map((item) =>
                  item.menu ? (
                    <li key={item.label} onMouseEnter={() => hoverOpen(item.menu!)}>
                      <button
                        type="button"
                        data-trigger={item.menu}
                        aria-expanded={open === item.menu}
                        aria-controls="cs-mega"
                        className={`cs-nav__item ${open === item.menu ? "is-active" : ""}`}
                        onClick={(e) => {
                          const next = open === item.menu ? null : item.menu!;
                          setOpen(next);
                          // Keyboard activation (detail 0): move focus into the panel.
                          if (next && e.detail === 0)
                            requestAnimationFrame(() => panelRef.current?.querySelector<HTMLElement>("a")?.focus());
                        }}
                      >
                        {item.label}
                        <ChevronDown className="cs-nav__chev" strokeWidth={1.75} aria-hidden="true" />
                      </button>
                    </li>
                  ) : (
                    <li key={item.label} onMouseEnter={() => hoverOpen(null)}>
                      <TLink
                        href={item.href}
                        aria-current={pathname === item.href ? "page" : undefined}
                        className="cs-nav__item"
                      >
                        {item.label}
                      </TLink>
                    </li>
                  )
                )}
                <li onMouseEnter={() => hoverOpen(null)}>
                  <TLink href="/contact" aria-current={pathname === "/contact" ? "page" : undefined} className="cs-nav__item">
                    Contact
                  </TLink>
                </li>
              </ul>
            </nav>

            <div className="cs-nav__actions" onMouseEnter={() => hoverOpen(null)}>
              <CsButton href="/contact" size="small" variant={dark && !expanded ? "white" : "berry"} className="cs-nav__cta">
                Get in touch
              </CsButton>
              <button
                ref={menuBtnRef}
                type="button"
                className="cs-nav__menu-btn"
                aria-expanded={mobile}
                aria-controls="cs-mobile"
                onClick={() => setMobile((m) => !m)}
              >
                <span className="cs-btn__bg" aria-hidden="true" />
                <span className="cs-btn__label">{mobile ? "Close" : "Menu"}</span>
              </button>
            </div>
          </div>

          {/* Desktop mega panel: the pill grows into it */}
          <div id="cs-mega" ref={panelRef} className="cs-mega" hidden={!expanded} onMouseEnter={() => window.clearTimeout(closeTimer.current)}>
            {open === "portfolio" && (
              <MegaContent
                links={sectors.map((s) => ({ label: s.name, href: `/portfolio#${s.id}` }))}
                small={[
                  { label: "Portfolio index", href: "/portfolio" },
                  { label: "Footprint", href: "/group#footprint" },
                  { label: "Contact", href: "/contact" },
                ]}
                promo={{ title: "Portfolio Overview", href: "/portfolio", art: <YearBarsArt /> }}
              />
            )}
            {open === "group" && (
              <MegaContent
                links={nav.group.map((g) => ({ label: g.label, href: g.href }))}
                small={[
                  { label: "Insights", href: "/insights" },
                  { label: "Contact", href: "/contact" },
                ]}
                promo={{ title: "Group Overview", href: "/group", art: <SectorRingsArt /> }}
              />
            )}
          </div>

          {/* Mobile: the pill grows into a card */}
          <div id="cs-mobile" ref={mobileRef} className="cs-mobile" hidden={!mobile}>
            <div className="cs-mobile__scroll">
              <p className="cs-mobile__label">Portfolio</p>
              <ul>
                {sectors.map((s) => (
                  <li key={s.id}>
                    <TLink href={`/portfolio#${s.id}`} onClick={() => setMobile(false)}>
                      {s.name}
                    </TLink>
                  </li>
                ))}
                <li>
                  <TLink href="/portfolio" onClick={() => setMobile(false)}>
                    All {facts.count} companies
                  </TLink>
                </li>
              </ul>
              <p className="cs-mobile__label">Group</p>
              <ul>
                {nav.group.map((g) => (
                  <li key={g.href}>
                    <TLink href={g.href} onClick={() => setMobile(false)}>
                      {g.label}
                    </TLink>
                  </li>
                ))}
              </ul>
              <ul className="cs-mobile__plain">
                <li>
                  <TLink href="/insights" onClick={() => setMobile(false)}>
                    Insights
                  </TLink>
                </li>
              </ul>
            </div>
            <div className="cs-mobile__foot">
              <div className="cs-mobile__pills">
                <CsButton href="/portfolio" variant="outline" onClick={() => setMobile(false)}>
                  Portfolio index
                </CsButton>
                <CsButton href="/insights" variant="outline" onClick={() => setMobile(false)}>
                  Chronicle
                </CsButton>
              </div>
              <CsButton href="/contact" block onClick={() => setMobile(false)}>
                Get in touch
              </CsButton>
            </div>
          </div>
        </div>
      </header>
    </>
  );
}

function MegaContent({
  links,
  small,
  promo,
}: {
  links: { label: string; href: string }[];
  small: { label: string; href: string }[];
  promo: { title: string; href: string; art: React.ReactNode };
}) {
  return (
    <div className="cs-mega__grid">
      <div className="cs-mega__col">
        <ul className="cs-mega__links">
          {links.map((l) => (
            <li key={l.href}>
              <TLink href={l.href}>{l.label}</TLink>
            </li>
          ))}
        </ul>
        <ul className="cs-mega__small">
          {small.map((l) => (
            <li key={l.href}>
              <TLink href={l.href}>{l.label}</TLink>
            </li>
          ))}
        </ul>
      </div>
      <div className="cs-mega__promo">
        <div className="cs-mega__promo-art" aria-hidden="true">
          {promo.art}
        </div>
        <p className="cs-mega__promo-title">{promo.title}</p>
        <CsButton href={promo.href} variant="white" className="cs-mega__promo-btn">
          Check now
        </CsButton>
      </div>
    </div>
  );
}
