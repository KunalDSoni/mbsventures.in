import { TLink } from "@/components/ui/TLink";
import { Art, type ArtKind } from "./Art";
import { Arrow, cssVars } from "./ui";

export type Story = {
  label: string;
  title: string;
  byline?: string;
  href: string;
  cta?: string;
  tone: "green" | "blue" | "ink" | "navy" | "clay" | "sand";
  art: ArtKind;
};

/** Framed square story cards in a hairline grid. */
export function StoryGrid({
  stories,
  cols = 3,
  wide = false,
  headingLevel = 3,
}: {
  stories: Story[];
  cols?: 2 | 3;
  /** Short, wide cards (used for the closing links). */
  wide?: boolean;
  headingLevel?: 2 | 3;
}) {
  const H = headingLevel === 2 ? "h2" : "h3";
  return (
    <ul className={`sq-grid${cols === 3 ? " sq-grid--3" : ""}${wide ? " sq-grid--wide" : ""}`}>
      {stories.map((s, i) => (
        <li key={s.title} className="sq-cell" data-sq-reveal style={cssVars({ "--d": i % cols })}>
          <TLink href={s.href} className={`sq-card sq-card--${s.tone}`}>
            <div className="sq-card__media">
              <Art kind={s.art} />
            </div>
            <div className="sq-card__top">
              <span className="sq-chip">
                <i />
                {s.label}
              </span>
              <span className="sq-card__cta">
                {s.cta ?? "Read"} <Arrow className="h-4 w-4" />
              </span>
            </div>
            <div className="sq-card__bottom">
              <H className="sq-card__title">{s.title}</H>
              {s.byline && <p className="sq-card__by">{s.byline}</p>}
            </div>
          </TLink>
        </li>
      ))}
    </ul>
  );
}

export const endCards: Story[] = [
  {
    label: "Portfolio",
    title: "Explore our companies",
    href: "/portfolio",
    cta: "Explore",
    tone: "green",
    art: "grid",
  },
  {
    label: "Contact",
    title: "Talk to the group",
    href: "/contact",
    cta: "Write",
    tone: "blue",
    art: "plane",
  },
];

export function EndCards() {
  return (
    <section className="sq-wrap sq-section" aria-label="Next steps">
      <StoryGrid stories={endCards} cols={2} wide />
    </section>
  );
}
