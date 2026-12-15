"use client";

import { Compass, ListOrdered, MapPin, Star, type LucideIcon } from "lucide-react";
import { QuickjumpBar, type QuickjumpItem } from "./quickjump-bar";

// The New homes and Land icons are the site menu's own (MobileBuildingIcon / MobileLandIcon in components.tsx, same paths: the phone menu's "New homes" building and "Land"), so the tabs match
// the nav (owner 2026-12-14). Drawn with the quickjump bar's colour and stroke instead of the menu's fixed ink.
const NavHomeIcon = (({ className, strokeWidth }: { className?: string; strokeWidth?: number | string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={strokeWidth} stroke="currentColor" className={className} aria-hidden="true">
    <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 21h16.5M4.5 3h15M5.25 3v18m13.5-18v18M9 6.75h1.5m-1.5 3h1.5m-1.5 3h1.5m3-6H15m-1.5 3H15m-1.5 3H15M9 21v-3.375c0-.621.504-1.125 1.125-1.125h3.75c.621 0 1.125.504 1.125 1.125V21" />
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
export function PostalQuickjump({ page, hasHomes = false, hasLand = false, homeTotal, landTotal }: { page: "hub" | "district" | "town"; hasHomes?: boolean; hasLand?: boolean; /** Listing totals, shown in the tab like the neighbourhood page's "New homes (5)" (owner 2026-12-15). */ homeTotal?: number; landTotal?: number }) {
  const items: QuickjumpItem[] = [];
  if (page !== "hub" && hasHomes) items.push({ href: "#new-homes", label: homeTotal ? `New homes (${homeTotal})` : "New homes", icon: NavHomeIcon });
  if (page !== "hub" && hasLand) items.push({ href: "#land-for-sale", label: landTotal ? `Land (${landTotal})` : "Land", icon: NavLandIcon });
  if (page === "hub") {
    items.push({ href: "#districts", label: "Districts", icon: MapPin });
    items.push({ href: "#popular", label: "Most searched", icon: Star });
    items.push({ href: "#colombo-zones", label: "Colombo 1 to 15", icon: ListOrdered });
  }
  if (page === "district") {
    items.push({ href: "#towns", label: "Towns", icon: MapPin });
  }
  if (page === "town") {
    items.push({ href: "#nearby", label: "Nearby codes", icon: Compass });
  }
  return <QuickjumpBar items={items} gateSelector=".fdv-hero" />;
}
