import type { Metadata } from "next";
import { ContactForm } from "@/components/sections/contact/ContactForm";
import { site } from "@/lib/site";
import { locations } from "@/lib/data";
import { Words } from "@/components/sq/ui";
import { GeoIntro } from "@/components/lb/GeoIntro";
import { founders } from "@/lib/founders";

const base = process.env.NEXT_PUBLIC_BASE_PATH || "";

export const metadata: Metadata = {
  title: "Contact",
  description: "Get in touch with MBS Ventures for partnerships or enquiries about any company in the group.",
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  const { email, phone, address } = site.contact;
  const places = locations.filter((l) => !("hideLabel" in l && l.hideLabel)).map((l) => l.name);
  return (
    <>
      <GeoIntro
        art={
          <ul className="ct-founders" aria-label="Founders">
            {founders.map((f) => (
              <li key={f.slug}>
                {/* eslint-disable-next-line @next/next/no-img-element -- static export */}
                <img src={`${base}${f.photo}`} alt={f.name} loading="eager" />
                <p className="ct-founders__name">{f.name}</p>
                <p className="sq-mono ct-founders__role">{f.slug === "hemendrasinh-solanki" ? "Founder, Modern Group" : "Strategy & alliances"}</p>
              </li>
            ))}
          </ul>
        }
        title={
          <>
            <Words text="Get in" />
            <br />
            <Words text="touch" start={2} />
          </>
        }
        intro={<p>For partnerships, or enquiries about any company in the group, send us a message.</p>}
      />
      <div style={{ height: "clamp(48px, 6vw, 96px)" }} />
      <section className="sq-wrap" style={{ paddingBottom: "clamp(64px, 8vw, 128px)" }} aria-label="Contact details and form">
        <div className="sq-contact">
          <dl className="sq-contact__dl" data-sq-reveal>
            {email && (
              <div>
                <dt className="sq-mono">Email</dt>
                <dd>
                  <a href={`mailto:${email}`}>{email}</a>
                </dd>
              </div>
            )}
            {phone && (
              <div>
                <dt className="sq-mono">Phone</dt>
                <dd>
                  <a href={`tel:${phone.replace(/\s/g, "")}`}>{phone}</a>
                </dd>
              </div>
            )}
            {address && (
              <div>
                <dt className="sq-mono">Address</dt>
                <dd style={{ whiteSpace: "pre-line" }}>{address}</dd>
              </div>
            )}
            <div>
              <dt className="sq-mono">Where the group operates</dt>
              <dd>{places.join(" · ")}</dd>
            </div>
          </dl>
          <div className="sq-contact__panel" data-sq-reveal style={{ ["--d" as string]: 1 }}>
            <ContactForm />
          </div>
        </div>
      </section>
    </>
  );
}
