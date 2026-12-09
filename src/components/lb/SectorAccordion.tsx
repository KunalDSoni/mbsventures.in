import { sectors, companiesInSector } from "@/lib/data";
import { Accordion } from "./Accordion";

/** Every sector as an accordion row; opening one lists its companies. */
export function SectorAccordion({ initial = null }: { initial?: number | null }) {
  return (
    <Accordion
      initial={initial}
      items={sectors.map((s) => {
        const list = companiesInSector(s.id);
        return {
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
