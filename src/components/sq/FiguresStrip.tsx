import { companies, sectors, facts } from "@/lib/data";

/** Every figure is derived from the incorporation register in lib/data.ts. */
const items = [
  { value: String(facts.count), label: "operating companies" },
  { value: String(sectors.length), label: "sectors" },
  { value: String(facts.firstYear), label: "first incorporation" },
  { value: "3", label: "countries of operation" },
  { value: String(companies.filter((c) => c.regions === "Pan India").length), label: "pan-India companies" },
  { value: `${facts.latestYear - facts.firstYear} yrs`, label: "of building companies" },
  { value: String(companies.filter((c) => c.year === facts.latestYear).length), label: `incorporated in ${facts.latestYear}` },
];

const dots = ["#e03c39", "#0504aa", "#000", "#007354", "#cbc1b4"];

/** Endless ruled marquee of the group's figures; pauses on hover. */
export function FiguresStrip() {
  return (
    <div className="sq-strip sq-fadein" style={{ ["--delay" as string]: "1s" }} role="region" aria-label="MBS Ventures in figures">
      <div className="sq-strip__track">
        {[0, 1].map((copy) => (
          <ul key={copy} className="sq-strip__list" aria-hidden={copy === 1 || undefined}>
            {items.map((it, i) => (
              <li key={it.label} className="sq-strip__item">
                <i style={{ background: dots[i % dots.length] }} />
                <b>{it.value}</b>
                <span className="sq-mono">{it.label}</span>
              </li>
            ))}
          </ul>
        ))}
      </div>
    </div>
  );
}
