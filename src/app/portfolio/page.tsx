import type { Metadata } from "next";
import { PageHero } from "@/components/sections/PageHero";
import { PortfolioGroups } from "@/components/sections/portfolio/PortfolioGroups";
import { ContactCta } from "@/components/sections/ContactCta";
import { companies, sectors } from "@/lib/data";

export const metadata: Metadata = {
  title: "Portfolio",
  description: `The ${companies.length} operating companies of MBS Ventures across ${sectors.length} sectors — business and workforce services, financial services, infrastructure, food and hospitality, and education.`,
  alternates: { canonical: "/portfolio" },
};

export default function PortfolioPage() {
  return (
    <>
      <PageHero
        eyebrow="Portfolio"
        title="Thirteen companies, five sectors."
        intro={
          <p>
            Every company in the group, listed with its business, area of operations and year of incorporation.
          </p>
        }
        aside={
          <dl className="grid grid-cols-2 gap-6 border-t border-white/25 pt-5">
            <div>
              <dt className="t-label text-white/70">Companies</dt>
              <dd className="mt-2 text-[2.4rem] font-medium leading-none tracking-[-0.04em]">{companies.length}</dd>
            </div>
            <div>
              <dt className="t-label text-white/70">Sectors</dt>
              <dd className="mt-2 text-[2.4rem] font-medium leading-none tracking-[-0.04em]">{sectors.length}</dd>
            </div>
          </dl>
        }
      />
      <PortfolioGroups />
      <ContactCta title="Enquire about a group company." />
    </>
  );
}
