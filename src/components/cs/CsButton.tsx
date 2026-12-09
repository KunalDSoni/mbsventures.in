"use client";

import type { ReactNode, MouseEvent } from "react";
import { TLink } from "@/components/ui/TLink";

/**
 * Pill button measured from the reference:
 *  small 32px (pad 0 12, label 14/21 500), medium 40px (pad 0 16, label 16/16 500).
 *  The fill is a separate layer so background/transform ease independently
 *  (0.5s cubic-bezier(.19,1,.22,1)), as on the reference.
 */
type Variant = "berry" | "white" | "outline" | "outline-dark" | "ink";

export function CsButton({
  href,
  children,
  variant = "berry",
  size = "medium",
  block = false,
  className = "",
  onClick,
  ariaLabel,
}: {
  href?: string;
  children: ReactNode;
  variant?: Variant;
  size?: "small" | "medium";
  block?: boolean;
  className?: string;
  onClick?: (e: MouseEvent<HTMLElement>) => void;
  ariaLabel?: string;
}) {
  const cls = `cs-btn cs-btn--${variant} cs-btn--${size}${block ? " cs-btn--block" : ""} ${className}`;
  const inner = (
    <>
      <span className="cs-btn__bg" aria-hidden="true" />
      <span className="cs-btn__label">{children}</span>
    </>
  );
  if (href) {
    if (href.startsWith("/")) {
      return (
        <TLink href={href} className={cls} onClick={onClick} aria-label={ariaLabel}>
          {inner}
        </TLink>
      );
    }
    return (
      <a href={href} className={cls} onClick={onClick} aria-label={ariaLabel}>
        {inner}
      </a>
    );
  }
  return (
    <button type="button" className={cls} onClick={onClick} aria-label={ariaLabel}>
      {inner}
    </button>
  );
}
