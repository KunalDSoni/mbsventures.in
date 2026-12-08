import { ArrowUpRight } from "lucide-react";
import { chronicle, sectorById } from "@/lib/data";
import { SplitReveal, Rise } from "@/components/ui/Motion";
import { TLink } from "@/components/ui/TLink";
import { PillButton } from "@/components/ui/Button";

/** Editorial index of incorporations — the group's history, year by year. */
export function ChronicleTeaser() {
  const featured = chronicle.reduce((a, b) => (b.companies.length > a.companies.length ? b : a));
  const rest = chronicle.filter((c) => c.year !== featured.year);

  return (
    <section data-theme="light" className="relative bg-bone py-28 text-ink md:py-40" aria-labelledby="chronicle-title">
      <div className="shell">
        <div className="grid-12 items-end gap-y-8">
          <div className="col-span-12 md:col-span-8">
            <p className="t-label text-ink/60">Insights · Chronicle</p>
            <SplitReveal id="chronicle-title" className="t-h1 mt-5 text-balance">
              Two decades, read year by year.
            </SplitReveal>
          </div>
          <Rise className="col-span-12 flex md:col-span-4 md:justify-end">
            <PillButton href="/insights" variant="ghost-dark">
              Read the chronicle
            </PillButton>
          </Rise>
        </div>

        <div className="grid-12 mt-16 gap-y-[var(--gutter)] md:mt-24">
          {/* Featured */}
          <Rise className="col-span-12 lg:col-span-6">
            <TLink
              href={`/insights#y${featured.year}`}
              className="group relative flex h-full min-h-[460px] flex-col justify-between overflow-hidden rounded-[22px] bg-ultra p-8 text-white md:p-10"
              data-cursor-label="Read"
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-[0.2em] -right-[0.05em] text-[clamp(9rem,19vw,19rem)] font-medium leading-none tracking-[-0.07em] text-white/10 transition-transform duration-[1200ms] ease-[var(--ease-out-expo)] group-hover:-translate-y-4"
              >
                {featured.year}
              </span>
              <span className="t-label relative text-white/70">Feature · {featured.year}</span>
              <span className="relative">
                <span className="t-h2 block max-w-[14ch]">
                  {featured.companies.length} incorporations in a single year
                </span>
                <span className="mt-6 flex flex-wrap gap-2">
                  {featured.companies.map((c) => (
                    <span key={c.slug} className="rounded-full border border-white/30 px-3 py-1 text-[0.82rem]">
                      {c.short}
                    </span>
                  ))}
                </span>
              </span>
            </TLink>
          </Rise>

          {/* Index */}
          <Rise className="col-span-12 lg:col-span-6">
            <ul className="border-b border-ink/12">
              {rest.map((entry) => (
                <li key={entry.year} data-stagger className="border-t border-ink/12">
                  <TLink
                    href={`/insights#y${entry.year}`}
                    className="group relative grid grid-cols-[5.5rem_1fr_auto] items-center gap-4 overflow-hidden py-5 md:grid-cols-[7rem_1fr_auto]"
                  >
                    <span className="absolute inset-0 origin-bottom scale-y-0 bg-mist transition-transform duration-700 ease-[var(--ease-out-expo)] group-hover:scale-y-100" />
                    <span className="relative text-[clamp(1.6rem,2.4vw,2.2rem)] font-medium tracking-[-0.04em] tabular-nums transition-transform duration-700 ease-[var(--ease-out-expo)] group-hover:translate-x-3">
                      {entry.year}
                    </span>
                    <span className="relative">
                      {entry.companies.map((c) => (
                        <span key={c.slug} className="block text-[1rem] leading-snug tracking-[-0.01em]">
                          {c.short}
                          <span className="text-ink/60"> — {c.business}</span>
                        </span>
                      ))}
                      <span className="t-label mt-1.5 block text-ink/60">
                        {Array.from(new Set(entry.companies.map((c) => sectorById[c.sector].name))).join(" · ")}
                      </span>
                    </span>
                    <ArrowUpRight
                      className="relative mr-2 h-5 w-5 text-ink/60 transition-all duration-500 group-hover:rotate-45 group-hover:text-ultra"
                      strokeWidth={1.5}
                    />
                  </TLink>
                </li>
              ))}
            </ul>
          </Rise>
        </div>
      </div>
    </section>
  );
}
