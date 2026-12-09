"use client";

import { Plus } from "lucide-react";
import { facts } from "@/lib/data";
import { TLink } from "@/components/ui/TLink";
import { YearBarsArt, SectorRingsArt } from "./Art";

/** Paired panels (reference: "Clients" / "Services"), 492×554 at 1440. */
export function Panels() {
  return (
    <section className="cs-panels" data-theme="light" aria-label="Explore the group">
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
