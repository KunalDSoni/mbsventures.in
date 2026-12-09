import type { CSSProperties, ReactNode } from "react";
import { TLink } from "@/components/ui/TLink";

const v = (vars: Record<string, string | number>) => vars as CSSProperties;

/** Splits a plain-text run into words that rise in one after another. */
export function Words({ text, start = 0 }: { text: string; start?: number }) {
  return (
    <>
      {text.split(" ").map((w, i, all) => (
        <span key={i}>
          <span className="sq-w" style={v({ "--i": start + i })}>
            {w}
          </span>
          {i < all.length - 1 ? " " : ""}
        </span>
      ))}
    </>
  );
}

/** A word with a hand-drawn underline or loop drawn around it. */
export function Mark({
  children,
  kind = "underline",
  delay = 1,
  i = 0,
}: {
  children: ReactNode;
  kind?: "underline" | "circle";
  delay?: number;
  i?: number;
}) {
  return (
    <span className={`sq-mark sq-mark--${kind}`}>
      <span className="sq-w" style={v({ "--i": i })}>
        {children}
      </span>
      {kind === "underline" ? (
        <svg viewBox="0 0 200 20" preserveAspectRatio="none" aria-hidden="true">
          <path
            pathLength={1}
            style={v({ "--delay": `${delay}s` })}
            d="M2 13 C30 6 52 15 78 10 S128 4 150 9 S186 14 198 7"
          />
        </svg>
      ) : (
        <svg viewBox="0 0 200 100" preserveAspectRatio="none" aria-hidden="true">
          <path
            pathLength={1}
            style={v({ "--delay": `${delay}s` })}
            d="M120 8 C60 2 8 20 6 50 C4 82 60 96 112 93 C164 90 196 72 194 46 C192 20 150 6 96 9 C70 11 50 16 38 22"
          />
        </svg>
      )}
    </span>
  );
}

export function Arrow({ className, diagonal }: { className?: string; diagonal?: boolean }) {
  return (
    <svg viewBox="0 0 18 18" className={className} fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
      {diagonal ? <path d="M4 14 L14 4 M6 4 H14 V12" /> : <path d="M2 9 H15 M10 4 L15 9 L10 14" />}
    </svg>
  );
}

export function SectionHead({ label, link }: { label: string; link?: { href: string; text: string } }) {
  return (
    <div className="sq-sechead" data-sq-reveal="fade">
      <h2 className="sq-mono sq-sechead__label">{label}</h2>
      {link && (
        <TLink href={link.href} className="sq-mono sq-arrowlink">
          <span>{link.text}</span>
          <Arrow />
        </TLink>
      )}
    </div>
  );
}

/** Centered serif page opener. */
export function PageIntro({
  eyebrow,
  title,
  lead,
  meta,
  wide,
  id = "page-title",
}: {
  eyebrow?: string;
  title: ReactNode;
  lead?: ReactNode;
  meta?: string[];
  wide?: boolean;
  id?: string;
}) {
  return (
    <section className={`sq-wrap sq-intro${wide ? " sq-intro--wide" : ""}`} aria-labelledby={id}>
      {eyebrow && <p className="sq-mono sq-intro__eyebrow sq-fadein" style={v({ "--delay": "0.05s" })}>{eyebrow}</p>}
      <h1 id={id} className="sq-statement sq-intro__title">
        {title}
      </h1>
      {lead && (
        <div className="sq-intro__lead sq-fadein" style={v({ "--delay": "0.7s" })}>
          {lead}
        </div>
      )}
      {meta && (
        <p className="sq-mono sq-intro__meta sq-fadein" style={v({ "--delay": "0.9s" })}>
          {meta.map((m) => (
            <span key={m}>{m}</span>
          ))}
        </p>
      )}
    </section>
  );
}

export { v as cssVars };
