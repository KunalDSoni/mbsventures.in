"use client";

import { useEffect, useId, useState, type ReactNode } from "react";

/** `id` makes the row a link target: visiting `#<id>` opens it. */
export type AccordionItem = { id?: string; title: string; meta?: string; body: ReactNode };

/** Ruled list of rows that open with a round plus button. */
export function Accordion({ items, initial = null }: { items: AccordionItem[]; initial?: number | null }) {
  const [open, setOpen] = useState<number | null>(initial);
  const uid = useId();
  // Keyed on the ids, not `items` (a new array each render), so closing a linked row sticks.
  const ids = items.map((it) => it.id ?? "").join("|");
  useEffect(() => {
    const list = ids.split("|");
    const openFromHash = () => {
      const i = list.findIndex((id) => id && `#${id}` === window.location.hash);
      if (i >= 0) setOpen(i);
    };
    openFromHash();
    window.addEventListener("hashchange", openFromHash);
    return () => window.removeEventListener("hashchange", openFromHash);
  }, [ids]);
  return (
    <ul className="lb-acc">
      {items.map((it, i) => {
        const isOpen = open === i;
        const pid = `${uid}-p${i}`;
        return (
          <li
            key={it.title}
            id={it.id}
            className="lb-acc__item"
            data-open={isOpen}
            data-sq-reveal
            style={{ ["--d" as string]: i % 5, scrollMarginTop: it.id ? 100 : undefined }}
          >
            <h3>
              <button type="button" className="lb-acc__btn" aria-expanded={isOpen} aria-controls={pid} onClick={() => setOpen(isOpen ? null : i)}>
                <span className="lb-acc__title">{it.title}</span>
                {it.meta && <span className="sq-mono lb-acc__meta">{it.meta}</span>}
                <span className="lb-plus" aria-hidden="true" />
              </button>
            </h3>
            <div id={pid} className="lb-acc__panel" role="region" inert={!isOpen}>
              <div>
                <div className="lb-acc__body">{it.body}</div>
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
