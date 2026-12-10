"use client";

/** Runs `fn` once the intro has finished (or immediately if it already has). */
export function onReady(fn: () => void) {
  if (typeof document === "undefined") return () => {};
  if (document.documentElement.dataset.ready === "1") {
    fn();
    return () => {};
  }
  window.addEventListener("mbs:ready", fn, { once: true });
  return () => window.removeEventListener("mbs:ready", fn);
}
