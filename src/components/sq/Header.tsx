"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { TLink } from "@/components/ui/TLink";
import { useExperience } from "@/components/providers/Experience";
import { cssVars } from "./ui";

const links = [
  { label: "Our companies", href: "/portfolio" },
  { label: "The group", href: "/group" },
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

  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  return (
    <header className="sq-header" data-hidden={hidden && !open} data-open={open}>
      <div className="sq-wrap">
        <div className="sq-header__bar">
          <TLink href="/" className="sq-logo" aria-label="MBS Ventures — home" onClick={() => setOpen(false)}>
            <Mark />
            <span>MBS Ventures</span>
          </TLink>
          <nav aria-label="Primary" className="sq-nav">
            {links.map((l) => (
              <TLink
                key={l.href}
                href={l.href}
                className="sq-nav__link"
                aria-current={isActive(l.href) ? "page" : undefined}
              >
                {l.label}
              </TLink>
            ))}
          </nav>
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
