import type { Metadata } from "next";
import { companies, facts, sectors } from "@/lib/data";
import { Words, cssVars } from "@/components/sq/ui";
import { GeoIntro } from "@/components/lb/GeoIntro";
import { StatRows } from "@/components/lb/StatRows";
import { SideNav } from "@/components/lb/SideNav";
import { SectorAccordion } from "@/components/lb/SectorAccordion";
import { Band } from "@/components/lb/Band";
import { Shapes } from "@/components/lb/Shapes";

export const metadata: Metadata = {
  title: "Our Story",
  description: `How MBS Ventures is structured: ${facts.count} operating companies across five sectors, built since ${facts.firstYear} and operating across India, the USA and Australia.`,
  alternates: { canonical: "/group" },
};

/** Areas of operation as written in the register, with the companies working there. */
const regions = Array.from(new Set(companies.map((c) => c.regions))).map((r) => ({
  name: r,
  companies: companies.filter((c) => c.regions === r),
  international: companies.some((c) => c.regions === r && c.international),
}));
regions.sort((a, b) => b.companies.length - a.companies.length || a.name.localeCompare(b.name));

const sections = [
  { id: "who", label: "Who we are" },
  { id: "footprint", label: "Footprint" },
  { id: "sectors", label: "Our sectors" },
];

export default function GroupPage() {
  return (
    <>
      <GeoIntro
        shapes="story"
        title={
          <>
            <Words text="Our" />
            <br />
            <Words text="Story" start={1} />
          </>
        }
        intro={<p>Built company by company, since {facts.firstYear}.</p>}
        body={
          <p>
            MBS Ventures began in {facts.firstYear} with a payroll management company. Today the group spans {facts.count}{" "}
            operating companies across {sectors.length} sectors, in India, the USA and Australia.
          </p>
        }
      />
      <StatRows
        rows={[
          { value: facts.count, label: "operating companies" },
          { value: sectors.length, label: "sectors" },
          { value: facts.firstYear, label: "first incorporation", plain: true },
          { value: 3, label: "countries of operation" },
        ]}
      />
      <div className="sq-wrap lb-section">
        <div className="lb-withside">
          <div style={{ display: "grid", gap: "clamp(56px, 7vw, 112px)" }}>
            <section id="who" aria-labelledby="who-title" style={{ scrollMarginTop: 100 }}>
              <h2 id="who-title" className="lb-h2 lb-head" data-sq-reveal>
                Who we are
              </h2>
              <div className="lb-intro__grid" style={{ minHeight: 0, gap: 40 }}>
                <div className="sq-split__body" data-sq-reveal>
                  <p>
                    A group of operating companies in business and workforce services, financial services, infrastructure,
                    food and hospitality, and education.
                  </p>
                  <p>
                    It started with payroll management for clients across India. Corporate services, marketing, HR
                    technology and knowledge process outsourcing followed — and through Diligenceos Global, the group now
                    serves clients in the USA and Australia.
                  </p>
                </div>
                <div style={{ aspectRatio: "1 / 1" }} data-sq-reveal="fade">
                  <Shapes kind="dots" />
                </div>
              </div>
            </section>
            <section id="footprint" aria-labelledby="footprint-title" style={{ scrollMarginTop: 100 }}>
              <h2 id="footprint-title" className="lb-h2 lb-head" data-sq-reveal>
                Footprint
              </h2>
              <div className="lb-panel" data-sq-reveal>
                <ul className="sq-regions">
                  {regions.map((r, i) => (
                    <li key={r.name} className="sq-region" data-sq-reveal style={cssVars({ "--d": i % 4 })}>
                      <span className="sq-region__name">{r.name}</span>
                      <span className="sq-region__cos">{r.companies.map((c) => c.short).join(" · ")}</span>
                      <span className="sq-mono sq-region__tag">{r.international ? "International" : "India"}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </section>
            <section id="sectors" aria-labelledby="sectors-title" style={{ scrollMarginTop: 100 }}>
              <h2 id="sectors-title" className="lb-h2 lb-head" data-sq-reveal>
                Our sectors
              </h2>
              <SectorAccordion />
            </section>
          </div>
          <SideNav items={sections} />
        </div>
      </div>
      <Band href="/portfolio" label="Our portfolio" />
    </>
  );
}
