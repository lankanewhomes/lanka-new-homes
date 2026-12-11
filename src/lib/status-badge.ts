// Colour class for a status badge, from the brand sheet's "Badges" section (owner, 2026-12-06).
// Each status gets its own class so the colour never depends on pill order. Styles: "Brand-sheet badges" in globals.css.
export function statusBadgeClass(label: string | null | undefined): string {
  const s = (label ?? "").trim().toLowerCase();
  if (!s) return "";
  if (s === "sold out" || s === "sold") return "badge-st-sold";
  if (s === "nearly sold out" || s === "limited units" || s === "last few units" || s === "reserved") return "badge-st-nearly";
  if (s === "now selling") return "badge-st-selling";
  if (s === "available") return "badge-st-available"; // land listings (brand sheet "Land listings", 2026-12-08)
  if (s === "coming soon" || s === "launching soon" || s === "preconstruction" || s === "pre-construction") return "badge-st-pre";
  if (s === "under construction" || s === "nearly complete") return "badge-st-building";
  if (s === "completed" || s === "complete" || s === "ready") return "badge-st-done";
  if (s.startsWith("move in") || s.startsWith("move-in") || s === "quick move-in") return "badge-st-move-in";
  return "";
}

// A listing counts as sold out when its status says so or its Availability Badge is "Sold Out" (the way Aquaria is marked; the status list
// has no "Sold Out" option). Used by the listing cards and the map popup so they show the red Sold Out pill too (owner, 2026-12-11).
export function isSoldOutProject(project: { status?: string | null; availabilityBadge?: string | null }): boolean {
  return project.status === "Sold Out" || project.availabilityBadge === "Sold Out";
}
