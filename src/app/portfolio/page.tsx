import type { Metadata } from "next";
import { companies, sectors } from "@/lib/data";
import { Words } from "@/components/sq/ui";
import { GeoIntro } from "@/components/lb/GeoIntro";
import { SectorAccordion } from "@/components/lb/SectorAccordion";
import { CompanyTiles } from "@/components/lb/CompanyTiles";
import { Band } from "@/components/lb/Band";

export const metadata: Metadata = {
  title: "Portfolio",
  description: `The ${companies.length} operating companies of MBS Ventures across ${sectors.length} sectors — business and workforce services, financial services, infrastructure, food and hospitality, and education.`,
  alternates: { canonical: "/portfolio" },
};

export default function PortfolioPage() {
  return (
    <>
      <GeoIntro
        shapes="portfolio"
        title={
          <>
            <Words text="Our" />
            <br />
            <Words text="Portfolio" start={1} />
          </>
        }
        intro={<p>Five sectors. Thirteen companies. Each built for its market.</p>}
        body={
          <p>
            Every company in the group, with its business, area of operations and year of incorporation — from payroll
            management in 2004 to hospitality and turnkey infrastructure in 2024.
          </p>
        }
      />
      <section className="sq-wrap lb-section" aria-labelledby="sectors-title">
        <h2 id="sectors-title" className="lb-h2 lb-head" data-sq-reveal>
          Our sectors
        </h2>
        <SectorAccordion anchors />
      </section>
      <section id="index" className="sq-wrap lb-section" aria-labelledby="companies-title">
        <h2 id="companies-title" className="lb-h2 lb-head" data-sq-reveal>
          Our portfolio companies
        </h2>
        <CompanyTiles />
      </section>
      <Band href="/group" label="Our story" />
    </>
  );
}
