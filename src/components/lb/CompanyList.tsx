import { siteHost, type Company } from "@/lib/data";

/**
 * Company rows inside a sector. Quiet at rest. On hover the other rows recede,
 * the name rolls up into the Newsreader serif of the wordmark, and the site
 * address with an ↗ unfolds beside it; the year stays. Opens in a new tab.
 */
export function CompanyList({ companies }: { companies: Company[] }) {
  return (
    <ul className="lb-cos">
      {companies.map((c) => {
        const label = (
          <>
            {c.short}
            {c.acquired && <em> (acquired)</em>}
          </>
        );
        const year = <span className="lb-co__year">{c.year}</span>;

        if (!c.website)
          return (
            <li key={c.slug} className="lb-co">
              <span className="lb-co__row">
                <span className="lb-co__name">{label}</span>
                {year}
              </span>
            </li>
          );

        return (
          <li key={c.slug} className="lb-co">
            <a
              className="lb-co__row lb-co__link"
              href={c.website}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`${c.short} — visit ${siteHost(c.website)} (opens in a new tab)`}
            >
              <span className="lb-co__head" aria-hidden="true">
                <span className="lb-co__name">
                  <span className="lb-co__sans">{label}</span>
                  <span className="lb-co__serif">{label}</span>
                </span>
                <span className="lb-co__go">
                  <span>
                    {siteHost(c.website)} <b>↗</b>
                  </span>
                </span>
              </span>
              {year}
            </a>
          </li>
        );
      })}
    </ul>
  );
}
