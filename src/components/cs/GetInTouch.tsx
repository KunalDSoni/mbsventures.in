"use client";

import dynamic from "next/dynamic";
import { CsButton } from "./CsButton";

const PrismField = dynamic(() => import("@/components/three/PrismField"), { ssr: false });

/** Reference ("get-in-touch"): white ground, radial glass blades, a 488px frosted card. */
export function GetInTouch() {
  return (
    <section className="cs-git" data-theme="dark" aria-labelledby="git-title">
      <PrismField palette="frost" layout="crown" />
      <div className="cs-git__card">
        <div className="cs-git__title-box">
          <h2 id="git-title" className="cs-git__title">
            Get in touch with the group
          </h2>
        </div>
        <CsButton href="/contact" className="cs-git__btn">
          Contact us
        </CsButton>
      </div>
    </section>
  );
}
