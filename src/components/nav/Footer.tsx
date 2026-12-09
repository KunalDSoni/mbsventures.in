import { sectors, facts } from "@/lib/data";
import { site, nav } from "@/lib/site";
import { TLink } from "@/components/ui/TLink";
import { CsButton } from "@/components/cs/CsButton";

/**
 * Reference footer: white ground, a #E5EFFF card (r 22.4, 36px inset) with
 * uppercase column labels, then a #C7DCFE legal strip with bottom radius 23.4.
 */
export function Footer() {
  const { email, phone, address } = site.contact;
  return (
    <footer className="cs-footer" data-theme="light">
      <div className="cs-footer__card">
        <div className="cs-footer__cols">
          <div>
            <p className="cs-footer__h">Get started</p>
            <CsButton href="/contact" variant="ink" size="small">
              Contact
            </CsButton>
          </div>
          <FooterCol title="Group">
            {nav.group.map((g) => (
              <FooterLink key={g.href} href={g.href}>
                {g.label}
              </FooterLink>
            ))}
          </FooterCol>
          <FooterCol title="Portfolio">
            {sectors.map((s) => (
              <FooterLink key={s.id} href={`/portfolio#${s.id}`}>
                {s.name}
              </FooterLink>
            ))}
          </FooterCol>
          <FooterCol title="Companies">
            <FooterLink href="/portfolio">All {facts.count} companies</FooterLink>
            <FooterLink href="/insights">Chronicle</FooterLink>
            <FooterLink href="/group#footprint">Footprint</FooterLink>
          </FooterCol>
          <FooterCol title="Other">
            <FooterLink href="/insights">Insights</FooterLink>
            <FooterLink href="/contact">Enquiries</FooterLink>
          </FooterCol>
          <div>
            <p className="cs-footer__h">Operating in</p>
            <p className="cs-footer__addr">
              India
              <br />
              USA
              <br />
              Australia
            </p>
            {email && (
              <a className="cs-footer__a" href={`mailto:${email}`}>
                {email}
              </a>
            )}
            {phone && (
              <a className="cs-footer__a" href={`tel:${phone.replace(/\s/g, "")}`}>
                {phone}
              </a>
            )}
            {address && <p className="cs-footer__addr">{address}</p>}
          </div>
        </div>
        <div className="cs-footer__base">
          <TLink href="/portfolio" className="cs-footer__a">
            Portfolio
          </TLink>
          <TLink href="/group" className="cs-footer__a">
            About the group
          </TLink>
          <TLink href="/contact" className="cs-footer__a">
            Contact
          </TLink>
        </div>
      </div>
      <div className="cs-footer__legal">
        <p className="cs-footer__copy">Copyright © {new Date().getFullYear()} MBS Ventures. All rights reserved.</p>
        <p className="cs-footer__fine">
          Information on this website reflects the group&apos;s incorporation register: {facts.count} companies incorporated
          between {facts.firstYear} and {facts.latestYear}, operating across India, the USA and Australia.
        </p>
      </div>
    </footer>
  );
}

function FooterCol({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="cs-footer__h">{title}</p>
      <ul className="cs-footer__ul">{children}</ul>
    </div>
  );
}

function FooterLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <li>
      <TLink href={href} className="cs-footer__a">
        {children}
      </TLink>
    </li>
  );
}
