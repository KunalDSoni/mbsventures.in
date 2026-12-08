import type { Metadata } from "next";
import { PageHero } from "@/components/sections/PageHero";
import { Chronicle } from "@/components/sections/insights/Chronicle";
import { ContactCta } from "@/components/sections/ContactCta";
import { facts } from "@/lib/data";

export const metadata: Metadata = {
  title: "Insights — Chronicle",
  description: `The MBS Ventures chronicle: every incorporation in the group from ${facts.firstYear} to ${facts.latestYear}, year by year.`,
  alternates: { canonical: "/insights" },
};

export default function InsightsPage() {
  return (
    <>
      <PageHero
        eyebrow="Insights · Chronicle"
        title="Two decades, year by year."
        intro={
          <p>
            A record of every incorporation in the group, from the first company in {facts.firstYear} to the most recent
            in {facts.latestYear}.
          </p>
        }
      />
      <Chronicle />
      <ContactCta />
    </>
  );
}
