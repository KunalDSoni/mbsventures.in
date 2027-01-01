import { TLink } from "@/components/ui/TLink";
import { sectors, facts } from "@/lib/data";
import { site } from "@/lib/site";
import { CopyrightYear } from "./CopyrightYear";

export function SqFooter() {
  const { email, phone } = site.contact;
  return (
    <footer className="sq-footer">
      <div className="sq-wrap">
        <TLink href="/contact" className="lb-touch">
          Get in touch <span className="lb-circle-arrow" aria-hidden="true" />
        </TLink>
        <div className="sq-footer__cols">
          <div>
            <h2>About</h2>
            <ul>
              <li><TLink href="/group">Our story</TLink></li>
              <li><TLink href="/founders">Founders</TLink></li>
              <li><TLink href="/insights">Chronicle</TLink></li>
              <li><TLink href="/contact">Contact</TLink></li>
            </ul>
          </div>
          <div>
            <h2>Sectors</h2>
            <ul>
              {sectors.map((s) => (
                <li key={s.id}><TLink href="/portfolio">{s.name}</TLink></li>
              ))}
            </ul>
          </div>
          <div>
            <h2>Companies</h2>
            <ul>
              <li><TLink href="/portfolio">All {facts.count} companies</TLink></li>
              <li><TLink href="/insights">Since {facts.firstYear}</TLink></li>
            </ul>
          </div>
          <div>
            <h2>Operating in</h2>
            <ul>
              <li>India</li>
              <li>USA</li>
              <li>Australia</li>
            </ul>
          </div>
          <div>
            <h2>Get in touch</h2>
            <p className="sq-footer__note">
              {email ? <a href={`mailto:${email}`}>{email}</a> : "For partnerships or enquiries about any company in the group."}
              {phone && (
                <>
                  <br />
                  <a href={`tel:${phone.replace(/\s/g, "")}`}>{phone}</a>
                </>
              )}
            </p>
            <p className="sq-footer__note" style={{ marginTop: 14 }}>
              <TLink href="/contact">Send a message →</TLink>
            </p>
          </div>
        </div>
        <p className="sq-footer__word" data-sq-reveal aria-hidden="true">
          MBS Ventures
        </p>
      </div>
      <div className="sq-footer__legal">
        <div className="sq-wrap" style={{ display: "flex", justifyContent: "space-between", gap: 16, flexWrap: "wrap" }}>
          <span>© <CopyrightYear built={Math.max(2027, new Date().getFullYear())} /> {site.name}</span>
          <span>{facts.count} companies · {sectors.length} sectors · Since {facts.firstYear}</span>
        </div>
      </div>
    </footer>
  );
}
