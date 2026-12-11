"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { companies, sectors, sectorById, type SectorId } from "@/lib/data";

type Sort = "newest" | "oldest" | "az";
const sortLabel: Record<Sort, string> = { newest: "Newest first", oldest: "Oldest first", az: "A – Z" };
const PAGE = 8;

/** Width ÷ height of each logo file, so every mark can be given the same visual weight. */
const logoAspect: Record<string, number> = {
  "/logos/mbs.png": 3.69,
  "/logos/brittman.png": 3.22,
  "/logos/capitalplus.png": 2.68,
  "/logos/finwave.png": 3.51,
  "/logos/moderns-milk.png": 1.22,
  "/logos/rapid-loans.svg": 3.3,
  "/logos/access-point.png": 2.18,
  "/logos/diligenceos.svg": 5.5,
  "/logos/edunation.jpg": 3.17,
  "/logos/veda.png": 5.44,
};

/** Equal-area sizing: logo width as a % of the tile, so wide and squarish marks read at the same weight. */
function logoWidth(src: string) {
  const r = logoAspect[src] ?? 3;
  const area = r < 1.6 ? 5500 : 7600; // squarish marks look heavier, so they get a little less area
  return `${(Math.min(Math.sqrt(area * r), 220) / 310) * 100}%`;
}

/** First word of the short name, used as a wordmark when a company has no logo file. */
const wordmark = (short: string) => short.split(" ")[0];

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

      <ul className="lb-wall" key={`${picked.join()}-${sort}`}>
        {list.slice(0, shown).map((c, i) => {
          const body = (
            <>
              <span className="lb-wall__mark">
                {c.logo ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={c.logo}
                    alt={c.website ? "" : `${c.short} logo`}
                    style={{ width: logoWidth(c.logo) }}
                    loading="lazy"
                    decoding="async"
                  />
                ) : (
                  <span className="lb-wall__word">{wordmark(c.short)}</span>
                )}
              </span>
              <span className="lb-wall__meta">
                <span>{sectorById[c.sector].name}</span>
                <span className="lb-wall__year">{c.year}</span>
              </span>
              {c.website && (
                <svg className="lb-wall__go" width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
                  <path d="M5 13L13 5M6 5h7v7" fill="none" stroke="currentColor" strokeWidth="1.6" />
                </svg>
              )}
            </>
          );
          return (
            <li key={c.slug} className="lb-wall__cell" style={{ ["--i" as string]: i % PAGE }}>
              {c.website ? (
                <a
                  className="lb-wall__link"
                  href={c.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${c.name}: visit website (opens in a new tab)`}
                >
                  {body}
                </a>
              ) : (
                <div className="lb-wall__link" title={c.name}>
                  {body}
                </div>
              )}
            </li>
          );
        })}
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
