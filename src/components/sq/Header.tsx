"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type MouseEvent } from "react";
import { TLink } from "@/components/ui/TLink";
import { useExperience } from "@/components/providers/Experience";
import { companies, companiesInSector, sectors, siteHost, type SectorId } from "@/lib/data";
import { tones } from "@/lib/tones";
import { Arrow, cssVars } from "./ui";

const story = { label: "Our story", href: "/group" };
const founders = { label: "Founders", href: "/founders" };
const phoneLinks = [
  { label: "Our companies", href: "/portfolio" },
  story,
  founders,
  { label: "AI", href: "/ai" },
  { label: "Chronicle", href: "/insights" },
];

export function Mark() {
  return (
    <svg viewBox="0 0 22 22" aria-hidden="true">
      <rect x="1" y="1" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.6" />
      <rect x="5.5" y="9" width="2.6" height="9" fill="currentColor" />
      <rect x="9.7" y="5" width="2.6" height="13" fill="currentColor" />
      <rect x="13.9" y="11.5" width="2.6" height="6.5" fill="currentColor" />
    </svg>
  );
}

/** Drawn around a link on hover, and kept there on the current page. */
function Loop() {
  return (
    <svg className="nav-loop" viewBox="0 0 200 64" preserveAspectRatio="none" aria-hidden="true">
      <path
        className="nav-loop__path"
        pathLength={1}
        d="M124 7 C70 2 20 12 9 32 C1 47 30 54 92 50 C100 49 106 49 112 48 M66 62 C116 52 166 44 192 30 C206 21 192 8 150 5 C140 4 132 5 124 7"
      />
    </svg>
  );
}

/** "AI" with its permanent hand-drawn circle, the same one as "real work" on the AI page. */
function Circled({ children }: { children: string }) {
  return (
    <span className="sq-ai">
      {children}
      <svg viewBox="0 0 200 100" preserveAspectRatio="none" aria-hidden="true">
        <path
          pathLength={1}
          d="M120 8 C60 2 8 20 6 50 C4 82 60 96 112 93 C164 90 196 72 194 46 C192 20 150 6 96 9 C70 11 50 16 38 22"
        />
      </svg>
    </span>
  );
}

function CompaniesPanel({ open, close }: { open: boolean; close: () => void }) {
  const pathname = usePathname();
  // Already on the page: a native hash change opens the sector's row there.
  const toSector = (id: SectorId) => (e: MouseEvent) => {
    close();
    if (pathname !== "/portfolio" || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    window.location.hash = "";
    window.location.hash = `sector-${id}`;
  };
  return (
    <div id="sq-companies" className="sq-panel" inert={!open}>
      <div className="sq-wrap">
        <ul className="sq-panel__sectors">
          {sectors.map((s) => (
            <li key={s.id} style={cssVars({ "--tone": tones[s.id] })}>
              <TLink href={`/portfolio#sector-${s.id}`} className="sq-panel__sector" onClick={toSector(s.id)}>
                {s.name}
              </TLink>
              <ul>
                {companiesInSector(s.id).map((c) => (
                  <li key={c.slug}>
                    {c.website ? (
                      <a
                        href={c.website}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`${c.short}, visit ${siteHost(c.website)} (opens in a new tab)`}
                      >
                        {c.short}&nbsp;<span aria-hidden="true">↗</span>
                      </a>
                    ) : (
                      <TLink href={`/portfolio#sector-${s.id}`} onClick={toSector(s.id)}>
                        {c.short}
                      </TLink>
                    )}
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
        <TLink href="/portfolio" className="sq-panel__all" onClick={close}>
          See all {companies.length} companies <Arrow />
        </TLink>
      </div>
    </div>
  );
}

export function SqHeader() {
  const pathname = usePathname();
  const { lenis } = useExperience();
  const [open, setOpen] = useState(false);
  const [panel, setPanel] = useState(false);
  const [hidden, setHidden] = useState(false);
  const header = useRef<HTMLElement>(null);
  const panelButton = useRef<HTMLButtonElement>(null);
  const menuButton = useRef<HTMLButtonElement>(null);

  // Slide away while scrolling down, return on any scroll up.
  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      if (Math.abs(y - last) < 6) return;
      setHidden(y > last && y > 180);
      setPanel(false);
      last = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Phone menu: hold the page still, close with Escape or when the window grows past it.
  useEffect(() => {
    if (open) lenis?.stop();
    else lenis?.start();
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      menuButton.current?.focus();
    };
    const wide = window.matchMedia("(min-width: 900px)");
    const onWide = () => wide.matches && setOpen(false);
    window.addEventListener("keydown", onKey);
    wide.addEventListener("change", onWide);
    return () => {
      window.removeEventListener("keydown", onKey);
      wide.removeEventListener("change", onWide);
    };
  }, [open, lenis]);

  // Companies menu: close with Escape, a click elsewhere, or when focus moves on.
  useEffect(() => {
    if (!panel) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setPanel(false);
      panelButton.current?.focus();
    };
    const outside = (e: Event) => {
      if (!header.current?.contains(e.target as Node)) setPanel(false);
    };
    window.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", outside);
    };
  }, [panel]);

  const away = hidden && !open && !panel;
  useEffect(() => {
    document.documentElement.dataset.header = away ? "hidden" : "shown";
  }, [away]);

  const current = (href: string) => (pathname === href || pathname.startsWith(`${href}/`) ? "page" : undefined);
  const close = () => {
    setOpen(false);
    setPanel(false);
  };

  return (
    <header ref={header} className="sq-header" data-hidden={away} data-open={open} data-panel={panel}>
      <div className="sq-wrap">
        <div className="sq-header__bar">
          <TLink href="/" className="sq-logo" aria-label="MBS Ventures — home" onClick={close}>
            <Mark />
            <span>MBS Ventures</span>
          </TLink>
          <nav aria-label="Primary" className="sq-nav">
            <button
              ref={panelButton}
              type="button"
              className="sq-nav__link sq-nav__toggle"
              aria-expanded={panel}
              aria-controls="sq-companies"
              data-current={current("/portfolio") ? "" : undefined}
              onClick={() => setPanel((p) => !p)}
            >
              Our companies
              <Loop />
              <svg className="sq-nav__chevron" viewBox="0 0 11 7" aria-hidden="true">
                <path d="M1 1l4.5 4.5L10 1" />
              </svg>
            </button>
            {[story, founders].map((l) => (
              <TLink key={l.href} href={l.href} className="sq-nav__link" aria-current={current(l.href)} onClick={close}>
                {l.label}
                <Loop />
              </TLink>
            ))}
            <TLink href="/ai" className="sq-nav__link" aria-current={current("/ai")} onClick={close}>
              <Circled>AI</Circled>
            </TLink>
            <TLink href="/contact" className="sq-cta" aria-current={current("/contact")} onClick={close}>
              Talk to us
            </TLink>
          </nav>
          <button
            ref={menuButton}
            type="button"
            className="sq-menubtn"
            aria-expanded={open}
            aria-controls="sq-menu"
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((o) => !o)}
          >
            {open ? "Close" : "Menu"}
          </button>
        </div>
      </div>
      <CompaniesPanel open={panel} close={close} />
      <div id="sq-menu" className="sq-menu" inert={!open} data-lenis-prevent>
        <ul>
          {phoneLinks.map((l, i) => (
            <li key={l.href}>
              <TLink href={l.href} aria-current={current(l.href)} style={cssVars({ "--d": i })} onClick={close}>
                {l.label === "AI" ? <Circled>AI</Circled> : l.label}
              </TLink>
            </li>
          ))}
        </ul>
        <div className="sq-menu__foot">
          <TLink href="/contact" className="sq-cta" onClick={close}>
            Talk to us <Arrow />
          </TLink>
          <p>India, USA and Australia</p>
        </div>
      </div>
    </header>
  );
}
