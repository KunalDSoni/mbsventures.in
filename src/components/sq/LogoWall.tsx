import { companies, sectorById, siteHost, type Company } from "@/lib/data";
import { cssVars } from "./ui";

/** One company per brand: companies sharing a website (e.g. MBS) appear once. */
const brands = companies.filter(
  (c, i) => !c.website || companies.findIndex((o) => o.website === c.website) === i
);
const rowA = brands.filter((_, i) => i % 2 === 0);
const rowB = brands.filter((_, i) => i % 2 === 1);

function Plate({ c, hidden }: { c: Company; hidden?: boolean }) {
  const hue = sectorById[c.sector].hue;
  const inner = (
    <>
      <span className="sq-plate__mark">
        {c.logo ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={c.logo} alt={hidden ? "" : `${c.short} logo`} loading="lazy" decoding="async" />
        ) : (
          <span className="sq-plate__word">{c.short}</span>
        )}
      </span>
      <span className="sq-plate__foot sq-mono">
        <span className="sq-plate__name">{c.short}</span>
        <span className="sq-plate__host">{c.website ? `Visit ${siteHost(c.website)} ↗` : c.regions}</span>
      </span>
    </>
  );
  const props = { className: "sq-plate", style: cssVars({ "--hue": hue }) };
  return (
    <li aria-hidden={hidden || undefined}>
      {c.website ? (
        <a {...props} href={c.website} target="_blank" rel="noopener noreferrer" tabIndex={hidden ? -1 : undefined}>
          {inner}
        </a>
      ) : (
        <div {...props}>{inner}</div>
      )}
    </li>
  );
}

function Row({ list, reverse }: { list: Company[]; reverse?: boolean }) {
  return (
    <div className="sq-logos__row" data-reverse={reverse || undefined}>
      <ul className="sq-logos__track" style={cssVars({ "--n": list.length })}>
        {list.map((c) => (
          <Plate key={c.slug} c={c} />
        ))}
        {list.map((c) => (
          <Plate key={`${c.slug}-dup`} c={c} hidden />
        ))}
      </ul>
    </div>
  );
}

/** Two counter-scrolling rows of company logos, each linking to the company's site. */
export function LogoWall() {
  return (
    <div className="sq-logos">
      <Row list={rowA} />
      <Row list={rowB} reverse />
    </div>
  );
}
