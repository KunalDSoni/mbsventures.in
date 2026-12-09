import type { Metadata } from "next";
import { companies, facts, sectors } from "@/lib/data";
import { PageIntro, Words, Mark, SectionHead, cssVars } from "@/components/sq/ui";
import { Numbers } from "@/components/sq/Numbers";
import { EndCards } from "@/components/sq/StoryGrid";

export const metadata: Metadata = {
  title: "The Group",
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

export default function GroupPage() {
  return (
    <>
      <PageIntro
        eyebrow="The group"
        title={
          <>
            <Words text="Built" />{" "}
            <Mark kind="underline" i={1} delay={1}>
              company
            </Mark>{" "}
            <Words text="by company." start={2} />
          </>
        }
        meta={["India", "USA", "Australia"]}
      />
      <section className="sq-wrap" aria-label="About the group">
        <div className="sq-split" data-sq-reveal>
          <p className="sq-mono sq-sechead__label">Who we are</p>
          <div className="sq-split__body">
            <p>
              MBS Ventures began in {facts.firstYear} with a payroll management company. Today the group spans{" "}
              {facts.count} operating companies across {sectors.length} sectors.
            </p>
            <p>
              The group&apos;s companies work in business and workforce services, financial services, infrastructure,
              food and hospitality, and education — across India, and through Diligenceos Global, in the USA and
              Australia.
            </p>
          </div>
        </div>
      </section>
      <div style={{ height: "clamp(64px, 8vw, 128px)" }} />
      <Numbers title="Five sectors, thirteen companies, three countries." />
      <section id="footprint" className="sq-wrap sq-section" aria-labelledby="footprint-title">
        <SectionHead label="Footprint" />
        <h2 id="footprint-title" className="sq-h2" style={{ maxWidth: "22ch", marginBottom: 40 }} data-sq-reveal>
          Where the group&apos;s companies operate.
        </h2>
        <ul className="sq-regions">
          {regions.map((r, i) => (
            <li key={r.name} className="sq-region" data-sq-reveal style={cssVars({ "--d": i % 4 })}>
              <span className="sq-region__name">{r.name}</span>
              <span className="sq-region__cos">{r.companies.map((c) => c.short).join(" · ")}</span>
              <span className="sq-mono sq-region__tag">{r.international ? "International" : "India"}</span>
            </li>
          ))}
        </ul>
      </section>
      <EndCards />
    </>
  );
}
