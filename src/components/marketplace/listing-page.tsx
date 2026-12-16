"use client";

import { bedroomsMatch, cityMatches, parseNaturalSearch, typeMatches } from "@/lib/natural-search";
import { shownMarketingBadges } from "@/lib/marketing-badges";
import { hidesContactPricing, isSoldOutProject, statusBadgeClass } from "@/lib/status-badge";
import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { Bell, BedDouble, Check, Layers, ChevronDown, ChevronLeft, ChevronRight, Heart, List, Map as MapIcon, Ruler, Scale, Search, MapPin, SlidersHorizontal, X, ArrowUpDown } from "lucide-react";
import { formatLkr, withSqFt } from "@/lib/format";
import { hasPremiumStyleBadge, planRotationWeight } from "@/lib/packages";
import { useListingT } from "@/lib/i18n/use-listing-t";
import { useSavedListing } from "@/lib/use-saved-listing";
import { trackEvent } from "@/lib/ga4";
import { createSupabaseBrowserClient } from "@/lib/supabase-browser";
import { useAuthModal } from "@/components/auth/auth-modal-provider";
import { useCompareListings, MAX_COMPARE } from "@/lib/use-compare-listings";
import { MapSidebar } from "@/components/marketplace/map-sidebar";
import { searchablePages } from "@/lib/listing-categories";
import type { Project } from "@/types";
import type { MapAreaSelection } from "@/components/marketplace/map-pane";
import type { MapView } from "@/components/marketplace/explorer-map";
import { ProjectPopup } from "@/components/map/ProjectPopup";
import { tileCityMatches } from "@/lib/city-match";
import { FeaturedTrack } from "@/components/featured/featured-track";
import { INLINE_EVERY } from "@/lib/featured/config";
import { FEATURED_DEMO } from "@/lib/featured/demo";
import type { FeaturedTier } from "@/lib/featured/config";

// The listing map: city bubbles that zoom in when clicked, price pins, 3D / normal switch (shared with /lanka360).
const LazyExplorerMap = dynamic(() => import("@/components/marketplace/explorer-map").then((mod) => mod.ExplorerMap), {
  ssr: false,
  loading: () => <div className="listing-map-loading" aria-hidden="true">Loading map…</div>,
});

const SORT_OPTIONS = [
  { value: "featured", label: "Recommended" },
  { value: "priceAsc", label: "Price: Low to High" },
  { value: "priceDesc", label: "Price: High to Low" },
  { value: "newest", label: "Newest" },
] as const;

type SortValue = typeof SORT_OPTIONS[number]["value"];
type ViewMode = "split" | "list" | "map";

const MOVE_IN_FILTER_LABEL = "Move-in";
const MOVE_IN_NOW_OPTION = "Move in now";

const FILTER_GROUPS = [
  { label: "For sale", options: ["For sale", "Any"] },
  { label: "Home type", options: ["Any", "Condominium", "Apartments", "Villas", "Townhouse", "Housing"] },
  { label: "Any price", options: ["Any price", "Under Rs. 30M", "Rs. 30M - 60M", "Rs. 60M+"] },
  { label: "0+ beds", options: ["0+ beds", "1+", "2+", "3+", "4+"] },
  { label: "Construction status", options: ["Any", "Now Selling", "Coming Soon", "Under Construction", "Nearly Complete", "Completed"] },
  // Year options are filled in per page from the listings themselves (see
  // resolvedFilterGroups in ListingPageBody): only this year onward, because
  // a buyer can't plan around a move-in date that has already passed —
  // "Move in 2022" is noise, not a filter (rule set 2026-09-07).
  { label: MOVE_IN_FILTER_LABEL, options: ["Any", MOVE_IN_NOW_OPTION] },
];

// Deterministic pseudo-random number in (0, 1] from a string (FNV-1a hash), so a shuffle is a pure function of its salt.
function rotationUnit(text: string): number {
  let hash = 2166136261;
  for (let index = 0; index < text.length; index += 1) {
    hash ^= text.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return ((hash >>> 0) + 1) / 4294967297;
}

function upcomingMoveInYears(projects: Project[]): string[] {
  const currentYear = new Date().getFullYear();
  const years = new Set<number>();
  for (const project of projects) {
    if (project.completionYear >= currentYear) years.add(project.completionYear);
  }
  return Array.from(years).sort((a, b) => a - b).map(String);
}

export function matchesFilters(project: Project, selections: Record<string, string>): boolean {
  for (const [label, value] of Object.entries(selections)) {
    if (!value) continue;
    switch (label) {
      case "Home type":
        if (value !== "Any" && project.type !== value) return false;
        break;
      case "Land use":
        // A plot can have several uses — landToProjectShape joins them as "Residential & Commercial".
        if (value !== "Any" && !project.type.split(" & ").includes(value)) return false;
        break;
      case "Any price": {
        if (value === "Any price") break;
        // Land with only a per-perch price carries that rate in startingPriceLkr — not a total, so it can't
        // be placed in a total-price bucket.
        const price = project.priceRange.includes("per perch") ? 0 : project.startingPriceLkr;
        if (value === "Under Rs. 30M" && !(price > 0 && price < 30_000_000)) return false;
        if (value === "Rs. 30M - 60M" && !(price >= 30_000_000 && price <= 60_000_000)) return false;
        if (value === "Rs. 60M+" && !(price > 60_000_000)) return false;
        if (value === "Under Rs. 10M" && !(price > 0 && price < 10_000_000)) return false;
        if (value === "Rs. 10M - 30M" && !(price >= 10_000_000 && price <= 30_000_000)) return false;
        if (value === "Rs. 30M+" && !(price > 30_000_000)) return false;
        break;
      }
      case "0+ beds": {
        if (value === "0+ beds") break;
        const min = parseInt(value, 10);
        const beds = parseInt(project.bedrooms, 10);
        if (!Number.isNaN(min) && (Number.isNaN(beds) || beds < min)) return false;
        break;
      }
      case "Construction status":
      case "Status":
        if (value !== "Any" && project.status !== value) return false;
        break;
      case MOVE_IN_FILTER_LABEL:
        if (value === "Any") break;
        if (value === MOVE_IN_NOW_OPTION) {
          if (!project.isMoveInNow) return false;
          break;
        }
        if (String(project.completionYear) !== value) return false;
        break;
      case "Any size": {
        if (value === "Any size") break;
        // "10 to 12 perches" is a range: a plot matches a bucket if any part of its range falls inside it.
        const sizes = (project.floorAreaRange.match(/\d+(?:\.\d+)?/g) ?? []).map(Number);
        if (sizes.length === 0) return false;
        const smallest = Math.min(...sizes);
        const largest = Math.max(...sizes);
        if (value === "Under 20 perches" && !(smallest < 20)) return false;
        if (value === "20 - 50 perches" && !(largest >= 20 && smallest <= 50)) return false;
        if (value === "50+ perches" && !(largest > 50)) return false;
        break;
      }
      case "For sale":
        break;
    }
  }
  return true;
}

function statusPillLabel(project: Project) {
  // Owner, 2026-11-14: a sold-out project always says so (in red), ahead of any move-in label.
  if (isSoldOutProject(project)) return "Sold Out";
  if (project.status === "Coming Soon" || project.status === "Launching Soon") return "Preconstruction";
  if (project.isMoveInNow) return "Move In Now";
  // Only a move-in date a buyer can still plan around (this year onward) —
  // "Move In 2022" on a finished building says nothing useful, so those fall
  // through to the plain status. Mirrors isUpcomingMoveIn in components.tsx.
  if (project.completionYear >= new Date().getFullYear()) return `Move In ${project.completionYear}`;
  return project.status;
}

// Owner, 2026-10-02: "fix their filter also" — the filter pills used a hidden native <select>, so the open list was the
// operating system's rounded menu. This is a square, spaced dropdown in the same style as the header menus. It closes
// on picking an option, tapping outside, or pressing Escape.
function FilterPill({ label, options, value, onChange }: { label: string; options: string[]; value: string; onChange: (value: string) => void }) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const isDefault = value === options[0];

  useEffect(() => {
    if (!open) return;
    const onPointer = (event: PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={rootRef} className={`listing-filter-pill listing-filter-pill--custom${open ? " is-open" : ""}`}>
      <button type="button" className="listing-filter-pill-button" aria-haspopup="listbox" aria-expanded={open} onClick={() => setOpen((v) => !v)}>
        {isDefault ? label : value}
        <ChevronDown className="h-3 w-3" aria-hidden="true" />
      </button>
      {open ? (
        <ul className="listing-filter-menu" role="listbox" aria-label={label}>
          {options.map((option) => (
            <li key={option}>
              <button
                type="button"
                role="option"
                aria-selected={option === value}
                onClick={() => {
                  onChange(option);
                  setOpen(false);
                }}
              >
                <span>{option}</span>
                {option === value ? <Check className="h-4 w-4" aria-hidden="true" /> : null}
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}

export function ListingGridCard({ project, basePath = "/projects", featured }: { project: Project; basePath?: string; /** Paid Featured placement: same card, plus a "Featured" badge on the photo (and the developer logo for Premium and Elite). */ featured?: { tier: FeaturedTier; logo?: string; hasVideo?: boolean; developerName?: string; label?: string; /** One selling line under the price: the listing's own first highlight (never invented). */ line?: string } }) {
  const { saved, toggle } = useSavedListing(project.slug);
  const { t, tPrice } = useListingT();
  const isLand = basePath === "/land";
  const { isComparing, toggle: toggleCompare, atMax } = useCompareListings();
  const comparing = isComparing(project.slug);
  const hasPrice = project.startingPriceLkr > 0;
  const cardMarketingBadges = shownMarketingBadges(project.marketingBadges); // same short list as the project page (src/lib/marketing-badges.ts)
  const hasLandSize = project.floorAreaRange && project.floorAreaRange !== "-";
  const href = `${basePath}/${project.slug}`;
  // Same filter as ProjectHero's photo grid: amenity, floor-plan, road-map
  // and block-plan images live in their own bucket folders and aren't
  // property photos — without this, a card's default (first) photo could
  // be a pool/interior/map shot instead of the building itself, depending
  // on gallery array order. heroImage always leads; gallery photos (minus
  // whichever one duplicates heroImage) fill in behind it.
  const nonPropertyPhoto = /\/(amenities|floor-plans|road-map|block-plan)\//;
  const galleryPhotos = project.gallery
    .map((item) => item.image)
    .filter((image) => image !== project.heroImage && !nonPropertyPhoto.test(image));
  const photos = project.heroImage ? [project.heroImage, ...galleryPhotos] : galleryPhotos;
  const [photoIndex, setPhotoIndex] = useState(0);

  const showPrevPhoto = (event: React.MouseEvent) => {
    event.preventDefault();
    event.stopPropagation();
    setPhotoIndex((index) => (index - 1 + photos.length) % photos.length);
  };

  const showNextPhoto = (event: React.MouseEvent) => {
    event.preventDefault();
    event.stopPropagation();
    setPhotoIndex((index) => (index + 1) % photos.length);
  };

  return (
    <article className={`listing-grid-card${isLand ? " is-land" : ""}`}>
      <Link href={href} className="listing-grid-card-media">
        {photos[photoIndex] ? (
          <Image
            src={photos[photoIndex]}
            alt={`${project.name} in ${project.location}`}
            width={480}
            height={340}
            quality={60}
            sizes="(max-width: 760px) 100vw, 33vw"
            className="listing-grid-card-image"
          />
        ) : (
          <div className="listing-grid-card-image listing-grid-card-image-placeholder" aria-hidden="true" />
        )}
        <span className={`listing-grid-card-status ${statusBadgeClass(statusPillLabel(project))}${isSoldOutProject(project) ? " listing-grid-card-status-sold-out" : ""}`}>{t(statusPillLabel(project))}</span>
        {featured ? (
          <span className="listing-grid-card-featured fp-badge">{featured.label ?? "Featured"}</span>
        ) : null}
        <button
          type="button"
          className={`listing-grid-card-save${saved ? " saved" : ""}`}
          aria-label={saved ? `Remove ${project.name} from saved` : `Save ${project.name}`}
          onClick={(event) => {
            event.preventDefault();
            toggle();
          }}
        >
          <Heart className="h-4 w-4" aria-hidden="true" fill={saved ? "currentColor" : "none"} />
        </button>
        <button
          type="button"
          className={`listing-grid-card-compare${comparing ? " comparing" : ""}`}
          aria-label={comparing ? `Remove ${project.name} from compare` : `Add ${project.name} to compare`}
          disabled={!comparing && atMax}
          title={!comparing && atMax ? `You can compare up to ${MAX_COMPARE} listings at a time` : undefined}
          onClick={(event) => {
            event.preventDefault();
            toggleCompare(project.slug, isLand ? "land" : "project", project.name);
          }}
        >
          <Scale className="h-4 w-4" aria-hidden="true" />
        </button>

        {photos.length > 1 ? (
          <>
            <button type="button" className="listing-grid-card-carousel-arrow left" onClick={showPrevPhoto} aria-label="Previous photo">
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </button>
            <button type="button" className="listing-grid-card-carousel-arrow right" onClick={showNextPhoto} aria-label="Next photo">
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
            <span className="listing-grid-card-counter">{photoIndex + 1}/{photos.length}</span>
          </>
        ) : null}
      </Link>

      <div className="listing-grid-card-body">
        {project.isFeatured || project.paymentPlanBadge || cardMarketingBadges.length ? (
          <div className="home-card-badge-row">
            {hasPremiumStyleBadge(project.package) ? (
              <span className="badge-premium">{t("Premium")}</span>
            ) : project.isFeatured ? (
              <span className="badge-featured">{t("Featured")}</span>
            ) : null}
            {project.paymentPlanBadge ? <span className="badge-payment-plan">{project.paymentPlanBadge}</span> : null}
            {cardMarketingBadges.map((label) => <span key={label} className="badge-marketing">{label}</span>)}
          </div>
        ) : null}
        <Link href={href} className="listing-grid-card-name">{project.name}</Link>
        <p className="listing-grid-card-price">
          {isLand
            ? (hasLandSize ? tPrice(`From ${project.floorAreaRange}`) : <span className="badge-contact-pricing">{t("Contact for pricing")}</span>)
            : (hasPrice ? tPrice(`From ${formatLkr(project.startingPriceLkr)}`) : hidesContactPricing(project) ? null : <span className="badge-contact-pricing">{t("Contact for pricing")}</span>)}
        </p>
        {featured?.line ? <p className="listing-grid-card-hook">{featured.line}</p> : null}
        <p className="listing-grid-card-agency">{project.developerName}</p>
        <p className="listing-grid-card-address">{project.location}</p>

        <div className={`listing-grid-card-facts-row${isLand ? " is-land" : ""}`}>
          {isLand ? (
            <>
              {/* Land size already shows once, after the title; this row shows the plot count (when known) and the type. */}
              {project.plotCount ? (
                <span className="listing-grid-card-fact">
                  <Layers className="h-3.5 w-3.5" aria-hidden="true" />
                  {project.plotsAvailable !== undefined ? `${project.plotsAvailable} of ${project.plotCount} plots available` : `${project.plotCount} plots`}
                </span>
              ) : null}
              <span className="listing-grid-card-fact">{project.type || "—"}</span>
            </>
          ) : (
            <>
              <span className="listing-grid-card-fact">
                <BedDouble className="h-3.5 w-3.5" aria-hidden="true" />
                {project.bedrooms && project.bedrooms !== "-" ? `${project.bedrooms} bd` : "—"}
              </span>
              <span className="listing-grid-card-fact-divider">|</span>
              <span className="listing-grid-card-fact">
                <Ruler className="h-3.5 w-3.5" aria-hidden="true" />
                {project.floorAreaRange && project.floorAreaRange !== "-" ? withSqFt(project.floorAreaRange) : "—"}
              </span>
            </>
          )}
        </div>
      </div>
      {featured && (featured.logo || featured.developerName) ? (
        <div className="listing-grid-card-builder">
          {featured.logo ? /* eslint-disable-next-line @next/next/no-img-element -- tiny developer logo */ <img src={featured.logo} alt="" width={28} height={28} /> : null}
          <span>{featured.developerName}</span>
          {featured.hasVideo ? <b>&#9654; Video</b> : null}
        </div>
      ) : null}
    </article>
  );
}

/** A paid "Featured" project shown as a sponsored card inside the results (after every 6th result). Same card, orange frame + label. */
export type SponsoredEntry = { project: Project; tier: FeaturedTier; logo?: string; line?: string };

function SponsoredInlineCard({ entry, basePath }: { entry: SponsoredEntry; basePath: string }) {
  return (
    <FeaturedTrack placement="results-inline" projectSlug={entry.project.slug} developer={entry.project.developerSlug} demo={FEATURED_DEMO} className="fp-inline-slot">
      <ListingGridCard project={entry.project} basePath={basePath} featured={{ tier: entry.tier, logo: entry.logo, developerName: entry.project.developerName, line: entry.line }} />
    </FeaturedTrack>
  );
}

export function ListingPageBody({
  projects,
  h1,
  eyebrow,
  singularEyebrow,
  intro,
  basePath = "/projects",
  filterGroups = FILTER_GROUPS,
  emptyStateText = "No projects match this page yet — check back soon, or browse all new projects in Sri Lanka.",
  citySectionHeading,
  sponsored = [],
  premiumPinSlugs = [],
  topSlot,
  searchPage = false,
}: {
  /** True on the /search results page (set by the server, so there is no flash): phones hide the search box. */
  searchPage?: boolean;
  /** Server-rendered Featured block shown above the results (the pinned top 3). */
  topSlot?: React.ReactNode;
  /** Featured projects for the sponsored card after every 6th result (already matched to this page by the server). */
  sponsored?: SponsoredEntry[];
  /** Slugs drawn on the map as a bigger, branded, always-visible pin. */
  premiumPinSlugs?: string[];
  projects: Project[];
  h1: string;
  eyebrow: string;
  /** Singular form used in the dynamic "There is 1 {noun} for sale in..."
   * heading (shown when a map cluster is selected) — falls back to the
   * plural form if not given, since not every caller needs it exact. */
  singularEyebrow?: string;
  intro: string;
  basePath?: string;
  filterGroups?: { label: string; options: string[] }[];
  emptyStateText?: string;
  citySectionHeading?: string;
}) {
  const [sortBy, setSortBy] = useState<SortValue>("featured");
  const [rotationSalt, setRotationSalt] = useState(0);
  useEffect(() => {
    const timer = window.setTimeout(() => setRotationSalt(1 + Math.floor(Math.random() * 1_000_000)), 0);
    return () => window.clearTimeout(timer);
  }, []);
  const [viewMode, setViewMode] = useState<ViewMode>("split");
  const [selectedArea] = useState<MapAreaSelection>(null);
  // What the map is showing, and the pin the visitor picked. Zooming the map (e.g. into Colombo) makes the list show the listings
  // in that area first, then the rest.
  const [mapView, setMapView] = useState<MapView | null>(null);
  const [pickedSlug, setPickedSlug] = useState<string | null>(null);
  const [areaCity, setAreaCity] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [searchDone, setSearchDone] = useState(false);
  const [moreFiltersOpen, setMoreFiltersOpen] = useState(false);
  // "Save search" button (phones): idle, saving, saved or error; the key is the filters it applies to.
  const [saveState, setSaveState] = useState<{ status: "idle" | "saving" | "saved" | "error"; key: string }>({ status: "idle", key: "" });
  const { openAuthModal } = useAuthModal();
  // What visitors type into the listing search, once they pause (shows what buyers want that may not be listed).
  useEffect(() => {
    const term = searchQuery.trim();
    if (term.length < 3) return;
    const timer = window.setTimeout(() => trackEvent("search", { search_term: term.slice(0, 100), search_location: "listing_page" }), 1500);
    return () => window.clearTimeout(timer);
  }, [searchQuery]);
  const [filterSelections, setFilterSelections] = useState<Record<string, string>>({});
  const [regionFilter, setRegionFilter] = useState("All of Sri Lanka");
  const [searchFocused, setSearchFocused] = useState(false);
  // Hides the search bar while scrolling down (past its own height, so a tiny
  // wobble at the very top doesn't flicker it) and brings it back the moment
  // the user scrolls up, so the title/listings get more room while browsing.
  const [searchBarHidden, setSearchBarHidden] = useState(false);
  // Phones: the "N results for: ..." line goes away once the visitor scrolls down to the second listing, leaving only the
  // Map / Filters / Sort bar, and comes back as soon as they scroll back up (owner 2026-12-12). The list can scroll inside
  // its own pane or with the page, so both are watched (scroll events from the pane are caught on the way down, in capture).
  const [resultsHidden, setResultsHidden] = useState(false);
  useEffect(() => {
    const phone = window.matchMedia("(max-width: 760px)");
    let last = 0;
    let hidden = false;
    let ignoreUntil = 0;
    const position = () => window.scrollY + (document.querySelector<HTMLElement>(".listing-list-pane")?.scrollTop ?? 0);
    const set = (next: boolean) => {
      if (next === hidden) return;
      hidden = next;
      // The line collapsing moves everything below it, which the browser can report as a scroll; ignore that for a moment.
      ignoreUntil = Date.now() + 350;
      setResultsHidden(next);
    };
    const onScroll = () => {
      if (!phone.matches) { set(false); return; }
      const current = position();
      if (Date.now() >= ignoreUntil) {
        if (current < 8 || last - current > 3) {
          set(false);
        } else if (current > last && !hidden) {
          const second = document.querySelectorAll<HTMLElement>(".listing-grid .listing-grid-card")[1];
          const bar = document.querySelector<HTMLElement>(".listing-filter-sticky");
          if (second && bar && second.getBoundingClientRect().top <= bar.getBoundingClientRect().bottom) set(true);
        }
      }
      last = current;
    };
    document.addEventListener("scroll", onScroll, { capture: true, passive: true });
    return () => document.removeEventListener("scroll", onScroll, { capture: true });
  }, []);

  useEffect(() => {
    let lastScrollY = window.scrollY;
    let hidden = false;
    let ignoreUntil = 0;
    const HIDE_THRESHOLD = 120;
    // Collapsing the bar changes the document's height, which the browser's
    // own scroll-anchoring then "corrects" by nudging window.scrollY — that
    // correction fires as its own scroll event and, read naively, looks like
    // the opposite scroll direction, flipping the bar back and forth forever.
    // Ignoring scroll events for one animation-length after we toggle avoids
    // reacting to that self-inflicted jump.
    const onScroll = () => {
      const currentScrollY = window.scrollY;
      const now = Date.now();
      if (now >= ignoreUntil) {
        let next = hidden;
        if (currentScrollY <= HIDE_THRESHOLD) next = false;
        else if (currentScrollY > lastScrollY) next = true;
        else if (currentScrollY < lastScrollY) next = false;
        if (next !== hidden) {
          hidden = next;
          ignoreUntil = now + 300;
          setSearchBarHidden(hidden);
        }
      }
      lastScrollY = currentScrollY;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const query = params.get("q")?.trim() ?? "";
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSearchQuery(query);
    const city = params.get("city")?.trim();
    // A search that was already done (opened with ?q= or ?city=): phones drop the search box and show the results line instead.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (query || city) setSearchDone(true);
    if (city) {
      // The homepage "Explore by city" tiles open this page with ?city=. They filter by the homepage's own rule
      // (src/lib/city-match.ts), so the results are exactly the count shown on the tile.
      setAreaCity(city);
    }
  }, []);

  const cityOptions = useMemo(() => {
    const cities = Array.from(new Set(projects.map((project) => project.city).filter(Boolean)));
    return ["All of Sri Lanka", ...cities.sort()];
  }, [projects]);

  // The Move-in group's year options come from the listings on this page
  // (upcoming years only); every other group is used as given. Pages that
  // pass their own groups without a Move-in entry (land) are unaffected.
  const resolvedFilterGroups = useMemo(
    () => filterGroups.map((group) => (
      group.label === MOVE_IN_FILTER_LABEL
        ? { ...group, options: [...group.options, ...upcomingMoveInYears(projects)] }
        : group
    )),
    [filterGroups, projects],
  );

  const activeSelection = selectedArea;
  const trimmedQuery = searchQuery.trim().toLowerCase();
  const matchingPages = useMemo(() => {
    if (!trimmedQuery) return [];
    return searchablePages.filter((page) => page.keywords.includes(trimmedQuery)).slice(0, 5);
  }, [trimmedQuery]);
  const showPageSuggestions = searchFocused && matchingPages.length > 0;
  // Plain-language search ("3 bedroom apartment in Colombo under 50M") — see src/lib/natural-search.ts. When a
  // sentence is understood its parts become filters; otherwise the query is matched as plain text, as before.
  const parsedSearch = useMemo(() => parseNaturalSearch(searchQuery, cityOptions), [searchQuery, cityOptions]);
  // The "x" on an "Understood as" chip: take just that part (e.g. "between 50M and 80M") out of the search sentence; with no part,
  // clear the whole search. The address bar is kept in step so a shared link matches what is shown.
  const removeSearchPart = (source: string) => {
    const next = source ? searchQuery.replace(new RegExp(source.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i"), " ").replace(/\s+/g, " ").trim() : "";
    setSearchQuery(next);
    try {
      const url = new URL(window.location.href);
      if (next) url.searchParams.set("q", next); else url.searchParams.delete("q");
      window.history.replaceState(null, "", url.toString());
    } catch { /* address bar left as it was */ }
  };
  const regionFilteredProjects = useMemo(() => {
    const understood = parsedSearch.chips.length > 0;
    const textQuery = (understood ? parsedSearch.text : trimmedQuery).toLowerCase();
    let list = regionFilter === "All of Sri Lanka" ? projects : projects.filter((project) => project.city === regionFilter);
    if (areaCity) list = list.filter((project) => tileCityMatches(project, areaCity));
    if (understood) {
      list = list.filter((project) => {
        if (parsedSearch.city && !cityMatches(project, parsedSearch.city)) return false;
        if (parsedSearch.type && !typeMatches(project.type, parsedSearch.type)) return false;
        if (parsedSearch.status && project.status !== parsedSearch.status) return false;
        if (!bedroomsMatch(project, parsedSearch.minBeds, parsedSearch.maxBeds)) return false;
        const price = project.startingPriceLkr;
        if (parsedSearch.maxPriceLkr !== undefined && !(price > 0 && price <= parsedSearch.maxPriceLkr)) return false;
        if (parsedSearch.minPriceLkr !== undefined && !(price >= parsedSearch.minPriceLkr)) return false;
        return true;
      });
    }
    if (textQuery) {
      list = list.filter((project) =>
        (project.name ?? "").toLowerCase().includes(textQuery) ||
        (project.location ?? "").toLowerCase().includes(textQuery) ||
        (project.city ?? "").toLowerCase().includes(textQuery) ||
        (project.district ?? "").toLowerCase().includes(textQuery)
      );
    }
    list = list.filter((project) => matchesFilters(project, filterSelections));
    return list;
  }, [projects, regionFilter, areaCity, trimmedQuery, filterSelections, parsedSearch]);
  const baseProjects = activeSelection ? activeSelection.projects : regionFilteredProjects;
  const searchPlaceLabel = trimmedQuery ? searchQuery.trim() : regionFilter !== "All of Sri Lanka" ? regionFilter : areaCity || null;

  // What "Save search" stores, in the shape the weekly alert email reads (propertyType, bedrooms, city, maxPriceLkr).
  const savePriceCaps: Record<string, number> = { "Under Rs. 10M": 10_000_000, "Rs. 10M - 30M": 30_000_000, "Under Rs. 30M": 30_000_000, "Rs. 30M - 60M": 60_000_000 };
  const saveBeds = filterSelections["0+ beds"] && filterSelections["0+ beds"] !== "0+ beds" ? parseInt(filterSelections["0+ beds"], 10) : parsedSearch.minBeds;
  const isLandPage = basePath === "/land";
  const saveCity = regionFilter !== "All of Sri Lanka" ? regionFilter : parsedSearch.city || areaCity || undefined;
  // On /land the search is saved as kind "land" (land use + city only; a land's price is per perch or per plot, so no price cap is stored) so the weekly alert only ever emails land plots.
  const saveFilters = isLandPage
    ? {
        kind: "land" as const,
        propertyType: filterSelections["Land use"] && filterSelections["Land use"] !== "Any" ? filterSelections["Land use"] : undefined,
        city: saveCity,
      }
    : {
        propertyType: filterSelections["Home type"] && filterSelections["Home type"] !== "Any" ? filterSelections["Home type"] : undefined,
        bedrooms: saveBeds && saveBeds > 0 ? String(saveBeds) : undefined,
        city: saveCity,
        maxPriceLkr: savePriceCaps[filterSelections["Any price"] ?? ""] ?? parsedSearch.maxPriceLkr,
      };
  const saveKey = JSON.stringify(saveFilters);
  const saveName = (() => {
    const parts: string[] = [];
    if ("bedrooms" in saveFilters && saveFilters.bedrooms) parts.push(`${saveFilters.bedrooms}+ bedroom`);
    parts.push(isLandPage ? `${saveFilters.propertyType ? `${saveFilters.propertyType} ` : ""}land` : saveFilters.propertyType ?? "properties");
    parts.push(`in ${saveFilters.city ?? "Sri Lanka"}`);
    if ("maxPriceLkr" in saveFilters && saveFilters.maxPriceLkr) parts.push(`under Rs. ${(saveFilters.maxPriceLkr / 1_000_000).toLocaleString()}M`);
    const text = parts.join(" ");
    return text.charAt(0).toUpperCase() + text.slice(1);
  })();
  const saveThisSearch = async () => {
    setSaveState({ status: "saving", key: saveKey });
    try {
      const supabase = createSupabaseBrowserClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        setSaveState({ status: "idle", key: "" });
        openAuthModal({ mode: "login" });
        return;
      }
      const { error } = await supabase.from("saved_searches").insert({ user_id: user.id, name: saveName, filters: saveFilters, is_active: true });
      if (error) throw error;
      trackEvent("save_search", { page_path: window.location.pathname });
      setSaveState({ status: "saved", key: saveKey });
    } catch {
      setSaveState({ status: "error", key: saveKey });
    }
  };

  const sortedProjects = useMemo(() => {
    const list = [...baseProjects];
    // "Recommended" (the default) — a hard partition by plan tier first
    // (owner, 2026-09-24 build note: "rank /projects results by planWeight
    // first... then by the current ordering"), final_score — completeness +
    // engagement + recency + paid_boost, computed in Payload (see
    // src/collections/hooks/project-scoring.ts) — only breaks ties WITHIN
    // the same tier. A Campaign project always outranks Developer Pro,
    // which always outranks Featured/Featured Plus, which always outrank
    // Free, regardless of how strong a lower-tier listing's own score is.
    // This is a deliberate reversal of the original (pre-2026-09-24)
    // design, which blended the package boost additively into one score so
    // "a strong, complete, relevant Free listing can still outrank a thin
    // paid one" — /pricing's own copy now promises paid tiers rank above
    // Free unconditionally ("Above free", "Top of featured", "Top"), so the
    // actual sort has to honor that literally, not just usually.
    // planRotationWeight is shared with the homepage's rotation logic
    // (hero-ad-store.ts, home-client.tsx) — same 4/3/2/1 scale, reused here
    // as a ranking tier rather than a random-sampling weight.
    // Within a tier the order is shuffled on every visit (owner, 2026-10-10: "don't show the same project first, change it up"),
    // weighted by final_score so stronger listings still tend to come earlier but no single project always leads. The tier
    // partition above is untouched. rotationSalt is 0 on the server render (stable order for the first paint and for crawlers)
    // and a fresh random number once the page has mounted, so the visitor sees a different order each time.
    // Sold-out listings stay published (own page, developer profile, direct links) but are kept out of the way here (owner 2026-12-16:
    // "keep it published, try not to show it all the time ... show it once in a while"): they are ranked as Free whatever their plan,
    // score as if they had no points, and their random key is cut to a quarter, so on most visits they land near the end and now and then
    // one slips higher. Stable first paint (salt 0): by score, so after the live ones of the same tier.
    if (sortBy === "featured") {
      const soldOut = (project: Project) => String(project.status) === "Sold Out";
      const tierOf = (project: Project) => (soldOut(project) ? planRotationWeight(null) : planRotationWeight(project.package));
      const scoreOf = (project: Project) => (soldOut(project) ? 0 : Math.max(0, project.finalScore ?? 0));
      const rotationKey = (project: Project) => {
        const score = scoreOf(project);
        return rotationUnit(`${project.slug}:${rotationSalt}`) ** (1 / (1 + score / 25)) * (soldOut(project) ? 0.25 : 1);
      };
      list.sort((a, b) => {
        const tierDiff = tierOf(b) - tierOf(a);
        if (tierDiff !== 0) return tierDiff;
        if (rotationSalt === 0) return scoreOf(b) - scoreOf(a);
        return rotationKey(b) - rotationKey(a);
      });
    }
    else if (sortBy === "priceAsc") list.sort((a, b) => a.startingPriceLkr - b.startingPriceLkr);
    else if (sortBy === "priceDesc") list.sort((a, b) => b.startingPriceLkr - a.startingPriceLkr);
    else if (sortBy === "newest") list.sort((a, b) => (b.launchDate ?? "").localeCompare(a.launchDate ?? ""));
    return list;
  }, [baseProjects, sortBy, rotationSalt]);

  // Listings that sit inside the map's current view come first (once the visitor has zoomed in), the others follow in the same order.
  const areaSplit = useMemo(() => {
    if (!mapView?.zoomed) return null;
    const inside = (project: Project) => {
      const { lat, lng } = project.coordinates ?? { lat: NaN, lng: NaN };
      return Number.isFinite(lat) && Number.isFinite(lng) && lng >= mapView.west && lng <= mapView.east && lat >= mapView.south && lat <= mapView.north;
    };
    const here = sortedProjects.filter(inside);
    return { here, rest: sortedProjects.filter((project) => !inside(project)) };
  }, [mapView, sortedProjects]);

  // Pins: every listing in the current results that has a real map position.
  const mapItems = useMemo(
    () =>
      regionFilteredProjects
        .filter((project) => Number.isFinite(project.coordinates?.lat) && Number.isFinite(project.coordinates?.lng) && !(project.coordinates.lat === 0 && project.coordinates.lng === 0))
        .map((project) => ({ slug: project.slug, name: project.name, city: project.city || project.location || "Sri Lanka", lat: project.coordinates.lat, lng: project.coordinates.lng, price: project.startingPriceLkr > 0 ? project.startingPriceLkr : 0, premium: premiumPinSlugs.includes(project.slug) })),
    [regionFilteredProjects, premiumPinSlugs],
  );
  const mapFitKey = useMemo(() => mapItems.map((item) => item.slug).join("|"), [mapItems]);

  // One sponsored (Featured) card after every INLINE_EVERY-th organic result; organic results keep their normal order.
  const withSponsored = (list: Project[], keyPrefix: string) => {
    const nodes: React.ReactNode[] = [];
    let used = 0;
    list.forEach((project, index) => {
      nodes.push(<ListingGridCard key={project.slug} project={project} basePath={basePath} />);
      if ((index + 1) % INLINE_EVERY === 0 && sponsored.length > 0) {
        const entry = sponsored[used % sponsored.length];
        used += 1;
        nodes.push(<SponsoredInlineCard key={`${keyPrefix}-sponsored-${index}`} entry={entry} basePath={basePath} />);
      }
    });
    return nodes;
  };

  const sortLabel = SORT_OPTIONS.find((option) => option.value === sortBy)?.label ?? SORT_OPTIONS[0].label;

  const filterPanel = moreFiltersOpen ? (
    <>
      <button type="button" className="listing-filter-more-scrim" aria-label="Close filters" onClick={() => setMoreFiltersOpen(false)} />
      <div className="listing-filter-more-panel" role="dialog" aria-modal="true" aria-label="More filters">
        <div className="listing-filter-more-head">
          <p>Filters</p>
          <button type="button" aria-label="Close" onClick={() => setMoreFiltersOpen(false)}><X className="h-4 w-4" /></button>
        </div>
        {resolvedFilterGroups.map((group) => (
          <div key={group.label} className="listing-filter-more-group">
            <p className="listing-filter-more-group-label">{group.label}</p>
            <div className="listing-filter-more-options">
              {group.options.map((option) => (
                <label key={option} className="listing-filter-more-option">
                  <input
                    type="radio"
                    name={`listing-more-${group.label}`}
                    checked={(filterSelections[group.label] ?? group.options[0]) === option}
                    onChange={() => { trackEvent("filter_listings", { filter_group: group.label, filter_value: option }); setFilterSelections((prev) => ({ ...prev, [group.label]: option })); }}
                  />
                  <span>{option}</span>
                </label>
              ))}
            </div>
          </div>
        ))}
        <div className="listing-filter-more-actions">
          <button type="button" className="listing-filter-more-reset" onClick={() => setFilterSelections({})}>Reset filters</button>
          <button type="button" className="listing-filter-more-apply" onClick={() => setMoreFiltersOpen(false)}>View results</button>
        </div>
      </div>
    </>
  ) : null;

  return (
    <>
      <MapSidebar basePath={basePath} />
      <div className={`listing-page${searchPage || searchDone ? " is-search-done" : ""}${resultsHidden ? " is-results-hidden" : ""}`}>
        <div className="listing-content-shade" data-view={viewMode}>
          <div className={`listing-search-bar${searchBarHidden ? " is-hidden" : ""}`}>
            <div className="listing-search-input-wrap">
              <Search className="h-4 w-4" aria-hidden="true" />
              <input
                type="text"
                placeholder="Search by place, name, or try “2 bed in Colombo under 50M”"
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                onFocus={() => setSearchFocused(true)}
                onBlur={() => setTimeout(() => setSearchFocused(false), 150)}
              />
              {searchQuery ? (
                <button type="button" className="listing-search-clear" onClick={() => setSearchQuery("")} aria-label="Clear search">
                  &times;
                </button>
              ) : null}
              {showPageSuggestions && (
                <div className="listing-search-suggestions" role="listbox">
                  <p className="listing-search-suggestions-label">Pages</p>
                  {matchingPages.map((page) => (
                    <Link key={page.path} href={page.path} className="listing-search-suggestion-item" role="option">
                      {page.label}
                    </Link>
                  ))}
                </div>
              )}
            </div>

            <label className="listing-region-picker">
              <MapPin className="h-4 w-4" aria-hidden="true" />
              {regionFilter}
              <ChevronDown className="h-3 w-3" aria-hidden="true" />
              <select value={regionFilter} onChange={(event) => setRegionFilter(event.target.value)} aria-label="Filter by city">
                {cityOptions.map((city) => (
                  <option key={city} value={city}>{city}</option>
                ))}
              </select>
            </label>

            <button type="button" className="listing-search-icon-btn" aria-label="Search">
              <Search className="h-4 w-4" />
            </button>

            <div className="listing-filter-pills-center">
              {resolvedFilterGroups.map((group) => (
                <FilterPill
                  key={group.label}
                  label={group.label}
                  options={group.options}
                  value={filterSelections[group.label] ?? group.options[0]}
                  onChange={(next) => { trackEvent("filter_listings", { filter_group: group.label, filter_value: next }); setFilterSelections((prev) => ({ ...prev, [group.label]: next })); }}
                />
              ))}

              <div className="listing-filter-more-wrap listing-filter-more-wrap--desktop">
                <button type="button" className="listing-filter-pill-more" onClick={() => setMoreFiltersOpen((v) => !v)} aria-label="More filters" aria-expanded={moreFiltersOpen}>
                  <SlidersHorizontal className="h-4 w-4" />
                </button>
                {filterPanel}
              </div>
            </div>

            <div className="listing-filter-bar-actions listing-filter-bar-actions--desktop">
              <div className="listing-view-toggle" role="group" aria-label="Switch between list and map view">
                <button type="button" className={viewMode === "list" ? "active" : undefined} onClick={() => setViewMode((v) => (v === "list" ? "split" : "list"))} aria-pressed={viewMode === "list"}>
                  <List className="h-4 w-4" aria-hidden="true" /> <span className="listing-view-toggle-label">List</span>
                </button>
                <button type="button" className={viewMode === "map" ? "active" : undefined} onClick={() => { trackEvent("view_map", { page_path: window.location.pathname }); setViewMode((v) => (v === "map" ? "split" : "map")); }} aria-pressed={viewMode === "map"}>
                  <MapIcon className="h-4 w-4" aria-hidden="true" /> <span className="listing-view-toggle-label">Map</span>
                </button>
              </div>
            </div>
          </div>

          {/* Phone only (hidden by CSS from 761px up): short "N results for: ..." line above the Map / Filters / Sort bar. The real H1 below stays in the page for search engines and screen readers. */}
          <p className="listing-mobile-results" aria-hidden="true">
            {sortedProjects.length.toLocaleString()} {sortedProjects.length === 1 ? "result" : "results"} for:{" "}
            {!activeSelection && !trimmedQuery && regionFilter !== "All of Sri Lanka"
              ? `New developments in ${regionFilter}`
              : !activeSelection && parsedSearch.chips.length > 0
                ? searchQuery.trim()
                : activeSelection || searchPlaceLabel
                  ? `${eyebrow} for sale in ${activeSelection ? activeSelection.label : searchPlaceLabel}`
                  : h1}
          </p>

          <div className="listing-filter-sticky">
            <div className="listing-filter-sticky-top">
              <div className="listing-filter-sticky-left">
                <div className="listing-filter-more-wrap listing-filter-more-wrap--mobile">
                  <button type="button" className="listing-filter-pill-more" onClick={() => setMoreFiltersOpen((v) => !v)} aria-label="More filters" aria-expanded={moreFiltersOpen}>
                    <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
                    <span className="listing-filter-pill-more-label">Filters</span>
                  </button>
                  {filterPanel}
                </div>

                <label className="listing-sort-pill listing-sort-pill--mobile">
                  <ArrowUpDown className="h-4 w-4" aria-hidden="true" />
                  <span className="listing-sort-pill-label">Sort</span>
                  <span className="listing-sort-pill-value">{sortLabel}</span>
                  <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                  <select value={sortBy} onChange={(event) => setSortBy(event.target.value as SortValue)} aria-label="Sort projects">
                    {SORT_OPTIONS.map((option) => (
                      <option key={option.value} value={option.value}>{option.label}</option>
                    ))}
                  </select>
                </label>
              </div>

              <div className="listing-view-toggle" role="group" aria-label="Switch between list and map view">
                <button type="button" className={viewMode === "list" ? "active" : undefined} onClick={() => setViewMode((v) => (v === "list" ? "split" : "list"))} aria-pressed={viewMode === "list"}>
                  <List className="h-4 w-4" aria-hidden="true" /> <span className="listing-view-toggle-label">List</span>
                </button>
                <button type="button" className={viewMode === "map" ? "active" : undefined} onClick={() => { trackEvent("view_map", { page_path: window.location.pathname }); setViewMode((v) => (v === "map" ? "split" : "map")); }} aria-pressed={viewMode === "map"}>
                  <MapIcon className="h-4 w-4" aria-hidden="true" /> <span className="listing-view-toggle-label">Map</span>
                </button>
              </div>
            </div>

          </div>

          {citySectionHeading ? (
            <div className="listing-city-subhead-wrap">
              <h2 className="listing-city-subhead">{citySectionHeading}</h2>
            </div>
          ) : null}

          <div className="listing-columns" data-view={viewMode}>
            <div className="listing-list-pane">
              <div className="listing-header-title">
                {!activeSelection && !trimmedQuery && regionFilter !== "All of Sri Lanka" ? (
                  <h1 className="listing-header-h1 listing-header-h1-dynamic">New developments in {regionFilter}</h1>
                ) : !activeSelection && parsedSearch.chips.length > 0 ? (
                  <>
                    <h1 className="listing-header-h1 listing-header-h1-dynamic">
                      {sortedProjects.length === 1 ? "There is 1" : `There are ${sortedProjects.length.toLocaleString()}`} {sortedProjects.length === 1 ? (singularEyebrow ?? eyebrow) : eyebrow} matching your search
                    </h1>
                    <p className="listing-search-understood" aria-label="What we understood from your search">
                      Understood as:{" "}
                      {parsedSearch.parts.map((part) => (
                        <button key={part.label} type="button" className="listing-search-understood-chip is-removable" onClick={() => removeSearchPart(part.source)} aria-label={`Remove filter: ${part.label}`}>
                          {part.label}<X className="h-3 w-3" aria-hidden="true" />
                        </button>
                      ))}
                      {parsedSearch.text ? <span className="listing-search-understood-chip">“{parsedSearch.text}”</span> : null}
                      <button type="button" className="listing-search-understood-clear" onClick={() => removeSearchPart("")}>Clear search</button>
                    </p>
                  </>
                ) : activeSelection || searchPlaceLabel ? (
                  <h1 className="listing-header-h1 listing-header-h1-dynamic">
                    There {sortedProjects.length === 1 ? "is" : "are"} {sortedProjects.length.toLocaleString()} {sortedProjects.length === 1 ? (singularEyebrow ?? eyebrow) : eyebrow} for sale in {activeSelection ? activeSelection.label : searchPlaceLabel}
                  </h1>
                ) : (
                  <h1 className="listing-header-h1">{h1}</h1>
                )}
                <p className="listing-header-count">
                  {sortedProjects.length > 0 ? `1-${sortedProjects.length.toLocaleString()} of ${projects.length.toLocaleString()}` : `0 of ${projects.length.toLocaleString()}`} {basePath === "/land" ? "Lands" : "Homes"}
                </p>
              </div>


              {topSlot ? <div className="fp-top-slot">{topSlot}</div> : null}
              {sortedProjects.length > 0 ? (
                <div className="listing-grid">
                  {areaSplit && areaSplit.here.length > 0 && areaSplit.rest.length > 0 ? (
                    <>
                      <h2 className="listing-area-heading">In this map area<span>{areaSplit.here.length}</span></h2>
                      {withSponsored(areaSplit.here, "here")}
                      <h2 className="listing-area-heading">More listings<span>{areaSplit.rest.length}</span></h2>
                      {withSponsored(areaSplit.rest, "rest")}
                    </>
                  ) : (
                    withSponsored(sortedProjects, "all")
                  )}
                </div>
              ) : (
                <p className="listing-empty-state">{emptyStateText}</p>
              )}
            </div>
            <div className="listing-map-pane">
              <button
                type="button"
                className="listing-map-collapse"
                aria-label={viewMode === "map" ? "Show list" : "Show map only"}
                onClick={() => { trackEvent("view_map", { page_path: window.location.pathname }); setViewMode((v) => (v === "map" ? "split" : "map")); }}
              >
                {viewMode === "map" ? "›" : "‹"}
              </button>
              {/* Always shows every pin (not the area-filtered sortedProjects) —
                  only the card list/heading filter when a cluster is selected,
                  so clicking a pin doesn't reshuffle the map's own pins. */}
              <LazyExplorerMap
                kind={basePath === "/land" ? "land" : "homes"}
                items={mapItems}
                fitKey={mapFitKey}
                selectedSlug={pickedSlug}
                onSelect={setPickedSlug}
                onViewChange={setMapView}
                renderPopup={(slug, close) => {
                  const project = projects.find((candidate) => candidate.slug === slug);
                  return project ? <ProjectPopup project={project} basePath={basePath} onClose={close} /> : null;
                }}
              />
            </div>
          </div>
        </div>
      </div>
      {saveState.status === "saved" && saveState.key === saveKey ? (
        <Link href="/account/alerts" className="listing-save-search is-saved">
          <Check className="h-5 w-5" aria-hidden="true" /> Search saved. View alerts
        </Link>
      ) : (
        <button type="button" className="listing-save-search" onClick={saveThisSearch} disabled={saveState.status === "saving"}>
          <Bell className="h-5 w-5" aria-hidden="true" />
          {saveState.status === "saving" ? "Saving..." : saveState.status === "error" && saveState.key === saveKey ? "Could not save. Try again" : "Save search"}
        </button>
      )}
    </>
  );
}
