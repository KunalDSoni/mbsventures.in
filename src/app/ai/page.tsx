import type { Metadata } from "next";
import type { CSSProperties, HTMLAttributes } from "react";
import { AiMotion } from "@/components/ai/AiMotion";
import { Fourteenth } from "@/components/ai/Fourteenth";
import { Arrow, Mark } from "@/components/sq/ui";
import { TLink } from "@/components/ui/TLink";
import { companiesByYear, type SectorId } from "@/lib/data";
import "./ai.css";

const BASE = process.env.NEXT_PUBLIC_BASE_PATH || "";

export const metadata: Metadata = {
  title: "AI",
  description: "MBS Ventures is investing in companies building AI.",
  alternates: { canonical: "/ai" },
};

/** -w wide photo, -s square photo. Line drawings of them are in lines.json (tools/ai-lines/trace.mjs). */
const Pic = ({ name, alt = "", eager, ...rest }: { name: string; alt?: string; eager?: boolean } & HTMLAttributes<HTMLImageElement> & { [data: `data-${string}`]: string }) => (
  // eslint-disable-next-line @next/next/no-img-element
  <img src={`${BASE}/ai/${name}.webp`} alt={alt} loading={eager ? "eager" : "lazy"} {...rest} />
);

const photos = ["atal-bridge", "sealink", "robots", "coast-road", "port", "sealink-night", "robot-blue", "building-dusk"];

/** The data layer: one bar per company, from its year of incorporation to today. */
const FROM = 2003, TO = 2027;
const bar: Record<SectorId, [label: string, color: string]> = {
  business: ["Workforce", "var(--lb-blue)"],
  finance: ["Finance", "#000"],
  infrastructure: ["Infrastructure", "var(--lb-red)"],
  food: ["Food", "var(--sq-green)"],
  education: ["Education", "#a8987f"],
};
const order = Object.keys(bar) as SectorId[];

const beats: { label: string; title: string; text: string; cta: [string, string] }[] = [
  {
    label: "Our focus",
    title: "We’re investing in AI companies.",
    text: "MBS Ventures has been starting and running companies since 2004. Now we want to back the teams building AI.",
    cta: ["Talk to us", "/contact"],
  },
  {
    label: "Our experience",
    title: "We know the work AI has to do.",
    text: "Payroll, lending, foreign exchange, food and education. Our companies do this work every day.",
    cta: ["See our companies", "/portfolio"],
  },
  {
    label: "Our record",
    title: "Twenty years, company by company.",
    text: "The first was incorporated in 2004 and the newest in 2024. Next, we want to add the teams building AI.",
    cta: ["Read the chronicle", "/insights"],
  },
];

const quote = "Since 2004 we have run companies that do real work. The next ones will do it with AI.".split(" ");
/** Line drawings on a 300 x 150 sheet. Each path draws itself when its card comes into view. */
const looksFor = [
  {
    title: "A working product people already use.",
    tone: "var(--sq-green)",
    text: "They would miss it if it stopped. We care more about that than a polished demo.",
    lines: ["M14 128C60 126 74 112 104 104S150 98 172 76S222 40 286 20", "M14 134C60 133 78 122 106 116S154 111 178 94S226 66 286 50", "M14 140C60 139 82 132 108 128S158 124 184 112S230 92 286 80"],
    drops: ["M104 104V144", "M172 76V144", "M286 20V144"],
    pins: [[104, 104], [172, 76], [286, 20]],
  },
  {
    title: "A clear customer who pays for it.",
    tone: "var(--lb-red)",
    text: "You can say who buys it, and what it saves them.",
    lines: [14, 38, 62, 86, 110, 134].map((y) => `M16 ${y + 1}C120 ${y + 1} 130 75 226 75`),
    drops: ["M226 75H288"],
    pins: [[16, 15], [16, 39], [16, 63], [16, 87], [16, 111], [16, 135], [226, 75], [288, 75]],
  },
  {
    title: "A small team that builds.",
    tone: "var(--lb-blue)",
    text: "The people who had the idea are the people making it.",
    lines: [[96, 75], [150, 75], [204, 75]].flatMap(([x, y]) => [62, 46, 30].map((r) => `M${x - r} ${y}a${r} ${r} 0 1 1 ${r * 2} 0a${r} ${r} 0 1 1 ${-r * 2} 0`)),
    drops: ["M96 75H204"],
    pins: [[96, 75], [150, 75], [204, 75]],
  },
];

const Label = ({ children }: { children: string }) => <p className="aix-label">{children}</p>;

export default function AiPage() {
  return (
    <AiMotion>
      <div data-dark className="aix-dark">
        <div className="aix-open">
          <div data-head className="sq-wrap aix-open__copy">
            <h1>
              We back AI that does <Mark kind="circle" delay={0.9}>real work.</Mark>
            </h1>
            <p>We have been running companies since 2004. Now we want to invest in the teams building AI.</p>
          </div>
          <div data-hero className="aix-hero">
            <div data-card className="aix-hero__card">
              {photos.map((p, i) => (
                <Pic key={p} name={`${p}-w`} eager={i < 2} data-slide={`${p}-w`} className="aix-fill aix-cut" alt={i ? "" : "The Atal Bridge in Ahmedabad, looking down the walkway under its red and orange sails"} />
              ))}
              <div className="aix-hero__shade" />
              <canvas data-hero-art className="aix-fill" aria-hidden="true" />
            </div>
          </div>
        </div>

        <div data-show className="aix-show">
          <div className="aix-show__pin">
            <div data-stage className="aix-stack" aria-hidden="true">
              <div data-stack className="aix-stack__in">
                <div className="aix-plane aix-plane--back" />
                <div className="aix-plane aix-plane--back2" />
                <div data-photos className="aix-plane aix-plane--photo">
                  {photos.map((p) => (
                    <Pic key={p} name={`${p}-w`} data-photo="" className="aix-fill aix-cut" />
                  ))}
                </div>
                <div data-pane data-nodes={order.map((id) => bar[id][0]).join()} className="aix-plane aix-pane">
                  {companiesByYear.map((c) => (
                    <div key={c.slug} data-row={order.indexOf(c.sector)}>
                      <span>{c.year}</span>
                      <span>{c.short}</span>
                      <i style={{ left: `${36 + ((c.year - FROM) / (TO - FROM)) * 60}%`, background: bar[c.sector][1] }} />
                    </div>
                  ))}
                </div>
                <canvas data-art />
              </div>
            </div>
            <div className="aix-beats">
              {beats.map((b) => (
                <div key={b.label} data-beat className="aix-beat">
                  <Label>{b.label}</Label>
                  <h2>{b.title}</h2>
                  <p>{b.text}</p>
                  <TLink href={b.cta[1]} className="aix-btn aix-btn--paper">
                    {b.cta[0]} <Arrow />
                  </TLink>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="aix-sheets">
        <section data-under data-quote-box className="aix-quote" aria-label="What we do">
          <div data-scan-box className="aix-quote__pic" aria-hidden="true">
            {["sealink", "robots", "port"].map((p) => (
              <Pic key={p} name={`${p}-s`} data-scan={`${p}-s`} className="aix-fill aix-cut" />
            ))}
            {Array.from({ length: 24 }, (_, i) => (
              <i key={i} data-dot className="aix-pin" />
            ))}
            {[0, 1, 2, 3].map((i) => (
              <i key={i} data-box className="aix-box" />
            ))}
          </div>
          <div className="aix-quote__panel">
            <p data-quote>
              {quote.map((w, i) => (
                <span key={i} data-word>
                  {w}{" "}
                </span>
              ))}
            </p>
          </div>
        </section>

        <section className="aix-look" aria-labelledby="aix-look-title">
          <div className="sq-wrap">
            <h2 id="aix-look-title">What we look for</h2>
            <div className="aix-look__grid">
              {looksFor.map((l) => (
                <article key={l.title} style={{ "--tone": l.tone } as CSSProperties}>
                  <svg data-in="" className="aix-draw" viewBox="0 0 300 150" preserveAspectRatio="xMinYMid meet" aria-hidden="true">
                    {l.drops.map((d) => (
                      <path key={d} d={d} className="aix-draw__dots" />
                    ))}
                    {l.lines.map((d, i) => (
                      <path key={d} d={d} pathLength={1} className="aix-draw__line" style={{ transitionDelay: `${i * 0.12}s` }} />
                    ))}
                    {l.pins.map(([x, y]) => (
                      <circle key={`${x},${y}`} cx={x} cy={y} r="4.5" />
                    ))}
                  </svg>
                  <h3>{l.title}</h3>
                  <p>{l.text}</p>
                </article>
              ))}
            </div>
          </div>
        </section>
      </div>

      <Fourteenth />

      <section className="aix-close" aria-labelledby="aix-close-title">
        <div className="aix-close__copy">
          <h2 id="aix-close-title">Or just talk to us.</h2>
          <p>Tell us what you’re building and who it helps.</p>
          <TLink href="/contact" className="aix-btn aix-btn--paper">
            Talk to us <Arrow />
          </TLink>
        </div>
        <div className="aix-close__art" aria-hidden="true">
          <canvas data-bridge />
        </div>
      </section>
    </AiMotion>
  );
}
