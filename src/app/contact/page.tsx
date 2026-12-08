import type { Metadata } from "next";
import { ContactForm } from "@/components/sections/contact/ContactForm";
import { SplitReveal, Rise } from "@/components/ui/Motion";
import { site } from "@/lib/site";
import { locations } from "@/lib/data";

export const metadata: Metadata = {
  title: "Contact",
  description: "Get in touch with MBS Ventures for partnerships or enquiries about any company in the group.",
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  const { email, phone, address } = site.contact;
  const places = locations.filter((l) => !("hideLabel" in l && l.hideLabel)).map((l) => l.name);
  return (
    <section data-theme="light" className="relative bg-bone text-ink" aria-labelledby="page-title">
      <div className="shell grid-12 gap-y-16 pb-28 pt-40 md:pb-40 md:pt-48">
        <div className="col-span-12 lg:col-span-5">
          <Rise trigger="load">
            <p className="t-label text-ink/60">Contact</p>
          </Rise>
          <SplitReveal as="h1" id="page-title" trigger="load" className="t-display mt-6">
            Let&apos;s talk.
          </SplitReveal>
          <Rise trigger="load" delay={0.4}>
            <p data-stagger className="t-lead mt-8 max-w-[26rem] text-ink/65">
              For partnerships, or enquiries about any company in the group, send us a message.
            </p>
            <dl data-stagger className="mt-12 grid gap-6 border-t border-ink/12 pt-6 text-[0.95rem]">
              {email && (
                <div>
                  <dt className="t-label text-ink/60">Email</dt>
                  <dd className="mt-1.5">
                    <a className="link-sweep" href={`mailto:${email}`}>
                      {email}
                    </a>
                  </dd>
                </div>
              )}
              {phone && (
                <div>
                  <dt className="t-label text-ink/60">Phone</dt>
                  <dd className="mt-1.5">
                    <a className="link-sweep" href={`tel:${phone.replace(/\s/g, "")}`}>
                      {phone}
                    </a>
                  </dd>
                </div>
              )}
              {address && (
                <div>
                  <dt className="t-label text-ink/60">Address</dt>
                  <dd className="mt-1.5 whitespace-pre-line">{address}</dd>
                </div>
              )}
              <div>
                <dt className="t-label text-ink/60">Where the group operates</dt>
                <dd className="mt-1.5 max-w-[24rem] leading-relaxed text-ink/70">{places.join(" · ")}</dd>
              </div>
            </dl>
          </Rise>
        </div>
        <Rise trigger="load" delay={0.25} className="col-span-12 lg:col-span-6 lg:col-start-7 lg:pt-6">
          <div className="rounded-[24px] bg-white p-6 shadow-[0_30px_80px_-50px_rgba(7,10,36,0.45)] sm:p-10">
            <ContactForm />
          </div>
        </Rise>
      </div>
    </section>
  );
}
