"use client";

import { useSyncExternalStore } from "react";

const noSubscription = () => () => {};

/** Copyright year: the built year in the HTML, moved forward in the browser once a new year starts. */
export function CopyrightYear({ built }: { built: number }) {
  return useSyncExternalStore(
    noSubscription,
    () => Math.max(built, new Date().getFullYear()),
    () => built,
  );
}
