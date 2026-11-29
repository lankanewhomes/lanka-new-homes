"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { trackEvent } from "@/lib/ga4";
import { isInternalBrowser } from "@/lib/internal-traffic";

// Measures a Featured placement: one featured_impression when at least half of it has been on screen, one featured_click per click on a link
// inside it. Both go to GA4 (placement, project_slug, developer) and, outside the demo, to our own table for the monthly developer report.
// The click is remembered for this visit so a lead that follows can be credited to the placement (see recordFeaturedLead in lib/featured/client-tracking.ts).
export type TrackProps = { placement: string; projectSlug?: string; developer?: string; demo?: boolean };

export const FEATURED_REF_KEY = "lnh-featured-ref";

function beacon(event: "impression" | "click" | "lead", props: TrackProps) {
  if (props.demo) return; // the demo never writes anywhere
  if (isInternalBrowser()) return; // the owner's own devices and bots are never counted (the server checks again)
  try {
    const body = JSON.stringify({ event, placement: props.placement, projectSlug: props.projectSlug, developer: props.developer, path: window.location.pathname });
    if (navigator.sendBeacon) navigator.sendBeacon("/api/featured/track", new Blob([body], { type: "application/json" }));
    else void fetch("/api/featured/track", { method: "POST", body, keepalive: true, headers: { "Content-Type": "application/json" } });
  } catch {
    // tracking must never break the page
  }
}

/** GA4 + report beacon for one Featured event (used by the tracker below and by the hero slider, which is not a FeaturedTrack). */
export function trackFeatured(kind: "impression" | "click", props: TrackProps) {
  trackEvent(`featured_${kind}`, { placement: props.placement, project_slug: props.projectSlug ?? "", developer: props.developer ?? "" });
  beacon(kind, props);
  if (kind === "click") {
    // Kept in this tab and, for a day, in the browser: a buyer who opens the listing in a new tab or enquires later the same day still counts.
    const ref = JSON.stringify({ placement: props.placement, projectSlug: props.projectSlug, developer: props.developer, at: Date.now() });
    try { sessionStorage.setItem(FEATURED_REF_KEY, ref); } catch { /* storage unavailable */ }
    try { localStorage.setItem(FEATURED_REF_KEY, ref); } catch { /* storage unavailable */ }
  }
}

const FEATURED_REF_MAX_AGE_MS = 24 * 60 * 60 * 1000;
type FeaturedRef = TrackProps & { at?: number };

/** The Featured click this enquiry may be credited to: the last one in this tab, else the last one in this browser within a day. */
export function readFeaturedRef(now = Date.now()): FeaturedRef | null {
  const read = (storage: Storage | undefined): FeaturedRef | null => {
    try {
      const raw = storage?.getItem(FEATURED_REF_KEY);
      return raw ? (JSON.parse(raw) as FeaturedRef) : null;
    } catch {
      return null;
    }
  };
  const tab = typeof sessionStorage === "undefined" ? null : read(sessionStorage);
  if (tab?.placement) return tab;
  const browser = typeof localStorage === "undefined" ? null : read(localStorage);
  return browser?.placement && typeof browser.at === "number" && now - browser.at <= FEATURED_REF_MAX_AGE_MS ? browser : null;
}

/** Should an enquiry on `lead` be credited to the Featured click `ref`? Only when it is for the clicked project or the same developer. */
export function creditsFeaturedLead(ref: Pick<TrackProps, "projectSlug" | "developer"> | null, lead?: { projectSlug?: string; developerSlug?: string }): boolean {
  if (!ref) return false;
  if (!lead) return true; // caller did not say which listing: keep the old behaviour
  if (lead.projectSlug && ref.projectSlug && lead.projectSlug === ref.projectSlug) return true;
  return Boolean(lead.developerSlug && ref.developer && lead.developerSlug === ref.developer);
}

/**
 * Credits an enquiry (form, brochure or WhatsApp) to the Featured placement the visitor clicked. Pass the listing the enquiry is for:
 * an enquiry on another developer's listing is not credited (before 2026-11-29 any later enquiry was, and WhatsApp enquiries never were).
 */
export function recordFeaturedLead(lead?: { projectSlug?: string; developerSlug?: string }, demo = false) {
  try {
    const ref = readFeaturedRef();
    if (!ref || !creditsFeaturedLead(ref, lead)) return;
    const credited: TrackProps = { placement: ref.placement, projectSlug: lead?.projectSlug ?? ref.projectSlug, developer: lead?.developerSlug ?? ref.developer };
    trackEvent("featured_lead", { placement: credited.placement, project_slug: credited.projectSlug ?? "", developer: credited.developer ?? "" });
    beacon("lead", { ...credited, demo });
  } catch {
    // ignore
  }
}

export function FeaturedTrack({ placement, projectSlug, developer, demo, className, children, as: Tag = "div" }: TrackProps & { className?: string; children: ReactNode; as?: "div" | "li" | "section" | "aside" | "article" }) {
  const ref = useRef<HTMLElement | null>(null);
  const sent = useRef(false);

  useEffect(() => {
    const node = ref.current;
    if (!node || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (sent.current || !entries.some((entry) => entry.isIntersecting)) return;
        sent.current = true;
        trackFeatured("impression", { placement, projectSlug, developer, demo });
        observer.disconnect();
      },
      { threshold: 0.5 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [placement, projectSlug, developer, demo]);

  const onClickCapture = (event: React.MouseEvent) => {
    const target = event.target as HTMLElement;
    const link = target.closest("a[href]") as HTMLAnchorElement | null;
    if (!link) return;
    trackFeatured("click", { placement, projectSlug, developer, demo });
  };

  const Element = Tag as "div";
  return (
    <Element ref={ref as React.RefObject<HTMLDivElement>} className={className} onClickCapture={onClickCapture} data-featured-placement={placement}>
      {children}
    </Element>
  );
}
