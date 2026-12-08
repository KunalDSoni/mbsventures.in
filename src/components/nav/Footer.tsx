import { sectors, facts } from "@/lib/data";
import { site, nav } from "@/lib/site";
import { TLink } from "@/components/ui/TLink";
import { PillButton } from "@/components/ui/Button";

export function Footer() {
  const { email, phone, address } = site.contact;
  return (
    <footer data-theme="light" className="bg-bone px-3 pb-3 sm:px-5 sm:pb-5">
      <div className="relative overflow-hidden rounded-[28px] bg-mist text-ink">
        <div className="shell grid-12 gap-y-12 pb-10 pt-16 md:pt-20">
          <div className="col-span-12 md:col-span-5 lg:col-span-4">
            <p className="t-label text-ink/60">MBS Ventures</p>
            <p className="t-h3 mt-5 max-w-[22rem]">
              {facts.count} companies. Five sectors. Built since {facts.firstYear}.
            </p>
            <div className="mt-8">
              <PillButton href="/contact">Get in touch</PillButton>
            </div>
          </div>

          <FooterCol title="Group" className="col-span-6 md:col-span-2 lg:col-start-6">
            {nav.group.map((g) => (
              <FooterLink key={g.href} href={g.href}>
                {g.label}
              </FooterLink>
            ))}
          </FooterCol>

          <FooterCol title="Sectors" className="col-span-6 md:col-span-3">
            {sectors.map((s) => (
              <FooterLink key={s.id} href={`/portfolio#${s.id}`}>
                {s.name}
              </FooterLink>
            ))}
          </FooterCol>

          <FooterCol title="Contact" className="col-span-12 md:col-span-2">
            <FooterLink href="/contact">Enquiries</FooterLink>
            {email && (
              <li>
                <a href={`mailto:${email}`} className="link-sweep text-[0.95rem]">
                  {email}
                </a>
              </li>
            )}
            {phone && (
              <li>
                <a href={`tel:${phone.replace(/\s/g, "")}`} className="link-sweep text-[0.95rem]">
                  {phone}
                </a>
              </li>
            )}
            {address && <li className="text-[0.95rem] text-ink/70">{address}</li>}
            <li className="pt-2 text-[0.85rem] text-ink/60">India · USA · Australia</li>
          </FooterCol>
        </div>

        {/* Monumental wordmark */}
        <div className="shell relative select-none" aria-hidden="true">
          <div className="border-t border-ink/10 pt-[2vw]">
            <span className="block whitespace-nowrap text-[14.5vw] font-medium leading-[0.8] tracking-[-0.065em] text-ink min-[1680px]:text-[244px]">
              MBS Ventures<span className="text-ultra">.</span>
            </span>
          </div>
        </div>

        <div className="shell flex flex-col gap-3 pb-8 pt-8 text-[0.82rem] text-ink/60 sm:flex-row sm:items-center sm:justify-between">
          <p>© MBS Ventures. All rights reserved.</p>
          <p>Information on this website reflects the group&apos;s incorporation register.</p>
        </div>
      </div>
    </footer>
  );
}

function FooterCol({
  title,
  children,
  className = "",
}: {
  title: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={className}>
      <h2 className="t-label text-ink/60">{title}</h2>
      <ul className="mt-5 grid gap-2.5">{children}</ul>
    </div>
  );
}

function FooterLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <li>
      <TLink href={href} className="link-sweep text-[0.95rem] tracking-[-0.01em]">
        {children}
      </TLink>
    </li>
  );
}
