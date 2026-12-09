import type { Metadata } from "next";
import { facts } from "@/lib/data";
import { PageIntro, Words, Mark } from "@/components/sq/ui";
import { ChronicleYears } from "@/components/sq/Chronicle";
import { EndCards } from "@/components/sq/StoryGrid";

export const metadata: Metadata = {
  title: "Insights — Chronicle",
  description: `The MBS Ventures chronicle: every incorporation in the group from ${facts.firstYear} to ${facts.latestYear}, year by year.`,
  alternates: { canonical: "/insights" },
};

export default function InsightsPage() {
  return (
    <>
      <PageIntro
        eyebrow="Chronicle"
        title={
          <>
            <Words text="Two decades," />{" "}
            <Mark kind="underline" i={2} delay={1}>
              year
            </Mark>{" "}
            <Words text="by year." start={3} />
          </>
        }
        lead={
          <p>
            A record of every incorporation in the group, from the first company in {facts.firstYear} to the most recent
            in {facts.latestYear}.
          </p>
        }
      />
      <section className="sq-wrap" aria-label="Incorporations by year">
        <ChronicleYears />
      </section>
      <EndCards />
    </>
  );
}
