import type { Metadata } from "next";
import { companies, sectors, companiesInSector } from "@/lib/data";
import { PageIntro, Words, Mark, SectionHead } from "@/components/sq/ui";
import { CompanyIndex } from "@/components/sq/CompanyIndex";
import { StoryGrid, EndCards, type Story } from "@/components/sq/StoryGrid";
import type { ArtKind } from "@/components/sq/Art";

export const metadata: Metadata = {
  title: "Portfolio",
  description: `The ${companies.length} operating companies of MBS Ventures across ${sectors.length} sectors — business and workforce services, financial services, infrastructure, food and hospitality, and education.`,
  alternates: { canonical: "/portfolio" },
};

const look: Record<string, { tone: Story["tone"]; art: ArtKind }> = {
  business: { tone: "green", art: "ledger" },
  finance: { tone: "navy", art: "flows" },
  infrastructure: { tone: "clay", art: "beams" },
  food: { tone: "sand", art: "bowl" },
  education: { tone: "ink", art: "book" },
};

export default function PortfolioPage() {
  const sectorCards: Story[] = sectors.map((s) => ({
    label: `${s.index} · Sector`,
    title: s.name,
    byline: `${companiesInSector(s.id).length} ${companiesInSector(s.id).length === 1 ? "company" : "companies"} · ${s.summary}`,
    href: "/portfolio#index",
    cta: "View",
    ...look[s.id],
  }));
  return (
    <>
      <PageIntro
        eyebrow="Our companies"
        title={
          <>
            <Mark kind="circle" delay={1}>
              Thirteen
            </Mark>{" "}
            <Words text="companies, five sectors." start={1} />
          </>
        }
        lead={<p>Every company in the group, with its business, area of operations and year of incorporation.</p>}
      />
      <section id="index" className="sq-wrap" aria-label="Company index">
        <SectionHead label="Index" />
        <CompanyIndex />
      </section>
      <section className="sq-wrap sq-section" aria-labelledby="sectors-title">
        <SectionHead label="Sectors" />
        <h2 id="sectors-title" className="sr-only">
          Sectors
        </h2>
        <StoryGrid stories={sectorCards} cols={3} />
      </section>
      <EndCards />
    </>
  );
}
