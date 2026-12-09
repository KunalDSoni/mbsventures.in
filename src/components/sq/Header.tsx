"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { TLink } from "@/components/ui/TLink";
import { useExperience } from "@/components/providers/Experience";
import { cssVars } from "./ui";

const links = [
  { label: "Our companies", href: "/portfolio" },
  { label: "Our story", href: "/group" },
  { label: "Founders", href: "/founders" },
  { label: "Chronicle", href: "/insights" },
  { label: "Contact", href: "/contact" },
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

function NavLink({ label, href, active }: { label: string; href: string; active: boolean }) {
  return (
    <TLink href={href} className="sq-nav__link" aria-current={active ? "page" : undefined}>
      {label}
      <svg className="nav-loop" viewBox="0 0 200 64" preserveAspectRatio="none" aria-hidden="true">
        <path
          className="nav-loop__path"
          pathLength={1}
          d="M124 7 C70 2 20 12 9 32 C1 47 30 54 92 50 C100 49 106 49 112 48 M66 62 C116 52 166 44 192 30 C206 21 192 8 150 5 C140 4 132 5 124 7"
        />
      </svg>
    </TLink>
  );
}

export function SqHeader() {
  const pathname = usePathname();
  const { lenis } = useExperience();
  const [open, setOpen] = useState(false);
  const [hidden, setHidden] = useState(false);

  // Slide away while scrolling down, return on any scroll up.
  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      if (Math.abs(y - last) < 6) return;
      setHidden(y > last && y > 180);
      last = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (open) lenis?.stop();
    else lenis?.start();
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, lenis]);

  useEffect(() => {
    document.documentElement.dataset.header = hidden && !open ? "hidden" : "shown";
  }, [hidden, open]);

  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  return (
    <header className="sq-header" data-hidden={hidden && !open} data-open={open}>
      <div className="sq-wrap">
        <div className="sq-header__bar">
          <div className="lb-nav-left">
            <button
              type="button"
              className="sq-burger"
              aria-expanded={open}
              aria-controls="sq-menu"
              aria-label={open ? "Close menu" : "Open menu"}
              onClick={() => setOpen((o) => !o)}
            >
              <span />
              <span />
            </button>
            {links.slice(0, 3).map((l) => (
              <NavLink key={l.href} {...l} active={isActive(l.href)} />
            ))}
          </div>
          <TLink href="/" className="sq-logo" aria-label="MBS Ventures — home" onClick={() => setOpen(false)}>
            <Mark />
            <span>MBS Ventures</span>
          </TLink>
          <nav aria-label="Primary" className="lb-nav-right">
            {links.slice(3).map((l) => (
              <NavLink key={l.href} {...l} active={isActive(l.href)} />
            ))}
          </nav>
        </div>
      </div>
      <div id="sq-menu" className="sq-menu" inert={!open}>
        <ul>
          {[{ label: "Home", href: "/" }, ...links].map((l, i) => (
            <li key={l.href}>
              <TLink href={l.href} style={cssVars({ "--d": i })} onClick={() => setOpen(false)}>
                {l.label}
                <small>0{i + 1}</small>
              </TLink>
            </li>
          ))}
        </ul>
        <p className="sq-mono sq-menu__foot">India · USA · Australia</p>
      </div>
    </header>
  );
}
