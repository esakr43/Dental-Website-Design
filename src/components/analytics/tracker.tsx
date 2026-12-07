"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

/**
 * Anonymous visit counting for the dashboard's Statistics page. The browser keeps a random
 * visitor id (localStorage) and a random visit id (sessionStorage); no cookies, no personal data,
 * no outside services. Counts page views and clicks on WhatsApp and call links.
 */
const ENDPOINT = "/api/analytics/collect";

function randomId() {
  return typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`;
}

function stored(storage: () => Storage, key: string): string {
  try {
    const existing = storage().getItem(key);
    if (existing) return existing;
    const id = randomId();
    storage().setItem(key, id);
    return id;
  } catch {
    return randomId();
  }
}

function classifySource(): string {
  const utm = new URLSearchParams(location.search).get("utm_source")?.toLowerCase() ?? "";
  let host = "";
  try {
    host = document.referrer ? new URL(document.referrer).hostname.toLowerCase() : "";
  } catch {
    host = "";
  }
  const from = `${utm} ${host}`;
  if (!utm && (!host || host === location.hostname)) return "direct";
  if (/google\./.test(from) || /\bgoogle\b/.test(from)) return "google";
  if (/facebook|fb\.|\bfb\b/.test(from)) return "facebook";
  if (/instagram|\big\b/.test(from)) return "instagram";
  if (/tiktok/.test(from)) return "tiktok";
  if (/youtube|youtu\.be/.test(from)) return "youtube";
  return "other";
}

function device(): string {
  const ua = navigator.userAgent;
  if (/iPad|Tablet/i.test(ua) || (/Android/i.test(ua) && !/Mobile/i.test(ua))) return "tablet";
  if (/Mobi|iPhone|Android/i.test(ua)) return "mobile";
  return "desktop";
}

function send(type: "pageview" | "whatsapp" | "call") {
  const visitor = stored(() => localStorage, "gd-visitor");
  const session = stored(() => sessionStorage, "gd-visit");
  let source = "direct";
  try {
    // The visit keeps the source it started with.
    source = sessionStorage.getItem("gd-source") ?? classifySource();
    sessionStorage.setItem("gd-source", source);
  } catch {
    source = classifySource();
  }
  const body = JSON.stringify({
    type,
    visitor,
    session,
    source,
    device: device(),
    locale: document.documentElement.lang === "en" ? "en" : "ar",
  });
  const blob = new Blob([body], { type: "application/json" });
  if (!navigator.sendBeacon?.(ENDPOINT, blob)) {
    fetch(ENDPOINT, { method: "POST", body, headers: { "content-type": "application/json" }, keepalive: true }).catch(
      () => {},
    );
  }
}

export function AnalyticsTracker() {
  const pathname = usePathname();

  useEffect(() => {
    send("pageview");
  }, [pathname]);

  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      const link = (event.target as Element | null)?.closest?.("a[href]");
      const href = link?.getAttribute("href") ?? "";
      if (href.startsWith("https://wa.me/")) send("whatsapp");
      else if (href.startsWith("tel:")) send("call");
    };
    document.addEventListener("click", onClick, { capture: true });
    return () => document.removeEventListener("click", onClick, { capture: true });
  }, []);

  return null;
}
