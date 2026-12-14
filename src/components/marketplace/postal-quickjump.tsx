"use client";

import { Compass, Info, ListOrdered, MapPin, Star, type LucideIcon } from "lucide-react";
import { QuickjumpBar, type QuickjumpItem } from "./quickjump-bar";

// The New homes and Land icons are the site menu's own (MobileHomeIcon / MobileLandIcon in components.tsx, same paths), so the tabs match
// the nav (owner 2026-12-14). Drawn with the quickjump bar's colour and stroke instead of the menu's fixed ink.
const NavHomeIcon = (({ className, strokeWidth }: { className?: string; strokeWidth?: number | string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={strokeWidth} stroke="currentColor" className={className} aria-hidden="true">
    <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 21v-4.875c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21m0 0h4.5V3.545M12.75 21h7.5V10.75M2.25 21h1.5m18 0h-18M2.25 9l4.5-1.636M18.75 3l-1.5.545m0 6.205 3 1m1.5.5-1.5-.5M6.75 7.364V3h-3v18m3-13.636 10.5-3.819" />
  </svg>
)) as unknown as LucideIcon;
const NavLandIcon = (({ className, strokeWidth }: { className?: string; strokeWidth?: number | string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={strokeWidth} stroke="currentColor" className={className} aria-hidden="true">
    <path strokeLinecap="butt" strokeLinejoin="miter" d="M9 4.5v15m6-15v15M3 4.5h18v15H3z" />
  </svg>
)) as unknown as LucideIcon;

/**
 * The postal code pages' floating menu (owner, 2026-12-14: "add a floating menu"), the same QuickjumpBar the listing pages,
 * /web-design and /for-developers use. Which tabs show depends on the page and on whether it has homes or land listed, so a tab
 * never points at a section that is not there.
 */
export function PostalQuickjump({ page, hasHomes = false, hasLand = false }: { page: "hub" | "district" | "town"; hasHomes?: boolean; hasLand?: boolean }) {
  const items: QuickjumpItem[] = [];
  if (page !== "hub" && hasHomes) items.push({ href: "#new-homes", label: "New homes", icon: NavHomeIcon });
  if (page !== "hub" && hasLand) items.push({ href: "#land-for-sale", label: "Land", icon: NavLandIcon });
  if (page === "hub") {
    items.push({ href: "#districts", label: "Districts", icon: MapPin });
    items.push({ href: "#popular", label: "Most searched", icon: Star });
    items.push({ href: "#colombo-zones", label: "Colombo 1 to 15", icon: ListOrdered });
  }
  if (page === "district") {
    items.push({ href: "#towns", label: "Towns", icon: MapPin });
  }
  if (page === "town") {
    items.push({ href: "#at-a-glance", label: "At a glance", icon: Info });
    items.push({ href: "#nearby", label: "Nearby codes", icon: Compass });
  }
  return <QuickjumpBar items={items} gateSelector=".fdv-hero" />;
}
