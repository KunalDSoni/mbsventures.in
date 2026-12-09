import type { Metadata } from "next";
import { facts } from "@/lib/data";
import { Words } from "@/components/sq/ui";
import { GeoIntro } from "@/components/lb/GeoIntro";
import { Band } from "@/components/lb/Band";
import { ChronicleYears } from "@/components/sq/Chronicle";

export const metadata: Metadata = {
  title: "Insights — Chronicle",
  description: `The MBS Ventures chronicle: every incorporation in the group from ${facts.firstYear} to ${facts.latestYear}, year by year.`,
  alternates: { canonical: "/insights" },
};

export default function InsightsPage() {
  return (
    <>
      <GeoIntro
        shapes="expertise"
        title={
          <>
            <Words text="The" />
            <br />
            <Words text="Chronicle" start={1} />
          </>
        }
        intro={<p>Two decades, year by year.</p>}
        body={
          <p>
            A record of every incorporation in the group, from the first company in {facts.firstYear} to the most recent
            in {facts.latestYear}.
          </p>
        }
      />
      <div style={{ height: "clamp(48px, 6vw, 96px)" }} />
      <section className="sq-wrap" aria-label="Incorporations by year">
        <ChronicleYears />
      </section>
      <div style={{ height: "clamp(48px, 6vw, 96px)" }} />
      <Band href="/portfolio" label="Our portfolio" tone="blue" />
    </>
  );
}
