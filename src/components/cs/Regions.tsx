"use client";

import dynamic from "next/dynamic";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { companies } from "@/lib/data";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { CsButton } from "./CsButton";
import { useSectionAnim } from "./useSectionAnim";

const DotGlobe = dynamic(() => import("./fx/DotGlobe").then((m) => m.DotGlobe), { ssr: false });

/**
 * Reference ("exchanges"), from its GSAP setup:
 *  - A paused, repeating timeline (repeatDelay .3) tweens --inner-percentage 0→100% over
 *    10s linear — drawn as a conic progress ring on the "next" button — and advances the
 *    zone when it completes. It plays while the section is in view and pauses outside it.
 *  - Changing zone: the zone title drops out (opacity 0, yPercent 25, .3s power3.out),
 *    swaps text, then rises back; the zone's rows fade/slide in (0.5s ease-out from
 *    translateY(50%)) with delays 0.5s + 0.05s per row, its footer at 0.85s.
 *  - Prev/next restart the timeline from 0.
 */
const MAX = 5;
const india = companies.filter((c) => !c.international);
const intl = companies.filter((c) => c.international);

const zones = [
  { name: "India", country: "India", lon: 79, lat: 22, list: india },
  { name: "USA", country: "United States of America", lon: -98, lat: 39, list: intl },
  { name: "Australia", country: "Australia", lon: 134, lat: -25, list: intl },
];

export function Regions() {
  const root = useRef<HTMLElement>(null);
  const titleEl = useRef<HTMLHeadingElement>(null);
  const [i, setI] = useState(0);
  const [title, setTitle] = useState(zones[0].name);
  const [started, setStarted] = useState(false);
  const tl = useRef<gsap.core.Timeline | null>(null);
  const first = useRef(true);

  useSectionAnim(
    root,
    ({ reduced }) => {
      const el = root.current!;
      if (reduced) {
        el.style.setProperty("--inner-percentage", "30%");
        gsap.set(titleEl.current, { opacity: 1, yPercent: 0 });
        setStarted(true);
        return;
      }
      const t = gsap.timeline({ paused: true, repeat: -1, repeatDelay: 0.3 });
      t.fromTo(
        el,
        { "--inner-percentage": "0%" },
        {
          "--inner-percentage": "100%",
          duration: 10,
          ease: "linear",
          onComplete: () => setI((x) => (x + 1) % zones.length),
        }
      );
      tl.current = t;
      ScrollTrigger.create({
        trigger: el,
        start: "top bottom",
        end: "bottom top",
        onEnter: () => {
          t.play();
          gsap.to(titleEl.current, { opacity: 1, yPercent: 0, duration: 0.3, ease: "power3.out" });
          setStarted(true);
        },
        onEnterBack: () => t.play(),
        onLeave: () => t.pause(),
        onLeaveBack: () => t.pause(),
      });
      return () => {
        t.kill();
        tl.current = null;
      };
    },
    () => gsap.set(titleEl.current, { opacity: 0, yPercent: 25 })
  );

  // Zone title swap, exactly as the reference: out .3s, change text, back in .3s.
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    const h = titleEl.current;
    if (!h) return;
    const tw = gsap.to(h, {
      opacity: 0,
      yPercent: 25,
      duration: 0.3,
      ease: "power3.out",
      onComplete: () => {
        setTitle(zones[i].name);
        gsap.to(h, { opacity: 1, yPercent: 0, duration: 0.3, ease: "power3.out" });
      },
    });
    return () => {
      tw.kill();
    };
  }, [i]);

  const go = (d: number) => {
    setI((x) => (x + d + zones.length) % zones.length);
    tl.current?.progress(0).play();
  };

  return (
    <section ref={root} className="cs-regions" data-theme="light" aria-labelledby="regions-title">
      <div className="cs-regions__map" aria-hidden="true">
        <DotGlobe targets={zones} active={i} />
      </div>

      <div className="cs-regions__head">
        <h2 id="regions-title" className="cs-regions__title">
          MBS Ventures operates its companies across India, the USA and Australia
        </h2>
        <h3 ref={titleEl} className="cs-regions__zone" aria-live="polite">
          {title}
        </h3>
      </div>

      <div className="cs-regions__list">
        <div className="cs-regions__inner">
          {zones.map((z, k) => {
            const more = Math.max(z.list.length - MAX, 0);
            return (
              <div key={z.name} className={`cs-zone${started && k === i ? " active" : ""}`} aria-hidden={k !== i}>
                {z.list.slice(0, MAX).map((c) => (
                  <div key={c.slug} className="cs-zone__row">
                    <p>{c.short}</p>
                    <p className="muted">({c.regions})</p>
                  </div>
                ))}
                <div className="cs-zone__footer">
                  {more > 0 && <p className="muted">+ {more} more in {z.name}</p>}
                  <CsButton href="/portfolio" size="small">
                    See all
                  </CsButton>
                </div>
              </div>
            );
          })}
        </div>
        <div className="cs-regions__nav">
          <button type="button" className="cs-circ" aria-label="Previous region" onClick={() => go(-1)}>
            <ChevronLeft strokeWidth={1.5} aria-hidden="true" />
          </button>
          <button type="button" className="cs-circ cs-circ--next" aria-label="Next region" onClick={() => go(1)}>
            <span className="cs-circ__ring" aria-hidden="true" />
            <ChevronRight strokeWidth={1.5} aria-hidden="true" />
          </button>
        </div>
      </div>
    </section>
  );
}
