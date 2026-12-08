"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

// Anonymous visit counter shared by all Nikita + Rugved apps.
// Sends only the app id, the page path and the referring site. No cookies, no personal data.
// Dashboard: https://nikita-rugved.vercel.app/stats.html
const ENDPOINT = "https://nikita-rugved.vercel.app/api/hit";

export function VisitCounter() {
  const pathname = usePathname();

  useEffect(() => {
    if (!pathname || navigator.doNotTrack === "1" || /^(localhost|127\.)/.test(location.hostname)) return;
    const ref = document.referrer && !document.referrer.includes(location.host) ? document.referrer : "";
    const body = JSON.stringify({ s: "foodly", p: pathname, r: ref });
    try {
      if (navigator.sendBeacon?.(ENDPOINT, new Blob([body], { type: "text/plain" }))) return;
    } catch {}
    fetch(ENDPOINT, { method: "POST", body, keepalive: true, mode: "no-cors" }).catch(() => {});
  }, [pathname]);

  return null;
}
