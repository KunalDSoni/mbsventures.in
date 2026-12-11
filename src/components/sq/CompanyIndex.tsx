"use client";

import { useMemo, useState } from "react";
import { companies, sectors, sectorById, siteHost, type SectorId } from "@/lib/data";
import { TLink } from "@/components/ui/TLink";
import { Arrow, cssVars } from "./ui";

const dot: Record<SectorId, string> = {
  business: "#3b7bd4",
  finance: "#0d1f3c",
  infrastructure: "#b4532f",
  food: "#007354",
  education: "#c9a24a",
};

type Sort = "name" | "year";

/** Filterable, sortable index of every company; rows open to show details. */
export function CompanyIndex() {
  const [filter, setFilter] = useState<SectorId | "all">("all");
  const [sort, setSort] = useState<Sort>("year");
  const [open, setOpen] = useState<string | null>(null);

  const rows = useMemo(() => {
    const list = filter === "all" ? companies : companies.filter((c) => c.sector === filter);
    return [...list].sort((a, b) => (sort === "name" ? a.short.localeCompare(b.short) : a.year - b.year || a.short.localeCompare(b.short)));
  }, [filter, sort]);

  return (
    <div>
      <div className="sq-filters" role="group" aria-label="Filter by sector" data-sq-reveal="fade">
        <button type="button" className="sq-filter" aria-pressed={filter === "all"} onClick={() => setFilter("all")}>
          All<sup>{companies.length}</sup>
        </button>
        {sectors.map((s) => (
          <button
            key={s.id}
            type="button"
            className="sq-filter"
            aria-pressed={filter === s.id}
            onClick={() => setFilter(s.id)}
          >
            {s.name}
            <sup>{companies.filter((c) => c.sector === s.id).length}</sup>
          </button>
        ))}
      </div>
      <div className="sq-table" data-sq-reveal="fade">
        <div className="sq-table__head sq-mono" aria-hidden="true">
          <button type="button" tabIndex={-1} aria-pressed={sort === "name"} onClick={() => setSort("name")}>
            Company {sort === "name" ? "↓" : ""}
          </button>
          <span>Business</span>
          <span>Operating in</span>
          <button type="button" tabIndex={-1} aria-pressed={sort === "year"} onClick={() => setSort("year")}>
            Since {sort === "year" ? "↓" : ""}
          </button>
          <span />
        </div>
        <ul key={`${filter}-${sort}`}>
          {rows.map((c, i) => {
            const isOpen = open === c.slug;
            return (
              <li key={c.slug} className="sq-row" data-open={isOpen} style={cssVars({ "--i": i })}>
                <button
                  type="button"
                  className="sq-row__btn"
                  aria-expanded={isOpen}
                  aria-controls={`co-${c.slug}`}
                  onClick={() => setOpen(isOpen ? null : c.slug)}
                >
                  <span className="sq-row__name">
                    {c.short}
                    {c.acquired && <span className="sq-mono sq-row__tag">Acquired</span>}
                  </span>
                  <span className="sq-row__cell">{c.business}</span>
                  <span className="sq-row__cell">{c.regions}</span>
                  <span className="sq-row__year">{c.year}</span>
                  <span className="sq-row__plus" aria-hidden="true" />
                </button>
                <div id={`co-${c.slug}`} className="sq-row__panel" role="region" aria-label={c.short} inert={!isOpen}>
                  <div>
                    <div className="sq-row__detail">
                      <p className="sq-mono">
                        <span className="sq-dot" style={cssVars({ "--c": dot[c.sector] })} />
                        {sectorById[c.sector].name}
                      </p>
                      <dl className="sq-row__dl">
                        <div>
                          <dt className="sq-mono">Registered name</dt>
                          <dd>{c.name}</dd>
                        </div>
                        <div>
                          <dt className="sq-mono">Incorporated</dt>
                          <dd>{c.year}</dd>
                        </div>
                        {c.acquired && (
                          <div>
                            <dt className="sq-mono">Joined the group</dt>
                            <dd>By acquisition</dd>
                          </div>
                        )}
                        <div>
                          <dt className="sq-mono">Business</dt>
                          <dd>{c.business}</dd>
                        </div>
                        <div>
                          <dt className="sq-mono">Area of operations</dt>
                          <dd>{c.regions}</dd>
                        </div>
                        {c.website && (
                          <div>
                            <dt className="sq-mono">Website</dt>
                            <dd>
                              <a className="sq-row__link" href={c.website} target="_blank" rel="noopener noreferrer">
                                {siteHost(c.website)} ↗
                              </a>
                            </dd>
                          </div>
                        )}
                      </dl>
                      <TLink href="/contact" className="sq-mono sq-arrowlink">
                        <span>Enquire</span>
                        <Arrow />
                      </TLink>
                    </div>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
