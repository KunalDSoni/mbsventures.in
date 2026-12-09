import type { ReactNode } from "react";
import { Shapes, type Composition } from "./Shapes";

/** Split page opener: oversized grotesk title and intro on the left, a shape composition on the right. */
export function GeoIntro({
  title,
  intro,
  body,
  shapes,
  art,
  id = "page-title",
}: {
  title: ReactNode;
  intro?: ReactNode;
  body?: ReactNode;
  shapes?: Composition;
  /** Replaces the shape composition with custom content. */
  art?: ReactNode;
  id?: string;
}) {
  return (
    <section className="lb-intro" aria-labelledby={id}>
      <div className="sq-wrap lb-intro__grid">
        <div className="lb-intro__text">
          <h1 id={id} className="lb-display">
            {title}
          </h1>
          {intro && (
            <div className="lb-lead sq-fadein" style={{ ["--delay" as string]: "0.5s" }}>
              {intro}
            </div>
          )}
          {body && (
            <div className="lb-intro__body sq-fadein" style={{ ["--delay" as string]: "0.7s" }}>
              {body}
            </div>
          )}
        </div>
        <div className={`lb-intro__art${art ? " lb-intro__art--custom" : ""}`} data-sq-reveal="fade">
          {art ?? (shapes && <Shapes kind={shapes} />)}
        </div>
      </div>
    </section>
  );
}
