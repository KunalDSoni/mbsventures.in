"use client";

import { Plus } from "lucide-react";
import { useRef } from "react";
import { gsap, bp } from "@/lib/gsap";
import { useSectionAnim } from "./useSectionAnim";
import { facts } from "@/lib/data";
import { TLink } from "@/components/ui/TLink";
import { YearBarsArt, SectorRingsArt } from "./Art";

/**
 * Paired panels (reference "vectors": "Clients" / "Services"), 492×554 at 1440.
 * Cards start at opacity 0 / y 140 (80 below 1024px) and rise with power2.out,
 * stagger .25, duration 2, scrubbed from section top hitting the viewport bottom to
 * section bottom hitting it. The whole section then fades out as its bottom
 * travels from the viewport centre to the top, revealing the story beneath.
 */
export function Panels() {
  const root = useRef<HTMLElement>(null);
  useSectionAnim(
    root,
    ({ vw, reduced }) => {
      const el = root.current!;
      const cards = el.querySelectorAll(".cs-panel");
      if (reduced) {
        gsap.set(cards, { opacity: 1, y: 0 });
        return;
      }
      gsap.to(cards, {
        opacity: 1,
        y: 0,
        delay: vw > bp.small || vw <= bp.xsmall ? 0 : 2.5,
        ease: "power2.out",
        stagger: 0.25,
        duration: 2,
        scrollTrigger: { trigger: el, start: "top bottom", end: "bottom bottom", scrub: vw > bp.small },
      });
      gsap.to(el, {
        opacity: 0,
        ease: "none",
        scrollTrigger: { trigger: el, start: "bottom center", end: "bottom top", scrub: true },
      });
    },
    ({ vw }) => gsap.set(root.current!.querySelectorAll(".cs-panel"), { opacity: 0, y: vw > bp.small ? 140 : 80 })
  );
  return (
    <section ref={root} className="cs-panels" data-theme="light" aria-label="Explore the group">
      <div className="cs-panels__grid">
        <Panel href="/portfolio" title="Portfolio" art={<YearBarsArt />}>
          <b>Thirteen operating companies</b>, from payroll and banking correspondence to milk processing, each listed
          with <b>its business, regions</b> and year of incorporation.
        </Panel>
        <Panel href="/group" title="Group" art={<SectorRingsArt />}>
          MBS Ventures organises its companies across <b>five sectors</b>, from workforce and financial services to
          infrastructure, food and education, <b>built since {facts.firstYear}</b>.
        </Panel>
      </div>
    </section>
  );
}

function Panel({ href, title, art, children }: { href: string; title: string; art: React.ReactNode; children: React.ReactNode }) {
  return (
    <TLink href={href} className="cs-panel">
      <h3 className="cs-panel__title">{title}</h3>
      <div className="cs-panel__media">
        {art}
        <span className="cs-panel__plus" aria-hidden="true">
          <Plus strokeWidth={1.75} />
        </span>
      </div>
      <p className="cs-panel__copy">{children}</p>
    </TLink>
  );
}
