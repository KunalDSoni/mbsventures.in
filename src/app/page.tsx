import { facts, companiesInSector } from "@/lib/data";
import { Mark, Words, SectionHead } from "@/components/sq/ui";
import { StoryGrid, EndCards, type Story } from "@/components/sq/StoryGrid";
import { Numbers } from "@/components/sq/Numbers";
import { StatsLoop } from "@/components/cs/StatsLoop";
import { Founders } from "@/components/sq/Founders";
import { CompanyIndex } from "@/components/sq/CompanyIndex";
import { LatestList } from "@/components/sq/Chronicle";
import { LogoWall } from "@/components/sq/LogoWall";
import { Promo } from "@/components/lb/Promo";
import { SectorAccordion } from "@/components/lb/SectorAccordion";
import { GrowBand } from "@/components/lb/GrowBand";

const n = (id: Parameters<typeof companiesInSector>[0]) => companiesInSector(id).length;

const stories: Story[] = [
  {
    label: "Spotlight",
    title: "Modern Business Solutions: where the group began",
    byline: `Payroll management · Pan India · Since ${facts.firstYear}`,
    href: "/portfolio#sector-business",
    tone: "green",
    art: "ledger",
  },
  {
    label: "Sector",
    title: "Banking correspondence, forex and microlending",
    byline: `Financial services · ${n("finance")} companies`,
    href: "/portfolio#sector-finance",
    cta: "Explore",
    tone: "navy",
    art: "flows",
  },
  {
    label: "Chronicle",
    title: `${facts.count} incorporations, ${facts.firstYear} to ${facts.latestYear}`,
    byline: "Every company in the group, year by year",
    href: "/insights",
    cta: "View",
    tone: "sand",
    art: "timeline",
  },
  {
    label: "Footprint",
    title: "From Ahmedabad to the USA and Australia",
    byline: "Diligenceos Global · KPO services",
    href: "/group#who",
    tone: "blue",
    art: "globe",
  },
  {
    label: "Sector",
    title: "Study Circle Hub and the move into education",
    byline: "Education academies · Mumbai · 2023",
    href: "/portfolio#sector-education",
    cta: "Explore",
    tone: "ink",
    art: "book",
  },
  {
    label: "Sector",
    title: "From milk processing in Bhadohi to hotels in Sanand",
    byline: `Food & hospitality · ${n("food")} companies`,
    href: "/portfolio#sector-food",
    cta: "Explore",
    tone: "clay",
    art: "bowl",
  },
];

export default function Home() {
  return (
    <>
      <section className="sq-wrap sq-intro" aria-labelledby="hero-title">
        <h1 id="hero-title" className="sq-statement sq-intro__title">
          <Words text="We" />{" "}
          <Mark kind="underline" i={1} delay={1.1}>
            build
          </Mark>{" "}
          <Words text="the" start={2} />{" "}
          <Mark kind="circle" i={3} delay={1.5}>
            lasting
          </Mark>{" "}
          <Words text="companies that keep business moving." start={4} />
        </h1>
      </section>
      <StatsLoop />

      <section className="sq-wrap" aria-label="Stories from the group">
        <StoryGrid stories={stories} />
      </section>

      <GrowBand />

      <section className="sq-wrap sq-section" aria-labelledby="founders-title">
        <SectionHead label="Our founders" link={{ href: "/founders", text: "Meet the founders" }} />
        <h2 id="founders-title" className="sq-h2" style={{ maxWidth: "24ch", marginBottom: 40 }} data-sq-reveal>
          The people who built the group.
        </h2>
        <Founders withFilter={false} />
      </section>

      <Numbers />

      <section className="sq-wrap lb-section" aria-labelledby="sectors-title">
        <div className="lb-intro__grid" style={{ minHeight: 0, gridTemplateColumns: "minmax(0,1fr) minmax(0,2fr)", gap: 48 }}>
          <h2 id="sectors-title" className="lb-h2" data-sq-reveal>
            Our sectors
          </h2>
          <SectorAccordion initial={0} />
        </div>
      </section>

      <section className="sq-wrap sq-section" aria-labelledby="brands-title">
        <SectionHead label="Our brands" link={{ href: "/portfolio#index", text: "All companies" }} />
        <h2 id="brands-title" className="sq-h2" style={{ maxWidth: "24ch", marginBottom: 40 }} data-sq-reveal>
          The names our customers know.
        </h2>
        <LogoWall />
      </section>

      <section className="sq-wrap sq-section" aria-labelledby="companies-title">
        <SectionHead label="Our companies" link={{ href: "/portfolio", text: "Full portfolio" }} />
        <h2 id="companies-title" className="sq-h2" style={{ maxWidth: "24ch", marginBottom: 40 }} data-sq-reveal>
          Thirteen operating companies across five sectors.
        </h2>
        <CompanyIndex />
      </section>

      <section className="sq-wrap" aria-labelledby="latest-title">
        <SectionHead label="Latest from the chronicle" link={{ href: "/insights", text: "View all" }} />
        <h2 id="latest-title" className="sr-only">
          Latest incorporations
        </h2>
        <LatestList />
      </section>

      <Promo kicker="Every incorporation, year by year, in" title="The Chronicle" href="/insights" />

      <EndCards />
    </>
  );
}
