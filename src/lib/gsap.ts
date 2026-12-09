"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { CustomEase } from "gsap/CustomEase";
import { useGSAP } from "@gsap/react";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger, SplitText, CustomEase, useGSAP);
  gsap.defaults({ ease: "expo.out", duration: 1.1 });
}

export const prefersReducedMotion = () =>
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Reference "reasons" bell: 0 → 1 at the midpoint → 0. */
let bell: gsap.EaseFunction | null = null;
export const bellEase = () =>
  (bell ??= CustomEase.create("cs-bell", "M0,0 C0.202,0 0.253,1 0.5,1 0.672,1 0.819,0 1,0"));

/** Reference breakpoints (px). */
export const bp = { xsmall: 743, small: 1023, medium: 1290 } as const;

export { gsap, ScrollTrigger, SplitText, CustomEase, useGSAP };
