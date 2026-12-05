"use client";

import { useSyncExternalStore } from "react";

const noop = () => () => {};

/** Read a browser-only value without a hydration mismatch (server snapshot is `fallback`). */
export function useClientValue<T>(read: () => T, fallback: T, subscribe: (cb: () => void) => () => void = noop): T {
  return useSyncExternalStore(subscribe, read, () => fallback);
}

export function subscribeThemeClass(cb: () => void) {
  const mo = new MutationObserver(cb);
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
  return () => mo.disconnect();
}
