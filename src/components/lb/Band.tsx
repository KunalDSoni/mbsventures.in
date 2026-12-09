import { TLink } from "@/components/ui/TLink";

/** Full-width red band with a drifting outlined-letter pattern and one large link. */
export function Band({ href, label, tone = "red", pattern = "MBS" }: { href: string; label: string; tone?: "red" | "blue" | "black"; pattern?: string }) {
  const row = Array.from({ length: 14 }, () => pattern).join(" ");
  return (
    <section className={`lb-band lb-band--${tone}`} aria-label={label}>
      <div className="lb-band__pattern" aria-hidden="true">
        {[0, 1, 2].map((r) => (
          <p key={r} style={{ ["--r" as string]: r }}>
            <span>{row} </span>
            <span>{row} </span>
          </p>
        ))}
      </div>
      <div className="sq-wrap">
        <TLink href={href} className="lb-band__link">
          <span>{label}</span>
          <span className="lb-circle-arrow" aria-hidden="true" />
        </TLink>
      </div>
    </section>
  );
}
