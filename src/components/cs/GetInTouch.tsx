"use client";

import dynamic from "next/dynamic";
import { useRef } from "react";
import { CsButton } from "./CsButton";

const GlassBlades = dynamic(() => import("./fx/GlassBlades").then((m) => m.GlassBlades), { ssr: false });

/**
 * Reference ("get-in-touch"): white ground, a still, soft-focus ring of glass blades
 * (a static image there, no motion), and a 488px frosted card.
 */
export function GetInTouch() {
  const settled = useRef(1);
  return (
    <section className="cs-git" data-theme="dark" aria-labelledby="git-title">
      <div className="cs-git__art" aria-hidden="true">
        <GlassBlades progress={settled} still />
      </div>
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
