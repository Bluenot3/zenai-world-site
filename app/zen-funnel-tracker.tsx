"use client";

import { useEffect } from "react";

import { usePathname } from "next/navigation";
import { browserPrivacySignalIsActive, getZenBrowserSessionId } from "../lib/browser-session";

function campaignContext() {
  const parameters = new URLSearchParams(window.location.search);
  return {
    utm_source: parameters.get("utm_source"),
    utm_medium: parameters.get("utm_medium"),
    utm_campaign: parameters.get("utm_campaign"),
    utm_content: parameters.get("utm_content"),
  };
}

function recordEvent(payload: Record<string, string | null>) {
  const session = getZenBrowserSessionId();
  if (!session) return;
  const body = JSON.stringify({
    ...payload,
    session_id: session,
    source_page: window.location.pathname,
    referrer_host: document.referrer
      ? (() => {
          try { return new URL(document.referrer).hostname; } catch { return null; }
        })()
      : null,
    ...campaignContext(),
  });
  if (navigator.sendBeacon && navigator.sendBeacon(
      "/api/zen-funnel",
      new Blob([body], { type: "application/json" }),
    )) return;
  void fetch("/api/zen-funnel", {
    method: "POST",
    body,
    headers: { "Content-Type": "application/json" },
    keepalive: true,
  }).catch(() => {});
}

function decorateArsenalDestination(anchor: HTMLAnchorElement, session: string) {
  try {
    const url = new URL(anchor.href, window.location.origin);
    if (url.hostname !== "arsenal.world") return;
    const next = url.searchParams.get("next");
    if (next) {
      const nextUrl = new URL(next, "https://arsenal.world");
      nextUrl.searchParams.set("zen_session", session);
      url.searchParams.set("next", `${nextUrl.pathname}${nextUrl.search}${nextUrl.hash}`);
    } else {
      url.searchParams.set("zen_session", session);
    }
    anchor.href = url.toString();
  } catch {
    // Invalid destinations are left untouched; the controlled registry never emits them.
  }
}

export function ZenFunnelTracker() {
  const pathname = usePathname();
  useEffect(() => {
    const currentSession = getZenBrowserSessionId();
    if (!currentSession) return;
    document.querySelectorAll<HTMLAnchorElement>("a[data-zen-destination-key]")
      .forEach(anchor => decorateArsenalDestination(anchor, currentSession));
    recordEvent({ event_type: "page_view" });
  }, [pathname]);

  useEffect(() => {
    const click = (event: MouseEvent) => {
      if (!(event.target instanceof Element) || browserPrivacySignalIsActive()) return;
      const anchor = event.target.closest<HTMLAnchorElement>("a[data-zen-destination-key]");
      if (!anchor) return;
      const session = getZenBrowserSessionId();
      if (!session) return;
      decorateArsenalDestination(anchor, session);
      let destinationPath: string | null = null;
      try { destinationPath = new URL(anchor.href, window.location.origin).pathname; } catch { /* optional */ }
      recordEvent({
        event_type: anchor.hostname === "arsenal.world" ? "destination_handoff" : "cta_click",
        destination_key: anchor.dataset.zenDestinationKey ?? null,
        destination_path: destinationPath,
        cta_id: anchor.dataset.zenCta ?? null,
        campaign_slug: anchor.dataset.zenCampaign ?? null,
      });
    };
    document.addEventListener("click", click, { capture: true });
    return () => document.removeEventListener("click", click, true);
  }, []);
  return null;
}
