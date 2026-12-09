import { TLink } from "@/components/ui/TLink";
import { Eye } from "./Eye";

/** Two-panel promo: cobalt message panel beside the eye graphic. */
export function Promo({ kicker, title, href, cta = "Discover more" }: { kicker: string; title: string; href: string; cta?: string }) {
  return (
    <section className="sq-wrap lb-promo-wrap" aria-label={title}>
      <div className="lb-promo" data-sq-reveal>
        <div className="lb-promo__text">
          <p className="lb-promo__kicker">{kicker}</p>
          <p className="lb-promo__title">{title}</p>
          <TLink href={href} className="lb-pill lb-pill--light">
            {cta}
          </TLink>
        </div>
        <div className="lb-promo__art">
          <Eye />
        </div>
      </div>
    </section>
  );
}
