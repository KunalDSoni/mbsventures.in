import { sectors, companiesInSector } from "@/lib/data";
import { Accordion } from "./Accordion";

/**
 * Every sector as an accordion row; opening one lists its companies.
 * With `anchors`, each row is reachable as `#sector-<id>` (used once per page, on /portfolio).
 */
export function SectorAccordion({ initial = null, anchors = false }: { initial?: number | null; anchors?: boolean }) {
  return (
    <Accordion
      initial={initial}
      items={sectors.map((s) => {
        const list = companiesInSector(s.id);
        return {
          id: anchors ? `sector-${s.id}` : undefined,
          title: s.name,
          meta: `${s.index} · ${list.length} ${list.length === 1 ? "company" : "companies"}`,
          body: (
            <>
              <p>{s.summary}</p>
              <ul>
                {list.map((c) => (
                  <li key={c.slug}>
                    <span>{c.short}</span>
                    <span>{c.year}</span>
                  </li>
                ))}
              </ul>
            </>
          ),
        };
      })}
    />
  );
}
