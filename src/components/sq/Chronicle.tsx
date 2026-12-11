import { TLink } from "@/components/ui/TLink";
import { chronicle, companiesByYear, sectorById, type Company } from "@/lib/data";
import { Arrow, cssVars } from "./ui";

function Entry({ c, withYear, i }: { c: Company; withYear: boolean; i: number }) {
  return (
    <li className="sq-li" data-sq-reveal style={cssVars({ "--d": i % 4 })}>
      <TLink href="/portfolio">
        {withYear && <span className="sq-li__year">{c.year}</span>}
        <span className="sq-mono sq-li__kind">{sectorById[c.sector].name}</span>
        <span className="sq-li__title">
          <span>{c.short} incorporated</span>
        </span>
        <span className="sq-li__meta">
          {c.acquired && "Acquired · "}
          {c.business} · {c.regions}
        </span>
        <Arrow className="sq-li__arrow" diagonal />
      </TLink>
    </li>
  );
}

/** Ruled list of the most recent incorporations. */
export function LatestList({ limit = 6 }: { limit?: number }) {
  const latest = [...companiesByYear].reverse().slice(0, limit);
  return (
    <ul className="sq-list">
      {latest.map((c, i) => (
        <Entry key={c.slug} c={c} withYear i={i} />
      ))}
    </ul>
  );
}

/** Every incorporation grouped by year, newest first, with a sticky year column. */
export function ChronicleYears() {
  return (
    <div className="sq-years">
      {[...chronicle].reverse().map((y) => (
        <section key={y.year} id={`y${y.year}`} className="sq-year" aria-label={String(y.year)}>
          <h2 className="sq-year__label" data-sq-reveal>
            {y.year}
            <small>
              {y.companies.length} {y.companies.length === 1 ? "company" : "companies"}
            </small>
          </h2>
          <ul className="sq-list">
            {y.companies.map((c, i) => (
              <Entry key={c.slug} c={c} withYear={false} i={i} />
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
