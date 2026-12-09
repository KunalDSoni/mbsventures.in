import { facts, companiesInSector, sectors } from "@/lib/data";
import { Mark, Words, SectionHead } from "@/components/sq/ui";
import { StoryGrid, EndCards, type Story } from "@/components/sq/StoryGrid";
import { Numbers } from "@/components/sq/Numbers";
import { CompanyIndex } from "@/components/sq/CompanyIndex";
import { LatestList } from "@/components/sq/Chronicle";

const n = (id: Parameters<typeof companiesInSector>[0]) => companiesInSector(id).length;

const stories: Story[] = [
  {
    label: "Spotlight",
    title: "Modern Business Solutions: where the group began",
    byline: `Payroll management · Pan India · Since ${facts.firstYear}`,
    href: "/portfolio",
    tone: "green",
    art: "ledger",
  },
  {
    label: "Sector",
    title: "Banking correspondence, forex and microlending",
    byline: `Financial services · ${n("finance")} companies`,
    href: "/portfolio",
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
    href: "/group#footprint",
    tone: "blue",
    art: "globe",
  },
  {
    label: "Sector",
    title: "Study Circle Hub and the move into education",
    byline: "Education academies · Mumbai · 2023",
    href: "/portfolio",
    cta: "Explore",
    tone: "ink",
    art: "book",
  },
  {
    label: "Sector",
    title: "From milk processing in Bhadohi to hotels in Sanand",
    byline: `Food & hospitality · ${n("food")} companies`,
    href: "/portfolio",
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
        <p className="sq-mono sq-intro__meta sq-fadein" style={{ ["--delay" as string]: "1s" }}>
          <span>{facts.count} companies</span>
          <span>{sectors.length} sectors</span>
          <span>Since {facts.firstYear}</span>
          <span>India · USA · Australia</span>
        </p>
      </section>

      <section className="sq-wrap" aria-label="Stories from the group">
        <StoryGrid stories={stories} />
      </section>

      <div style={{ height: "clamp(64px, 8vw, 128px)" }} />
      <Numbers />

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

      <EndCards />
    </>
  );
}
