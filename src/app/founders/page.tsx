import type { Metadata } from "next";
import { Founders } from "@/components/sq/Founders";
import { EndCards } from "@/components/sq/StoryGrid";

export const metadata: Metadata = {
  title: "Our Founders",
  description: "The founders and leadership behind MBS Ventures — Hemendra Sinh Solanki and Mahesh Ahuja.",
  alternates: { canonical: "/founders" },
};

export default function FoundersPage() {
  return (
    <>
      <section className="sq-wrap fd-hero" aria-labelledby="page-title">
        <h1 id="page-title" className="fd-title">
          {/* Letters are split for the animation; screen readers get the words whole. */}
          <span className="sr-only">Our founders</span>
          {"OUR FOUNDERS".split("").map((ch, i) => (
            <span key={i} className="fd-ch" aria-hidden="true" style={{ ["--i" as string]: i }}>
              {ch === " " ? " " : ch}
            </span>
          ))}
        </h1>
      </section>
      <section className="sq-wrap" aria-label="Founders">
        <Founders />
      </section>
      <EndCards />
    </>
  );
}
