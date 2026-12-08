import type { Metadata } from "next";
import { PageHero } from "@/components/sections/PageHero";
import { Composition, Growth } from "@/components/sections/group/GroupStructure";
import { Footprint } from "@/components/sections/home/Footprint";
import { ContactCta } from "@/components/sections/ContactCta";
import { facts } from "@/lib/data";

export const metadata: Metadata = {
  title: "The Group",
  description: `How MBS Ventures is structured: ${facts.count} operating companies across five sectors, built since ${facts.firstYear} and operating across India, the USA and Australia.`,
  alternates: { canonical: "/group" },
};

export default function GroupPage() {
  return (
    <>
      <PageHero
        eyebrow="The group"
        title="Built company by company."
        intro={
          <p>
            MBS Ventures began in {facts.firstYear} with a payroll management company. Today the group spans {facts.count}{" "}
            operating companies across five sectors.
          </p>
        }
        aside={
          <p className="border-t border-white/25 pt-5 text-[0.95rem] leading-relaxed text-white/70">
            India · USA · Australia
          </p>
        }
      />
      <Composition />
      <Growth />
      <Footprint />
      <ContactCta />
    </>
  );
}
