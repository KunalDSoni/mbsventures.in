"use client";

import { ArrowRight, ArrowUpRight, Plus } from "lucide-react";
import { useRef, type ReactNode, type MouseEvent } from "react";
import { gsap } from "@/lib/gsap";
import { TLink } from "./TLink";

type Variant = "solid" | "light" | "ghost" | "ghost-dark" | "ink";

const variants: Record<Variant, string> = {
  solid: "bg-ultra text-white hover:bg-ultra-600",
  light: "bg-white text-ink hover:bg-mist",
  ink: "bg-ink text-white hover:bg-night",
  ghost: "border border-white/30 text-white hover:border-white/70",
  "ghost-dark": "border border-ink/20 text-ink hover:border-ink/60",
};

function useMagnet<T extends HTMLElement>(strength = 0.28) {
  const ref = useRef<T>(null);
  const onMove = (e: MouseEvent<T>) => {
    const el = ref.current;
    if (!el || window.matchMedia("(pointer: coarse)").matches) return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - (r.left + r.width / 2)) * strength;
    const y = (e.clientY - (r.top + r.height / 2)) * strength;
    gsap.to(el, { x, y, duration: 0.6, ease: "power3.out" });
  };
  const onLeave = () => {
    if (ref.current) gsap.to(ref.current, { x: 0, y: 0, duration: 0.9, ease: "elastic.out(1, 0.4)" });
  };
  return { ref, onMouseMove: onMove, onMouseLeave: onLeave };
}

export function PillButton({
  href,
  children,
  variant = "solid",
  icon = "arrow",
  className = "",
  type,
  onClick,
}: {
  href?: string;
  children: ReactNode;
  variant?: Variant;
  icon?: "arrow" | "external" | "none";
  className?: string;
  type?: "button" | "submit";
  onClick?: () => void;
}) {
  const magnet = useMagnet<HTMLSpanElement>();
  const Icon = icon === "external" ? ArrowUpRight : ArrowRight;
  const inner = (
    <span
      className={`group/btn relative inline-flex h-12 items-center gap-3 overflow-hidden rounded-full pl-6 pr-2 text-[0.95rem] font-medium tracking-[-0.01em] transition-colors duration-500 ${variants[variant]} ${icon === "none" ? "pr-6" : ""}`}
    >
      <span className="relative block overflow-hidden">
        <span className="block transition-transform duration-500 ease-[var(--ease-out-expo)] group-hover/btn:-translate-y-full">
          {children}
        </span>
        <span
          aria-hidden="true"
          className="absolute inset-0 block translate-y-full transition-transform duration-500 ease-[var(--ease-out-expo)] group-hover/btn:translate-y-0"
        >
          {children}
        </span>
      </span>
      {icon !== "none" && (
        <span
          className={`relative grid h-8 w-8 place-items-center overflow-hidden rounded-full ${
            variant === "light" ? "bg-ink text-white" : variant.startsWith("ghost") ? "bg-current/10" : "bg-white/15"
          }`}
        >
          <Icon className="h-4 w-4 transition-transform duration-500 ease-[var(--ease-out-expo)] group-hover/btn:translate-x-6" strokeWidth={1.75} />
          <Icon
            className="absolute h-4 w-4 -translate-x-6 transition-transform duration-500 ease-[var(--ease-out-expo)] group-hover/btn:translate-x-0"
            strokeWidth={1.75}
          />
        </span>
      )}
    </span>
  );

  return (
    <span {...magnet} className={`inline-block will-change-transform ${className}`}>
      {href ? (
        href.startsWith("/") ? (
          <TLink href={href} className="inline-block rounded-full" data-cursor="link">
            {inner}
          </TLink>
        ) : (
          <a href={href} className="inline-block rounded-full" target="_blank" rel="noreferrer">
            {inner}
          </a>
        )
      ) : (
        <button type={type ?? "button"} onClick={onClick} className="inline-block rounded-full" data-cursor="link">
          {inner}
        </button>
      )}
    </span>
  );
}

/** Round "+" affordance used on large media panels. */
export function PlusDisc({ className = "" }: { className?: string }) {
  return (
    <span
      className={`grid h-11 w-11 place-items-center rounded-full bg-ultra text-white transition-transform duration-700 ease-[var(--ease-out-expo)] group-hover:rotate-90 ${className}`}
    >
      <Plus className="h-5 w-5" strokeWidth={1.75} />
    </span>
  );
}
