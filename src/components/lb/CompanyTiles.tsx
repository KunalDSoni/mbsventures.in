"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { companies, sectors, sectorById, type SectorId } from "@/lib/data";

type Sort = "newest" | "oldest" | "az";
const sortLabel: Record<Sort, string> = { newest: "Newest first", oldest: "Oldest first", az: "A – Z" };
const tones = ["black", "red", "blue"] as const;
const PAGE = 8;

function useDismiss(open: boolean, close: () => void) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => !ref.current?.contains(e.target as Node) && close();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open, close]);
  return ref;
}

/** Coloured company tiles under a sticky filter and sort bar, with load more. */
export function CompanyTiles() {
  const [picked, setPicked] = useState<SectorId[]>([]);
  const [sort, setSort] = useState<Sort>("newest");
  const [menu, setMenu] = useState<"sector" | "sort" | null>(null);
  const [shown, setShown] = useState(PAGE);
  const close = () => setMenu(null);
  const sectorRef = useDismiss(menu === "sector", close);
  const sortRef = useDismiss(menu === "sort", close);

  const list = useMemo(() => {
    const base = picked.length ? companies.filter((c) => picked.includes(c.sector)) : companies;
    return [...base].sort((a, b) =>
      sort === "az" ? a.short.localeCompare(b.short) : sort === "newest" ? b.year - a.year : a.year - b.year
    );
  }, [picked, sort]);

  const toggle = (id: SectorId) => {
    setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));
    setShown(PAGE);
  };

  return (
    <div className="lb-tiles">
      <div className="lb-bar">
        <span className="lb-bar__label">Filter by:</span>
        <div className="lb-pop" ref={sectorRef}>
          <button type="button" className="lb-bar__btn" aria-expanded={menu === "sector"} onClick={() => setMenu(menu === "sector" ? null : "sector")}>
            Sectors {picked.length ? `(${picked.length})` : ""} <span className="lb-mini-plus" aria-hidden="true" />
          </button>
          <div className="lb-pop__menu" hidden={menu !== "sector"}>
            {sectors.map((s) => (
              <label key={s.id} className="lb-check">
                <input type="checkbox" checked={picked.includes(s.id)} onChange={() => toggle(s.id)} />
                <span>{s.name}</span>
              </label>
            ))}
            {picked.length > 0 && (
              <button type="button" className="lb-pop__clear" onClick={() => setPicked([])}>
                Clear
              </button>
            )}
          </div>
        </div>
        <span className="lb-bar__count" aria-live="polite">
          {list.length} {list.length === 1 ? "company" : "companies"}
        </span>
        <div className="lb-pop lb-pop--right" ref={sortRef}>
          <button type="button" className="lb-bar__btn" aria-expanded={menu === "sort"} onClick={() => setMenu(menu === "sort" ? null : "sort")}>
            Sort by: {sortLabel[sort]} <span className="lb-caret" aria-hidden="true" />
          </button>
          <div className="lb-pop__menu" hidden={menu !== "sort"}>
            {(Object.keys(sortLabel) as Sort[]).map((k) => (
              <button
                key={k}
                type="button"
                className="lb-pop__opt"
                aria-pressed={sort === k}
                onClick={() => {
                  setSort(k);
                  setMenu(null);
                }}
              >
                {sortLabel[k]}
              </button>
            ))}
          </div>
        </div>
      </div>

      <ul className="lb-tiles__grid" key={`${picked.join()}-${sort}`}>
        {list.slice(0, shown).map((c, i) => (
          <li key={c.slug} className={`lb-tile lb-tile--${tones[i % 3]}`} style={{ ["--i" as string]: i % PAGE }}>
            <div className="lb-tile__logo">{c.short}</div>
            <div className="lb-tile__meta">
              <p>
                <b>Sector:</b> {sectorById[c.sector].name}
              </p>
              <p>
                <b>Incorporated:</b> {c.year}
              </p>
            </div>
            <div className="lb-tile__over">
              <p className="lb-tile__over-name">{c.name}</p>
              <p>{c.business}</p>
              <p className="lb-tile__over-region">{c.regions}</p>
            </div>
          </li>
        ))}
      </ul>
      {shown < list.length && (
        <div className="lb-more">
          <button type="button" className="lb-pill" onClick={() => setShown(list.length)}>
            Load more
          </button>
        </div>
      )}
    </div>
  );
}
