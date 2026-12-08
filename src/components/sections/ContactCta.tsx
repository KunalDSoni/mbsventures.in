"use client";

import dynamic from "next/dynamic";
import { SplitReveal, Rise } from "@/components/ui/Motion";
import { PillButton } from "@/components/ui/Button";

const PrismField = dynamic(() => import("@/components/three/PrismField"), { ssr: false });

export function ContactCta({
  title = "Start a conversation with the group.",
  body = "For partnerships, or enquiries about any company in the group.",
}: {
  title?: string;
  body?: string;
}) {
  return (
    <section data-theme="dark" className="relative overflow-hidden bg-ultra-800 text-white" aria-labelledby="cta-title">
      <div className="relative h-[92svh] min-h-[620px]">
        <PrismField palette="dark" layout="crown" />
        <div className="absolute inset-0 bg-[radial-gradient(60%_55%_at_50%_50%,rgba(12,16,51,0.55)_0%,rgba(12,16,51,0)_100%)]" />
        <div className="shell pointer-events-none relative grid h-full place-items-center text-center">
          <div className="pointer-events-auto">
            <p className="t-label text-white/70">Contact</p>
            <SplitReveal id="cta-title" className="t-h1 mx-auto mt-6 max-w-[16ch] text-balance">
              {title}
            </SplitReveal>
            <Rise>
              <p data-stagger className="t-lead mx-auto mt-7 max-w-[30rem] text-white/75">
                {body}
              </p>
              <div data-stagger className="mt-9">
                <PillButton href="/contact" variant="light">
                  Contact us
                </PillButton>
              </div>
            </Rise>
          </div>
        </div>
      </div>
    </section>
  );
}
