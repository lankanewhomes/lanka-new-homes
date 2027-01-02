"use client";

import Image from "next/image";
import { AlsoLike } from "@/components/featured/also-like";
import { isPlanSoldOut, statusBadgeClass } from "@/lib/status-badge";
import { recordFeaturedLead, trackFeatured } from "@/components/featured/featured-track";
import { isInternalBrowser } from "@/lib/internal-traffic";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import dynamic from "next/dynamic";
import { AccountMenu } from "@/components/auth/account-menu";
import { MobileBuildingIcon, MobileCompanyIcon, MobileHomeIcon, MobileLandIcon } from "@/components/marketplace/nav-icons";
import { IconBrandFacebook, IconBrandInstagram, IconBrandLinkedin, IconBrandTiktok, IconChevronRight as TablerChevronRight, IconMenu2, IconSearch, IconX as TablerX } from "@tabler/icons-react";
import { useSavedListing } from "@/lib/use-saved-listing";
import { useSavedDeveloper } from "@/lib/use-saved-developer";
import { parseNaturalSearch } from "@/lib/natural-search";
import { MobileSearchOverlay, SearchQuickChips } from "@/components/marketplace/mobile-search-overlay";
import { SearchFeaturedStrip, readFeaturedSuggestions, useDefaultFeatured, type FeaturedSuggestion } from "@/components/featured/search-featured";
import { MEGA_MENUS, NavMegaPanel, type MegaTile } from "@/components/marketplace/mega-menu";
import { getLandingPage, getStoredUtmParams, getTrafficSource, trackEvent } from "@/lib/ga4";
import { newMetaEventId } from "@/lib/metaPixel";
import { hasPremiumStyleBadge, isPaidPackageTier } from "@/lib/packages";
import { FEATURED_LABEL, FEATURED_TOOLTIP, VERIFIED_DEVELOPER_LABEL, VERIFIED_DEVELOPER_TOOLTIP } from "@/lib/developer-badges";
import { getSessionId } from "@/components/marketplace/view-tracker";
import { logListingInteraction } from "@/lib/log-interaction";
import {
  ApartmentIcon,
  AreaIcon,
  BathIcon,
  BedIcon,
  BlueprintIcon,
  BoltIcon,
  BuildingIcon,
  CarIcon,
  ClockIcon,
  ConstructionIcon,
  DropletIcon,
  FloorsIcon,
  GiftIcon,
  LandmarkIcon,
  PinIcon,
  PriceTagIcon,
  RoadIcon,
  RulerIcon,
  ShieldIcon,
  StatusHouseIcon,
} from "@/components/icons/stat-icons";
import { Fragment, FormEvent, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import {
  Activity,
  ArrowUpRight,
  Bath,
  BedDouble,
  Bell,
  Bike,
  Bird,
  ArrowRight,
  Droplets,
  Flame,
  Footprints,
  Leaf,
  Mountain,
  PawPrint,
  Sprout,
  Sun,
  Sunset,
  Tent,
  Building,
  Building2,
  Camera,
  Car,
  Check,
  ChevronLeft,
  ScrollText,
  Wrench,
  ChevronDown,
  ChevronRight,
  CircleDollarSign,
  Clock3,
  Dumbbell,
  Heart,
  HeartPulse,
  Hammer,
  HousePlus,
  Landmark,
  Compass,
  Construction,
  Droplet,
  FileText,
  Gift,
  Layers,
  LayoutGrid,
  LayoutPanelLeft,
  Map as MapIcon,
  MapPinned,
  MapPin,
  Navigation,
  Route,
  Briefcase,
  RotateCw,
  Ruler,
  Search,
  Share2,
  ShieldCheck,
  Square,
  Star,
  SlidersHorizontal,
  Trees,
  ClipboardList,
  Users,
  UtensilsCrossed,
  Video,
  Waves,
  X,
  Zap,
  MessageCircle,
  Paintbrush,
  Sofa,
  Accessibility,
  Plug,
  Wallet,
  Sparkles,
  House,
  Umbrella,
  Scissors,
  Armchair,
  DoorOpen,
  Globe,
  Trash2,
  Bug,
  WashingMachine,
  Lightbulb,
  Phone,
  CookingPot,
  Snowflake,
  Eye,
  MoveDiagonal,
  Banknote,
  KeyRound,
  CarFront,
  Hotel,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { SiteLanguage, useLanguage } from "@/components/layout/language-provider";
import { compactLkr, formatLkr, formatMoney, formatOfficeHours, splitSentences, stripSqFt, withSqFt } from "@/lib/format";

/** Payment packages shown before the "View more" toggle on a pricing card. */
const PACKAGES_SHOWN = 3;
import { planTitleWithFloor } from "@/lib/floor-plan-title";
import { Amenity, Article, Developer, FloorPlan, Lead, Location, NearbyPlace, Project } from "@/types";
import { localizedProjectCopy, useListingT } from "@/lib/i18n/use-listing-t";
import { floorPlanSummarySentence } from "@/lib/i18n/floor-plan-sentence";
import { listingWhatsAppHref, toWhatsAppNumber, whatsappChatHref } from "@/lib/whatsapp";
import { buildInternationalPhone, DEFAULT_PHONE_COUNTRY, isPlausiblePhone } from "@/lib/phone";
import { PhoneField, type PhoneValue } from "@/components/marketplace/phone-field";
import { UpdatesOptIn, wantsWhatsAppUpdates } from "@/components/marketplace/updates-optin";
import { openWhatsAppCapture } from "@/components/marketplace/whatsapp-capture";
import { groupNearbyPlaces } from "@/lib/nearby-places";
import { sortConstructionUpdates } from "@/lib/construction-updates";
import type { MapArea, MapPlace } from "@/components/marketplace/map-pane";

// Every project/land page's Map tab (owner, 2026-09-23) — same free MapLibre/OpenFreeMap map
// already used on the neighbourhood and search pages, in place of the locked Google Maps embed.
const LazyApartmentExplorer = dynamic(() => import("@/components/marketplace/apartment-explorer").then((mod) => mod.ApartmentExplorer), { ssr: false });
// Listings that have an Apartment Explorer (the developer's own live clickable building view, embedded): project slug -> its URL.
const APARTMENT_EXPLORERS: Record<string, string> = {
  "bay-one-residences-colombo": "https://icclk.com/bayone/public/bay-one",
};

const LazyMapPane = dynamic(() => import("@/components/marketplace/map-pane").then((mod) => mod.MapPane), {
  ssr: false,
  loading: () => <div className="listing-map-loading" aria-hidden="true">Loading map…</div>,
});

// Other words a developer may use for the same amenity photo.
const AMENITY_IMAGE_HINTS: Record<string, string[]> = {
  "Children's Area": ["kids play", "play area", "children"],
  "Mini Cinema": ["cinema"],
  "Kids Pool": ["kids pool", "children's pool"],
  "Meditation Garden": ["meditation"],
  "Roof Terrace": ["rooftop terrace", "roof terrace"],
};

const amenityIcons: Record<string, React.ComponentType<{ className?: string }>> = {
  Pool: Waves,
  Gym: Dumbbell,
  Rooftop: Building2,
  Parking: Car,
  Security: ShieldCheck,
  CCTV: Camera,
  Garden: Trees,
  "Children's Area": Bell,
  Clubhouse: Landmark,
  "EV Charging": Zap,
  Concierge: Bell,
  "Infinity Pool": Waves,
  "Games Room": LayoutGrid,
  "Sky Lounge": Building2,
  "Retail Mall": Building,
  Hotel: HousePlus,
  "Padel Court": Activity,
  "Basketball Court": Activity,
  "Squash Courts": Activity,
  Spa: Leaf,
  "Rooftop Restaurant": Building2,
  "Rooftop Bar": Building2,
  "Rooftop Infinity Pool": Waves,
  Restaurant: Building2,
  Bar: Building2,
  Lounge: Building2,
  Library: Building2,
  "Pilates Studio": Leaf,
  "Hydrotherapy Space": Waves,
  "Badminton Court": Activity,
  "Indoor Cricket": Activity,
  "Jogging Track": Footprints,
  "Cycling Paths": Bike,
  "Hiking Trail": Mountain,
  "Rock Climbing": Mountain,
  "Outdoor Gym": Dumbbell,
  "Yoga Deck": Leaf,
  "Meditation Garden": Leaf,
  Terraces: Trees,
  "Cold Plunge": Waves,
  "Valet Service": Bell,
  "Private Plunge Pool": Waves,
  "Beach Club": Umbrella,
  "Water Sports": Waves,
  Salon: Scissors,
  "Forest Dining": UtensilsCrossed,
  "Golf Club Membership": Trees,
  "Boat & Seaplane Access": Waves,
  "Butler Service": Bell,
  "Golf Cart Access": Car,
  "Ayurveda & Wellness": Leaf,
  "Yoga & Meditation Area": Leaf,
  "Kids Pool": Waves,
  "Poolside Lounge": Users,
  "Sunset Deck": Sunset,
  "Roof Terrace": Sun,
  "Shared Office": Briefcase,
  "Reception & Lobby": Users,
  "Boutique Shops": Building2,
  "Waste Disposal": Trash2,
  Elevators: Building2,
  "Hot Water System": Droplets,
  "Power Backup": Zap,
  "Fire Detection & Safety": Flame,
  "Centralized Gas Supply": Flame,
  "Sewage Treatment Plant": Droplets,
  "Rainwater Harvesting": Droplets,
  "Uninterrupted Water Supply": Droplets,
  "Intercom": Users,
  "Water Storage Tank": Droplets,
  "Perimeter Wall": ShieldCheck,
  "Lightning Protection": Zap,
  "Maintenance Staff": Users,
  "Mail Boxes": Building2,
  "Changing Rooms": Users,
  "Tennis Court": Activity,
  "Housekeeping Service": Bell,
  "ATM": Building2,
  "Car Wash Bay": Car,
  "Private Beach Access": Umbrella,
  "Outdoor Dining Area": UtensilsCrossed,
  "Storage Units": Layers,
  "Leisure Wing": Building2,
  "Daycare / Crèche": Users,
  "Golf Course": Trees,
  "Yacht Harbour Access": Waves,
  "Driver's Rest Room": Car,
  "Smart Home System": Zap,
  "Robot Delivery Service": Bell,
  "Rooftop Reading Garden": Trees,
  "High-Speed Internet": Zap,
  "Wheelchair Access": Users,
  "Solar Power": Sun,
  "BBQ Area": Flame,
  "Picnic Area": Trees,
  "Camping Area": Tent,
  "Bird Watching": Bird,
  "Rock Waterfall & Pond": Droplets,
  "Vegetable Patch": Sprout,
  "Compost System": Sprout,
  "Solar-Powered Lighting": Sun,
  "Multifunctional Room": LayoutGrid,
  "Mini Mart": Building,
  "Pet Friendly": PawPrint,
  "Resident Lounge": Users,
  "Utility Area": Layers,
  "Outdoor Kitchen": UtensilsCrossed,
  "Gated Community": ShieldCheck,
  "Sauna": Flame,
  "Steam Room": Droplets,
  "Jacuzzi": Waves,
  "Mini Cinema": Camera,
  "Pickleball Court": Activity,
  "Function Room": Users,
  "Meeting Room": Users,
  "Karaoke Room": Users,
  "Pavilion": Landmark,
  "Leisure Deck": Sun,
  "Walking Track": Footprints,
  "Pebble Walk": Footprints,
  "Viewing Lookout": Mountain,
  "Laundry Service": Layers,
  "Cafe": UtensilsCrossed,
  "Outdoor Multipurpose Court": Activity,
  "Ambalama Gathering Space": Users,
  Beachfront: Waves,
  "Sea View": Waves,
  "Lake View": Waves,
};

function renderEntityLink(name: string, slug: string | undefined, basePath: string, className?: string) {
  if (!slug) {
    return <span className={className}>{name}</span>;
  }

  return <Link href={`${basePath}/${slug}`} className={className}>{name}</Link>;
}

function FacebookIcon({ className }: { className?: string }) {
  return <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true"><path d="M22 12a10 10 0 1 0-11.6 9.9v-7H8v-2.9h2.4V9.8c0-2.4 1.4-3.7 3.6-3.7 1 0 2.1.2 2.1.2v2.3h-1.2c-1.2 0-1.6.7-1.6 1.5v1.8h2.7l-.4 2.9h-2.3v7A10 10 0 0 0 22 12Z" /></svg>;
}

function InstagramIcon({ className }: { className?: string }) {
  return <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" /></svg>;
}

function WhatsappIcon({ className }: { className?: string }) {
  return <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15L2 22l5.2-1.4A10 10 0 1 0 12 2Zm5.6 14.3c-.2.6-1.3 1.2-1.8 1.3-.5.1-1 .1-3.5-1s-4.1-3.4-4.2-3.5c-.1-.2-1-1.3-1-2.5s.6-1.8.9-2.1c.2-.2.5-.3.7-.3h.5c.2 0 .4 0 .6.5.2.5.7 1.7.7 1.8.1.2.1.3 0 .5-.1.2-.1.3-.3.5l-.4.5c-.1.2-.3.3-.1.6.2.3.9 1.4 1.9 2.3 1.3 1.1 2.3 1.5 2.6 1.6.3.1.5.1.7-.1.2-.2.8-.9 1-1.2.2-.3.4-.2.7-.1.3.1 1.7.8 2 1 .3.1.5.2.6.3.1.2.1.7-.1 1.3Z" /></svg>;
}

function YoutubeIcon({ className }: { className?: string }) {
  return <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="2" y="5" width="20" height="14" rx="4" /><path d="m10 9 5 3-5 3Z" fill="currentColor" stroke="currentColor" strokeLinejoin="round" /></svg>;
}

function TiktokIcon({ className }: { className?: string }) {
  return <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true"><path d="M16.6 5.8a4.3 4.3 0 0 1-3-4.3h-3.2v14.6a2.6 2.6 0 1 1-2.6-2.6c.2 0 .5 0 .7.1V10.4a5.9 5.9 0 0 0-.7 0A5.9 5.9 0 1 0 13.6 16V9.2a7.4 7.4 0 0 0 4.3 1.4V7.4a4.3 4.3 0 0 1-1.3-1.6Z" /></svg>;
}

function LinkedinIcon({ className }: { className?: string }) {
  return <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true"><path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5ZM3 9h4v12H3V9Zm7 0h3.8v1.7h.05c.53-1 1.83-2.05 3.77-2.05 4.03 0 4.78 2.66 4.78 6.11V21h-4v-5.3c0-1.27-.02-2.9-1.77-2.9-1.77 0-2.04 1.38-2.04 2.8V21h-4V9Z" /></svg>;
}

function TwitterIcon({ className }: { className?: string }) {
  return <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true"><path d="M18.9 2H22l-7.6 8.7L23 22h-6.8l-5.3-6.9L4.9 22H1.8l8.1-9.3L1 2h7l4.8 6.3L18.9 2Zm-1.2 18h1.9L7.4 4H5.4l12.3 16Z" /></svg>;
}

export const SOCIAL_ICON: Record<string, React.ComponentType<{ className?: string }>> = {
  facebook: FacebookIcon,
  instagram: InstagramIcon,
  whatsapp: WhatsappIcon,
  youtube: YoutubeIcon,
  tiktok: TiktokIcon,
  linkedin: LinkedinIcon,
  twitter: TwitterIcon,
};

// Admin/developer-pasted video fields accept a plain YouTube/Vimeo watch
// link ("or upload a video file... paste its URL here") — neither of those
// play in an <iframe> as-is, only their dedicated embed URL does.
function toEmbeddableVideoUrl(url: string): string {
  const youtubeWatch = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([\w-]+)/);
  if (youtubeWatch) return `https://www.youtube.com/embed/${youtubeWatch[1]}`;

  const vimeo = url.match(/vimeo\.com\/(\d+)/);
  if (vimeo) return `https://player.vimeo.com/video/${vimeo[1]}`;

  return url;
}

function isDirectVideoFile(url: string): boolean {
  return /\.(mp4|webm|mov)(\?|$)/i.test(url) || url.startsWith("blob:");
}

function hasDisplayValue(value: unknown) {
  if (value === null || value === undefined) {
    return false;
  }

  if (typeof value === "string") {
    return value.trim().length > 0;
  }

  if (typeof value === "number") {
    return Number.isFinite(value) && value > 0;
  }

  return true;
}

function isHotDealActive(project: Project) {
  return Boolean(project.hotDeal?.enabled && hasDisplayValue(project.hotDeal?.title));
}

// "Move in 2022" on a building finished years ago is noise, not a selling
// point — the badge only makes sense for a move-in date a buyer can still
// plan around: this year onward. Past years show nothing (the year is still
// in the fact sheet as "Move-in year"). Asked for on 2026-09-07.
export function isUpcomingMoveIn(project: Pick<Project, "completionYear">) {
  return project.completionYear >= new Date().getFullYear();
}

// Developers quote short distances in metres ("10 m to Marine Drive"), and
// distanceKm stores that as 0.01 — show it back as metres rather than
// "0.01 km".
function formatDistanceKm(distanceKm: number) {
  if (distanceKm < 1) return `${Math.round(distanceKm * 1000)} m`;
  return `${distanceKm} km`;
}

function hasQuickMoveIn(project: Project) {
  return project.floorPlans.some((plan) => plan.quickMoveIn);
}

// Fire-and-forget: logs a raw Analytics event server-side (Payload) and
// mirrors it to GA4 client-side. Used by the brochure-download button and
// the tel: phone links — never awaited, never blocks the actual action
// (opening the brochure, dialing the number).
// "Unit A · 3 bed · 1,300 SqFt" — how a plan is named on a lead and in the
// developer's alert. Only facts the plan carries; missing ones drop out.
function describeFloorPlanForLead(plan: FloorPlan): string {
  return [
    plan.planName,
    plan.bedrooms > 0 ? `${plan.bedrooms} bed` : "",
    plan.floorAreaSqFt > 0 ? `${plan.floorAreaSqFt.toLocaleString("en-US")} SqFt` : "",
  ].filter(Boolean).join(" · ");
}

function logListingEvent(endpoint: string, ga4EventName: string, projectSlug: string, listingName: string, developerSlug?: string) {
  if (isInternalBrowser()) return; // the owner's own clicks are never counted
  const sessionId = getSessionId();
  const trafficSource = getTrafficSource();
  fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ projectSlug, sessionId, trafficSource, utm: getStoredUtmParams() }),
    keepalive: true,
  }).catch(() => {});
  trackEvent(ga4EventName, { listing_id: projectSlug, listing_name: listingName, ...(developerSlug ? { developer_slug: developerSlug } : {}) });
}


// Every WhatsApp button on a listing asks for the buyer's name and number first (whatsapp-capture.tsx), then opens WhatsApp.
// The href stays on the link, so a new-tab click, a long press or a browser without scripts still reaches the developer.
/** "Location, City" for the contact windows, without repeating the city when the location already names it. */
function listingAddress(project: Project): string {
  return project.city && !project.location?.toLowerCase().includes(project.city.toLowerCase()) ? [project.location, project.city].filter(Boolean).join(", ") : (project.location || project.city || "");
}

function captureWhatsAppClick(event: { metaKey: boolean; ctrlKey: boolean; shiftKey: boolean; button: number; preventDefault: () => void }, href: string | null, project: Project, planName?: string) {
  if (!href || event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) return;
  event.preventDefault();
  openWhatsAppCapture({ href, projectSlug: project.slug, projectName: project.name, location: listingAddress(project), developerSlug: project.developerSlug, heroImage: project.heroImage, planName });
}

export function StatusBadge({ status }: { status: string }) {
  return <span className="rounded-sm border border-stone-300 bg-white px-2 py-1 text-xs font-medium text-stone-700">{status}</span>;
}

export function SaveButton({ projectSlug }: { projectSlug: string }) {
  const { saved, toggle } = useSavedListing(projectSlug);
  return (
    <Button variant="outline" className="rounded-sm" onClick={toggle}>
      <Heart className={`mr-2 h-4 w-4 ${saved ? "fill-current text-[#d94f4f]" : ""}`} />
      {saved ? "Saved" : "Save"}
    </Button>
  );
}

export function ShareButton() {
  return (
    <Button variant="outline" className="rounded-sm">
      <Share2 className="mr-2 h-4 w-4" /> Share
    </Button>
  );
}

export function Breadcrumbs({ items }: { items: { label: string; href?: string }[] }) {
  return (
    <div className="flex flex-wrap items-center gap-2 text-sm text-stone-600">
      {items.map((item, idx) => (
        <div key={item.label} className="flex items-center gap-2">
          {item.href ? <Link href={item.href}>{item.label}</Link> : <span>{item.label}</span>}
          {idx < items.length - 1 && <ChevronRight className="h-3.5 w-3.5" />}
        </div>
      ))}
    </div>
  );
}

export function SearchSuggestions() {
  return (
    <div className="grid gap-2 border border-stone-200 bg-white p-3 text-sm text-stone-700">
      <p>Popular: Colombo 03, Rajagiriya, Kandy</p>
      <p>Recent: Now Selling 2 Bedrooms</p>
    </div>
  );
}

export function SearchBar() {
  return (
    <div className="grid gap-2 md:grid-cols-5">
      <input className="border border-stone-300 px-3 py-2 text-sm" placeholder="Location" />
      <input className="border border-stone-300 px-3 py-2 text-sm" placeholder="Price" />
      <input className="border border-stone-300 px-3 py-2 text-sm" placeholder="Bedrooms" />
      <input className="border border-stone-300 px-3 py-2 text-sm" placeholder="Project Status" />
      <Button className="rounded-sm bg-stone-900 text-white"><Search className="mr-2 h-4 w-4" />Search</Button>
    </div>
  );
}

export function FilterChip({ label }: { label: string }) {
  return <button className="rounded-sm border border-stone-300 px-3 py-1 text-xs">{label}</button>;
}

export function FilterBar() {
  const filters = ["Location", "District", "Price", "Bedrooms", "Bathrooms", "Floor Area", "Completion Year", "Project Status", "Developer", "Amenities"];
  return <div className="flex flex-wrap gap-2">{filters.map((f) => <FilterChip key={f} label={f} />)}</div>;
}

export function FilterDrawer() {
  return <div className="border border-stone-200 bg-stone-50 p-3 text-sm">Mobile Filters Drawer Placeholder</div>;
}

export function MapMarker({ label, selected = false }: { label: string; selected?: boolean }) {
  return <span className={`inline-flex rounded-sm border px-2 py-1 text-xs ${selected ? "border-stone-900 bg-stone-900 text-white" : "border-stone-300 bg-white"}`}>{label}</span>;
}

export function MapPlaceholder() {
  return (
    <div className="relative min-h-130 border border-stone-200 bg-[linear-gradient(125deg,#f5f5f4,#e7e5e4)] p-4">
      <div className="absolute left-8 top-8"><MapMarker label="Rs. 48M" selected /></div>
      <div className="absolute left-36 top-36"><MapMarker label="Rs. 35M" /></div>
      <div className="absolute right-24 top-24"><MapMarker label="Rs. 27M" /></div>
      <div className="absolute right-44 bottom-24"><MapMarker label="Rs. 22.5M" /></div>
      <div className="absolute right-4 top-4 space-y-2">
        <button className="block border bg-white px-2 py-1 text-xs">+</button>
        <button className="block border bg-white px-2 py-1 text-xs">-</button>
      </div>
      <div className="absolute bottom-4 left-4 rounded-sm border border-stone-300 bg-white px-2 py-1 text-xs">Cluster: 2 projects</div>
    </div>
  );
}

export function ProjectCard({ project }: { project: Project }) {
  return (
    <article className="grid gap-3 border border-stone-200 bg-white p-3">
      <Image src={project.heroImage} alt={`${project.name} in ${project.location}`} width={900} height={500} className="h-48 w-full object-cover" />
      <div className="space-y-1">
        <h3 className="text-lg font-semibold text-stone-900">{project.name}</h3>
        <p className="text-sm text-stone-600">{project.developerName} • {project.location}</p>
        <p className="text-sm text-stone-700">From {formatLkr(project.startingPriceLkr)} • {project.bedrooms} Beds • {project.floorAreaRange}</p>
      </div>
      <div className="flex items-center justify-between">
        <StatusBadge status={project.status} />
        <Link className="text-sm font-medium text-stone-900" href={`/projects/${project.slug}`}>View Project</Link>
      </div>
    </article>
  );
}

export function FeaturedProject({ project }: { project: Project }) {
  return (
    <article className="grid gap-4 border border-stone-200 bg-white p-4 md:grid-cols-2">
      <Image src={project.heroImage} alt={`${project.name} in ${project.location}`} width={1200} height={700} className="h-64 w-full object-cover md:h-full" />
      <div className="space-y-3">
        <StatusBadge status={project.status} />
        <h3 className="text-2xl font-semibold text-stone-900">{project.name}</h3>
        <p className="text-sm text-stone-600">{project.developerName} • {project.location}</p>
        <p className="text-sm leading-relaxed text-stone-700">{project.summary}</p>
        <div className="grid grid-cols-2 gap-2 text-sm text-stone-800">
          <span>From {formatLkr(project.startingPriceLkr)}</span>
          <span>{project.bedrooms} Bedrooms</span>
          <span>{project.floorAreaRange}</span>
          <span>Completion {project.completionYear}</span>
        </div>
        <Link href={`/projects/${project.slug}`} className="inline-flex border border-stone-900 px-4 py-2 text-sm font-medium text-stone-900">Explore Project</Link>
      </div>
    </article>
  );
}

export function ProjectListItem({ project }: { project: Project }) {
  return (
    <article className="grid gap-3 border border-stone-200 bg-white p-3 md:grid-cols-[280px_1fr]">
      <Image src={project.heroImage} alt={`${project.name} in ${project.location}`} width={600} height={350} className="h-44 w-full object-cover" />
      <div className="space-y-2">
        <div className="flex flex-wrap items-center gap-2 justify-between">
          <h3 className="text-xl font-semibold">{project.name}</h3>
          <StatusBadge status={project.status} />
        </div>
        <p className="text-sm text-stone-600">
          {project.developerName}
          {(project.coDevelopers ?? []).filter((entry) => entry.name).map((entry) => `, ${entry.name}`).join("")}
          {" "}• {project.location}
        </p>
        {(project.isFeatured || project.isMoveInNow || hasQuickMoveIn(project)) ? (
          <div className="home-card-badge-row" aria-label="Listing badges">
            {project.isMoveInNow ? <span className="badge-move-in-now">Move-In Now</span> : null}
            {hasQuickMoveIn(project) ? <span className="badge-quick-move-in">Quick Move-In</span> : null}
            {project.isFeatured ? <span className="badge-featured">Featured</span> : null}
          </div>
        ) : null}
        <p className="text-sm text-stone-700">{project.summary}</p>
        <div className="grid grid-cols-2 gap-2 text-sm text-stone-800 md:grid-cols-4">
          <span>From {formatLkr(project.startingPriceLkr)}</span>
          <span>{project.priceRange}</span>
          <span>{project.bedrooms} Beds</span>
          <span>{project.floorAreaRange}</span>
          {hasDisplayValue(project.ownership) ? <span>{project.ownership}</span> : null}
        </div>
        <div className="flex gap-2">
          <SaveButton projectSlug={project.slug} />
          <Link href={`/projects/${project.slug}`} className="inline-flex items-center border border-stone-900 px-3 py-2 text-sm">View project</Link>
        </div>
      </div>
    </article>
  );
}

// Swipe-to-navigate for the photo lightbox's media wrap (mobile touch
// only — desktop keeps using the arrow buttons). Tracks the touch start
// position in a ref rather than state, since it never needs to trigger a
// re-render; a horizontal drag past SWIPE_THRESHOLD_PX fires the matching
// prev/next callback, same as clicking an arrow would.
const SWIPE_THRESHOLD_PX = 50;

function useSwipeNavigation(onPrev: () => void, onNext: () => void) {
  const touchStartX = useRef<number | null>(null);

  return {
    onTouchStart: (event: React.TouchEvent) => {
      touchStartX.current = event.touches[0]?.clientX ?? null;
    },
    onTouchEnd: (event: React.TouchEvent) => {
      if (touchStartX.current === null) return;
      const endX = event.changedTouches[0]?.clientX ?? touchStartX.current;
      const delta = endX - touchStartX.current;
      touchStartX.current = null;
      if (Math.abs(delta) < SWIPE_THRESHOLD_PX) return;
      if (delta > 0) onPrev();
      else onNext();
    },
  };
}

// Stand-in for a floor plan that has no drawing yet (owner, 2026-09-21): a light
// blueprint sketch with "Floor plan coming soon" — never the building's photo.
// "hero" fills a plan page's media frame; "card" sits in a plan card's figure.
function FloorPlanPlaceholder({ variant }: { variant: "hero" | "card" }) {
  const { t } = useListingT();
  const label = t("Floor plan coming soon");
  return (
    <div className={variant === "hero" ? "listing-hero-plan-placeholder" : "plans-home-image plans-home-image-placeholder"} role="img" aria-label={label}>
      <svg className="floor-plan-placeholder-art" viewBox="0 0 320 200" fill="none" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect x="24" y="16" width="272" height="168" strokeWidth="3" />
        <path d="M150 16V96M150 124V184M24 110H60M92 110H150M150 110H210M244 110H296M210 110V150M210 178V184" strokeWidth="2" />
        <path d="M60 110a32 32 0 0 1 32-32M150 96a28 28 0 0 1 28 28M210 150a28 28 0 0 0 28 28" strokeWidth="1.25" />
        <path d="M58 16h40M196 16h50M24 60v34M296 70v40M120 184h60" strokeWidth="6" opacity="0.35" />
        <path d="M24 196h272M24 192v8M296 192v8" strokeWidth="1.25" />
      </svg>
      <span>{label}</span>
    </div>
  );
}

export function ProjectHero({
  project,
  titleOverride,
  heroImageOverride,
  floorPlan,
  showAmenitiesAndNeighborhoodNav = true,
  backHref,
  backLabel,
  plansHomesNavLabel = "Floor Plans",
  amenitiesNavLabel = "Amenities",
  sectionNavBase,
  statusLabelOverride,
  extraBadges = [],
  roadMapImages = [],
  blockPlanImages: blockPlanImagesProp = [],
  videoLinks = [],
  requestInfoVariant = "standard",
  whatsappHref = null,
  paidFeatured = false,
}: {
  /** The project is currently in an active paid Featured package: shows the Featured badge. */
  paidFeatured?: boolean;
  project: Project;
  titleOverride?: string;
  heroImageOverride?: string;
  floorPlan?: FloorPlan;
  showAmenitiesAndNeighborhoodNav?: boolean;
  backHref?: string;
  backLabel?: string;
  plansHomesNavLabel?: string;
  amenitiesNavLabel?: string;
  /** For pages that only render some of the sections (the all-floor-plans page):
   * the nav's Overview/Pricing/Key Features/Amenities/Neighborhood links point
   * at this page's sections instead of anchors that don't exist here. The
   * plans link stays a same-page anchor. */
  sectionNavBase?: string;
  /** Shows this instead of `project.status` in the status pill — for pages
   * (like land) that adapt their own data onto the Project shape and need
   * to display their real status value rather than the mapped one. */
  statusLabelOverride?: string;
  /** Extra small pills rendered alongside Move-In-Now/Featured/etc. — for
   * marketing trust badges (e.g. land's "Easy Payment Plan") that don't map
   * to any existing Project boolean flag. */
  // Plain strings render with the generic .badge-extra color; pass an
  // object with `kind` to get a per-category color (availability /
  // marketing / location) so the badge groups are visually distinct.
  extraBadges?: (string | { label: string; kind?: "availability" | "marketing" | "location" | "responder" | "verified" | "featured" | "contact-pricing" | "sold-out"; title?: string })[];
  /** Land-only media that doesn't fit the Project shape: multiple road map
   * images, multiple block plan images, and a list of video links (rather
   * than the single gallery-label-matched road map image / single embed
   * video that Project pages use). Ignored (default []) on Project pages. */
  roadMapImages?: { label: string; image: string }[];
  blockPlanImages?: { label: string; image: string }[];
  videoLinks?: { label: string; url: string }[];
  /** Forwarded to RequestInfoDialog — see its `variant` prop. */
  requestInfoVariant?: "standard" | "inquiry";
  /** wa.me link to the developer with a pre-filled opener (src/lib/whatsapp.ts
   * listingWhatsAppHref) — renders the green WhatsApp button beside
   * "Request info" on desktop and in the mobile bar. Null = no button. */
  whatsappHref?: string | null;
}) {
  const { saved: savedListing, toggle: toggleSaved } = useSavedListing(project.slug);
  // "Get updates" follows the project's developer (saved_developers), not
  // the listing itself — that's the table the weekly follower-digest cron
  // (src/lib/follower-digest.ts) actually reads to email price/floor-plan/
  // construction-update changes. Same table, same toggle the developer's
  // own profile page "Follow" button uses (use-saved-profile.ts).
  const { saved: followingDeveloper, toggle: toggleFollowDeveloper } = useSavedDeveloper(project.developerSlug);
  const hasKeyFeatures = normalizeUnitFeaturesForDisplay(project.unitFeatures).some((group) => group.items.length > 0);
  // Projects always show the Ownership & Services box (owner 2026-12-30); land only when it has data.
  const hasOwnershipServices = !project.isLand || normalizeUnitFeaturesForDisplay(project.ownershipServices).some((group) => group.items.length > 0);
  const hasCommercialAreas = (project.commercialAreas?.length ?? 0) > 0;
  const fallbackPhotoLabels = [
    "Exterior",
    "Living Room",
    "Bedroom",
    "Washroom",
    "Kitchen",
    "Dining Area",
    "Balcony",
    "Lobby",
    "Amenities",
    "Rooftop",
  ];

  const photoItems = heroImageOverride
    ? [
        {
          label: floorPlan?.image3d
            ? `${floorPlan.planName} — 2D Floor Plan`
            : floorPlan?.imageMetric
              ? `${floorPlan.planName} — Floor Plan (ft²)`
              : (floorPlan?.planName ?? "Floor Plan"),
          image: heroImageOverride,
        },
        // The same plan drawn in metres, when the developer publishes both.
        ...(floorPlan?.imageMetric ? [{ label: `${floorPlan.planName} — Floor Plan (m²)`, image: floorPlan.imageMetric }] : []),
        // A 3D render of the same plan, when the developer provides one —
        // becomes the next lightbox item so 2D/3D flip via the arrows.
        ...(floorPlan?.image3d ? [{ label: `${floorPlan.planName} — 3D View`, image: floorPlan.image3d }] : []),
        // Multi-storey units (Ground/First/Second floor, each its own real
        // drawing) get stored in planDocuments — there's no dedicated field
        // for "this unit spans N floors", so it's reused for that alongside
        // its original purpose (real downloadable PDFs, e.g. Oceana's ft²/m²
        // plan sheets). Only the image ones belong here, in the lightbox a
        // buyer actually browses; the PDF ones stay purely a Downloads link
        // in the fact sheet (floor-plan-facts.tsx applies the same test).
        ...(floorPlan?.planDocuments ?? [])
          .filter((doc) => /\.(jpe?g|png|webp|avif)(\?|$)/i.test(doc.url) && doc.url !== heroImageOverride && doc.url !== floorPlan?.imageMetric && doc.url !== floorPlan?.image3d)
          .map((doc) => ({ label: `${floorPlan?.planName ?? "Floor Plan"} — ${doc.label}`, image: doc.url })),
      ]
    : floorPlan
      // A plan page whose plan has no drawing shows no photos at all — never
      // the building's photos as a stand-in for the floor plan (owner, 2026-09-21).
      ? []
      : [
        { label: project.isLand ? "Land view" : "Exterior", image: project.heroImage },
        // heroImage is almost always also the first (or an early) gallery
        // photo — without this filter that same image shows twice in the
        // grid (once as the main photo via heroImage, once again as a side
        // thumbnail via gallery), while a genuinely different photo never
        // gets its slot.
        // Amenity, floor-plan, road-map and block-plan images live in their
        // own bucket folders (projects/<slug>/amenities|floor-plans|road-map|
        // block-plan/…) and are picked up by the Amenities / Floor Plans
        // sections and the Map / Block Plan pills by label — they aren't
        // property photos, so they stay out of the hero grid and lightbox.
        ...project.gallery
          .filter((item) => item.image !== project.heroImage && !/\/(amenities|floor-plans|road-map|block-plan)\//.test(item.image))
          .map((item, index) => ({
            ...item,
            // Owner, 2026-10-01: land photos were labelled Bedroom / Washroom /
            // Kitchen… — land listings get land-appropriate fallbacks instead.
            label: item.label?.trim() || (project.isLand ? `Land photo ${index + 1}` : fallbackPhotoLabels[index % fallbackPhotoLabels.length]),
          })),
      ];
  const [photoIndex, setPhotoIndex] = useState(0);

  const usingExtraVideos = !project.videos?.length && videoLinks.length > 0;
  const videoItems: { label: string; url: string }[] = usingExtraVideos
    ? videoLinks
    : (project.videos ?? []).filter((video) => video.embedUrl).map((video, index) => ({ label: video.label || `Video ${index + 1}`, url: video.embedUrl! }));
  const videoCount = videoItems.length;
  const [videoIndex, setVideoIndex] = useState(0);
  const activeVideo = videoItems[Math.max(0, Math.min(videoIndex, videoItems.length - 1))];
  const handlePrevVideo = () => setVideoIndex((index) => (index - 1 + videoItems.length) % videoItems.length);
  const handleNextVideo = () => setVideoIndex((index) => (index + 1) % videoItems.length);
  const virtualTourCount = project.virtualTours?.length ?? 0;
  const { t } = useListingT();
  const hasMap = project.coordinates?.lat != null && project.coordinates?.lng != null;
  // The free, editable MapLibre/OpenFreeMap map in place of the locked Google Maps embed below
  // (owner, 2026-09-23 — trialled on C'est la Vie first, approved for every project/land page).
  const useCustomMap = hasMap;
  // Real coordinates on the project's own `nearby` list — most don't have any yet (the field only
  // gained lat/lng today), so this is usually empty until a listing's nearby places get geocoded.
  const mapNearbyPlaces: MapPlace[] = (project.nearby ?? [])
    .filter((place): place is typeof place & { lat: number; lng: number } => typeof place.lat === "number" && typeof place.lng === "number")
    .map((place) => ({ name: place.name, category: place.category, lat: place.lat, lng: place.lng }));
  // Centred on the project's own exact point, not a fuzzy guess — see the "no label" note on
  // MapPane's area marker for why this is an "immediate vicinity" indicator, not uncertainty.
  const mapArea: MapArea | undefined = hasMap ? { lat: project.coordinates!.lat, lng: project.coordinates!.lng, radiusKm: 1.5, label: "" } : undefined;
  const hasInteractiveMap = Boolean(project.interactiveMapUrl);
  // Floor plan count for the hero pill: prefer a gallery photo explicitly
  // labeled as a block/site/floor plan, otherwise count the project's own
  // Floor Plans data. The pill jumps to the "Floor Plans" section below
  // rather than opening the lightbox — that section is the real browsing UI.
  const hasGalleryFloorPlanImage = project.gallery.some((item) => /block\s*plan|site\s*plan|floor\s*plan/i.test(item.label));
  const floorPlanCount = project.floorPlans.length > 0 ? project.floorPlans.length : (hasGalleryFloorPlanImage ? 1 : 0);
  const hasBlockPlan = floorPlanCount > 0;
  // Road Map is normally a single uploaded gallery image (like Floor Plan),
  // matched by label — but land pages pass roadMapImages directly since they
  // support several road map uploads, not just one.
  const roadMapImage = project.gallery.find((item) => /road\s*map/i.test(item.label))?.image;
  const roadMapItems = roadMapImages.length > 0 ? roadMapImages : (roadMapImage ? [{ label: "Road Map", image: roadMapImage }] : []);
  const hasRoadMap = roadMapItems.length > 0;
  // Block Plan pill/lightbox — same auto-derive-from-gallery convention as
  // Road Map above. This was previously prop-only, and since no caller ever
  // passed it, the Block Plan pill never actually appeared anywhere on the
  // live site even when a project had a "Block Plan" gallery photo.
  const blockPlanImage = project.gallery.find((item) => /block\s*plan/i.test(item.label))?.image;
  const blockPlanImages = blockPlanImagesProp.length > 0 ? blockPlanImagesProp : (blockPlanImage ? [{ label: "Block Plan", image: blockPlanImage }] : []);
  const hasBlockPlanImages = blockPlanImages.length > 0;
  // Street View has no coverage on most Sri Lankan roads — when there's
  // none at these exact coordinates the embed silently falls back to a
  // zoomed-out world map instead of hiding itself. coordinates.streetViewAvailable
  // is a manual flag (no live API check wired up, see shared-fields.ts'
  // own comment on it) set to false once that's been confirmed on a given
  // listing; defaults to true so nothing regresses for anything not yet checked.
  const hasStreetView = hasMap && project.coordinates.streetViewAvailable !== false;

  const [roadMapIndex, setRoadMapIndex] = useState(0);
  const [blockPlanIndex, setBlockPlanIndex] = useState(0);
  const activeRoadMapItem = roadMapItems[Math.max(0, Math.min(roadMapIndex, roadMapItems.length - 1))];
  const activeBlockPlanItem = blockPlanImages[Math.max(0, Math.min(blockPlanIndex, blockPlanImages.length - 1))];

  // Photos/Videos/Map/Road Map/Street View/Block Plan/Floor Plan all open
  // the lightbox (see the pills below); only these two swap the hero's own
  // inline media surface.
  const availableMedia = useMemo(() => {
    const tabs: Array<"interactiveMap" | "virtualTours"> = [];
    if (hasInteractiveMap) tabs.push("interactiveMap");
    if (virtualTourCount > 0) tabs.push("virtualTours");
    return tabs;
  }, [hasInteractiveMap, virtualTourCount]);

  const [activeMedia, setActiveMedia] = useState<"interactiveMap" | "virtualTours" | null>(null);
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);
  const apartmentExplorerUrl = !heroImageOverride && !floorPlan ? APARTMENT_EXPLORERS[project.slug] : undefined;
  const hasApartmentExplorer = Boolean(apartmentExplorerUrl);
  useEffect(() => {
    if (!isLightboxOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsLightboxOpen(false);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isLightboxOpen]);
  const [lightboxView, setLightboxView] = useState<"photos" | "videos" | "explorer" | "map" | "roadMap" | "blockPlan" | "streetView" | "view360" | "interactiveMap" | "virtualTours">("photos");
  const [tourIndex, setTourIndex] = useState(0);
  const [activeSection, setActiveSection] = useState("overview");
  const [requestInfoOpen, setRequestInfoOpen] = useState(false);
  // The brochure pill opens the same dialog as "Request info", just with
  // brochure-specific copy — everything else about the dialog is shared.
  const [requestInfoDialogVariant, setRequestInfoDialogVariant] = useState<"standard" | "inquiry" | "brochure">(requestInfoVariant);
  const openRequestInfo = () => {
    setRequestInfoDialogVariant(requestInfoVariant);
    setRequestInfoOpen(true);
  };
  const openBrochureRequest = () => {
    setRequestInfoDialogVariant("brochure");
    setRequestInfoOpen(true);
  };
  const titlePanelRef = useRef<HTMLDivElement>(null);
  const [scrolledPastTitle, setScrolledPastTitle] = useState(false);
  // Test switch (owner, 2026-11-25): the new "See 1 special offer available"
  // box shows only when the URL has ?offerbox=1; everyone else still sees the
  // existing Hot Deal banner until the owner approves the new design.
  const offerBoxTest = useSyncExternalStore(
    () => () => {},
    () => new URLSearchParams(window.location.search).get("offerbox") === "1",
    () => false,
  );

  useEffect(() => {
    if (activeMedia && !availableMedia.includes(activeMedia)) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setActiveMedia(null);
    }
  }, [activeMedia, availableMedia]);

  // Mobile-only: the top action bar (Get updates / Request info) is fixed,
  // not sticky — it's rendered inside .listing-hero, a short section, and
  // position: sticky is bounded by its nearest containing block, so it
  // would scroll away with that section instead of staying pinned through
  // the rest of the page. Gate its visibility on having scrolled past the
  // title instead, so it doesn't overlap the site header at the top of the
  // page before that. The same flag gates the desktop floating quick-jump
  // bar: at the top of the page it sat right on top of the hero's own pill
  // row and the title line (the two rows of pills visibly touched), and it
  // duplicates that row anyway until the hero has scrolled away. The mobile
  // bottom tab bar ignores the flag — it's a fixed nav with nothing under it.
  useEffect(() => {
    const target = titlePanelRef.current;
    if (!target) return;
    const observer = new IntersectionObserver(([entry]) => setScrolledPastTitle(!entry.isIntersecting), { threshold: 0 });
    observer.observe(target);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const updateActiveSection = () => {
      setActiveSection(window.location.hash.replace("#", "") || "overview");
    };

    updateActiveSection();
    window.addEventListener("hashchange", updateActiveSection);

    return () => window.removeEventListener("hashchange", updateActiveSection);
  }, []);

  const mapQuery = encodeURIComponent(`${project.name} ${project.location}`);
  const mapSrc = `https://www.google.com/maps?q=${mapQuery}&output=embed`;
  const interactiveMapSrc = project.interactiveMapUrl ?? mapSrc;
  const streetViewSrc = project.streetViewUrl
    ? project.streetViewUrl
    : hasMap
      ? `https://www.google.com/maps?layer=c&cbll=${project.coordinates.lat},${project.coordinates.lng}&output=svembed`
      : mapSrc;

  const activePhoto = photoItems[Math.max(0, Math.min(photoIndex, photoItems.length - 1))];

  const handlePrevPhoto = () => {
    if (!photoItems.length) return;
    setPhotoIndex((index) => (index - 1 + photoItems.length) % photoItems.length);
  };

  const handleNextPhoto = () => {
    if (!photoItems.length) return;
    setPhotoIndex((index) => (index + 1) % photoItems.length);
  };

  const handlePrevRoadMap = () => {
    if (!roadMapItems.length) return;
    setRoadMapIndex((index) => (index - 1 + roadMapItems.length) % roadMapItems.length);
  };

  const handleNextRoadMap = () => {
    if (!roadMapItems.length) return;
    setRoadMapIndex((index) => (index + 1) % roadMapItems.length);
  };

  const handlePrevBlockPlan = () => {
    if (!blockPlanImages.length) return;
    setBlockPlanIndex((index) => (index - 1 + blockPlanImages.length) % blockPlanImages.length);
  };

  const handleNextBlockPlan = () => {
    if (!blockPlanImages.length) return;
    setBlockPlanIndex((index) => (index + 1) % blockPlanImages.length);
  };

  const photoSwipeHandlers = useSwipeNavigation(handlePrevPhoto, handleNextPhoto);
  const roadMapSwipeHandlers = useSwipeNavigation(handlePrevRoadMap, handleNextRoadMap);
  const blockPlanSwipeHandlers = useSwipeNavigation(handlePrevBlockPlan, handleNextBlockPlan);

  // Every quick-jump control on the hero (photos/videos/map/etc.) — shared
  // by the hero's own pill row and the desktop floating bottom bar, so the
  // two never drift out of sync. `render` takes the caller's className so
  // each surface keeps its own pill styling.
  const heroMediaPills: { key: string; show: boolean; lightboxKey?: typeof lightboxView; render: (className: string) => React.ReactElement }[] = [
    {
      key: "photos",
      show: photoItems.length > 0,
      lightboxKey: "photos",
      render: (className) => (
        <button
          type="button"
          className={className}
          onClick={() => {
            setPhotoIndex(0);
            setLightboxView("photos");
            setIsLightboxOpen(true);
          }}
        >
          <LayoutGrid className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" /> <span className="listing-hero-quickjump-label">{t("Photos")} <span className="listing-hero-quickjump-count">{photoItems.length}</span></span>
        </button>
      ),
    },
    {
      key: "explorer",
      show: hasApartmentExplorer,
      render: (className) => (
        <button
          type="button"
          className={className}
          onClick={() => {
            setLightboxView("explorer");
            setIsLightboxOpen(true);
          }}
        >
          <Building2 className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" /> <span className="listing-hero-quickjump-label">Apartment Explorer</span>
        </button>
      ),
    },
    {
      key: "videos",
      show: videoCount > 0,
      lightboxKey: "videos",
      render: (className) => (
        <button
          type="button"
          className={className}
          onClick={() => {
            setLightboxView("videos");
            setIsLightboxOpen(true);
          }}
        >
          <Video className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" /> <span className="listing-hero-quickjump-label">{t("Videos")} <span className="listing-hero-quickjump-count">{videoCount}</span></span>
        </button>
      ),
    },
    {
      key: "map",
      show: hasMap,
      lightboxKey: "map",
      render: (className) => (
        <button
          type="button"
          className={className}
          onClick={() => {
            setLightboxView("map");
            setIsLightboxOpen(true);
          }}
        >
          <MapIcon className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" /> <span className="listing-hero-quickjump-label">{t("Map")}</span>
        </button>
      ),
    },
    {
      key: "brochure",
      // Always available, not just when a PDF exists — this is a lead-
      // capture touchpoint either way: with a real file it downloads one
      // after submitting, without one it still collects the request (see
      // RequestInfoDialog's isBrochure branch below).
      show: true,
      render: (className) => (
        <button type="button" className={className} onClick={openBrochureRequest}>
          <FileText className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" /> <span className="listing-hero-quickjump-label">{t("Brochure")}</span>
        </button>
      ),
    },
    {
      key: "road-map",
      show: hasRoadMap,
      lightboxKey: "roadMap",
      render: (className) => (
        <button
          type="button"
          className={className}
          onClick={() => {
            setRoadMapIndex(0);
            setLightboxView("roadMap");
            setIsLightboxOpen(true);
          }}
        >
          <MapPinned className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" /> <span className="listing-hero-quickjump-label">{t("Road Map")}{roadMapItems.length > 1 ? <>{" "}<span className="listing-hero-quickjump-count">{roadMapItems.length}</span></> : null}</span>
        </button>
      ),
    },
    {
      key: "block-plan",
      show: hasBlockPlanImages,
      lightboxKey: "blockPlan",
      render: (className) => (
        <button
          type="button"
          className={className}
          onClick={() => {
            setBlockPlanIndex(0);
            setLightboxView("blockPlan");
            setIsLightboxOpen(true);
          }}
        >
          <Layers className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" /> <span className="listing-hero-quickjump-label">{t("Block Plan")}{blockPlanImages.length > 1 ? <>{" "}<span className="listing-hero-quickjump-count">{blockPlanImages.length}</span></> : null}</span>
        </button>
      ),
    },
    {
      key: "view-360",
      show: Boolean(project.view360Url),
      lightboxKey: "view360",
      render: (className) => (
        <button
          type="button"
          className={className}
          onClick={() => {
            setLightboxView("view360");
            setIsLightboxOpen(true);
          }}
        >
          <RotateCw className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" /> <span className="listing-hero-quickjump-label">360° View</span>
        </button>
      ),
    },
    {
      key: "street-view",
      show: hasStreetView,
      lightboxKey: "streetView",
      render: (className) => (
        <button
          type="button"
          className={className}
          onClick={() => {
            setLightboxView("streetView");
            setIsLightboxOpen(true);
          }}
        >
          <Navigation className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" /> <span className="listing-hero-quickjump-label">{t("Street View")}</span>
        </button>
      ),
    },
    {
      key: "interactive-map",
      show: hasInteractiveMap,
      lightboxKey: "interactiveMap",
      // Owner, 2026-10-01: opens in the lightbox pop-up like Map / Street View,
      // not in the hero's own surface.
      render: (className) => (
        <button
          type="button"
          className={className}
          onClick={() => {
            setLightboxView("interactiveMap");
            setIsLightboxOpen(true);
          }}
        >
          <Compass className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" /> <span className="listing-hero-quickjump-label">Interactive map</span>
        </button>
      ),
    },
    {
      key: "virtual-tours",
      show: virtualTourCount > 0,
      lightboxKey: "virtualTours",
      // Owner, 2026-10-01: "virtual tours not working" — it only showed a
      // placeholder photo; now it opens the real tour(s) in the lightbox.
      render: (className) => (
        <button
          type="button"
          className={className}
          onClick={() => {
            setTourIndex(0);
            setLightboxView("virtualTours");
            setIsLightboxOpen(true);
          }}
        >
          <Camera className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" /> <span className="listing-hero-quickjump-label">{t("Virtual tours")} <span className="listing-hero-quickjump-count">{virtualTourCount}</span></span>
        </button>
      ),
    },
    {
      // Display order is set by HERO_PILL_ORDER below, not by position here.
      key: "floor-plans",
      show: hasBlockPlan,
      render: (className) => (
        <a href="#plans-homes" className={className} onClick={() => setActiveSection("plans-homes")}>
          <LayoutPanelLeft className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" /> <span className="listing-hero-quickjump-label">{t(plansHomesNavLabel)} <span className="listing-hero-quickjump-count">{floorPlanCount}</span></span>
        </a>
      ),
    },
  ];
  // One canonical order for both the hero pill row and the floating bar
  // (set by the owner, 2026-09-11): most-wanted first, so the 6-pill cap on
  // the floating bar drops Map / Street View before anything a buyer is
  // more likely to reach for. Anything not listed sorts after, in
  // definition order.
  const HERO_PILL_ORDER = ["photos", "explorer", "floor-plans", "videos", "brochure", "road-map", "block-plan", "map", "street-view"];
  const pillRank = (key: string) => {
    const index = HERO_PILL_ORDER.indexOf(key);
    return index === -1 ? HERO_PILL_ORDER.length : index;
  };
  const visibleHeroMediaPills = heroMediaPills
    .filter((pill) => pill.show)
    .sort((a, b) => pillRank(a.key) - pillRank(b.key));
  // Every pill is rendered in the bar. The desktop floating pill keeps only
  // the first 6 (CSS hides :nth-child(n+7)); the mobile bottom tab bar shows
  // all of them and slides horizontally when they don't fit (.is-scrollable).
  const quickjumpPills = visibleHeroMediaPills;

  // Mobile bottom tab bar: when the tabs don't all fit on the screen, the
  // last one just gets cut off — nothing says "swipe for more". Track whether
  // the bar overflows and which sides still have tabs hidden, so CSS can show
  // an arrow + fade on those edges (and the visitor can tap the arrow instead
  // of swiping). Measured, not inferred from the pill count: five tabs already
  // overflow a 390px phone. Desktop never overflows (7th+ pills are hidden), so
  // nothing shows there.
  const quickjumpRef = useRef<HTMLDivElement>(null);
  const [quickjumpScroll, setQuickjumpScroll] = useState({ overflowing: false, left: false, right: false });

  useEffect(() => {
    const bar = quickjumpRef.current;
    if (!bar) return;
    const measure = () => {
      const max = bar.scrollWidth - bar.clientWidth;
      const next = { overflowing: max > 4, left: bar.scrollLeft > 4, right: bar.scrollLeft < max - 4 };
      setQuickjumpScroll((prev) =>
        prev.overflowing === next.overflowing && prev.left === next.left && prev.right === next.right ? prev : next,
      );
    };
    bar.addEventListener("scroll", measure, { passive: true });
    // ResizeObserver fires once on observe(), which does the first measurement;
    // observing the tabs too catches a language switch changing their widths.
    const resizeObserver = new ResizeObserver(measure);
    resizeObserver.observe(bar);
    Array.from(bar.children).forEach((child) => resizeObserver.observe(child));
    return () => {
      bar.removeEventListener("scroll", measure);
      resizeObserver.disconnect();
    };
  }, [quickjumpPills.length]);

  // One-time "peek" a moment after the page loads: slide the bar left a little
  // and back so it's obvious the row moves. Phones only, only when tabs are
  // hidden, never if the visitor has already touched it or prefers reduced
  // motion.
  useEffect(() => {
    const bar = quickjumpRef.current;
    if (!bar) return;
    if (!window.matchMedia("(max-width: 760px)").matches) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let back: ReturnType<typeof setTimeout> | undefined;
    let touched = false;
    const markTouched = () => {
      touched = true;
    };
    bar.addEventListener("pointerdown", markTouched, { passive: true });
    bar.addEventListener("wheel", markTouched, { passive: true });
    const start = setTimeout(() => {
      const max = bar.scrollWidth - bar.clientWidth;
      if (max < 8 || bar.scrollLeft > 0 || touched) return;
      bar.scrollTo({ left: Math.min(56, max), behavior: "smooth" });
      // Slide back unless the visitor has grabbed the bar in the meantime.
      back = setTimeout(() => {
        if (!touched) bar.scrollTo({ left: 0, behavior: "smooth" });
      }, 1000);
    }, 1200);
    return () => {
      clearTimeout(start);
      if (back) clearTimeout(back);
      bar.removeEventListener("pointerdown", markTouched);
      bar.removeEventListener("wheel", markTouched);
    };
  }, []);

  const scrollQuickjump = (direction: 1 | -1) => {
    const bar = quickjumpRef.current;
    if (!bar) return;
    bar.scrollBy({ left: direction * Math.max(bar.clientWidth * 0.6, 160), behavior: "smooth" });
  };

  const navHref = (id: string) => (sectionNavBase && id !== "plans-homes" ? `${sectionNavBase}#${id}` : `#${id}`);

  return (
    <>
    <div className="listing-hero-sticky-bar">
      <div className="listing-hero-panel-row">
        <nav aria-label="Project sections" className="listing-hero-nav">
          {backHref ? (
            <Link href={backHref} className="listing-hero-nav-back">
              <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" /> {t(backLabel ?? "Back")}
            </Link>
          ) : null}
          <a href={navHref("overview")} className={activeSection === "overview" ? "active" : undefined} onClick={() => setActiveSection("overview")}>{t("Overview")}</a>
          <a href={navHref("pricing")} className={activeSection === "pricing" ? "active" : undefined} onClick={() => setActiveSection("pricing")}>{t("Pricing")}</a>
          {hasKeyFeatures ? (
            <a href={navHref("key-features")} className={activeSection === "key-features" ? "active" : undefined} onClick={() => setActiveSection("key-features")}>{t("Key Features")}</a>
          ) : null}
          {hasOwnershipServices ? (
            <a href={navHref("ownership-services")} className={activeSection === "ownership-services" ? "active" : undefined} onClick={() => setActiveSection("ownership-services")}>{t(project.isLand ? "Services" : "Ownership")}</a>
          ) : null}
          <a href={navHref("plans-homes")} className={activeSection === "plans-homes" ? "active" : undefined} onClick={() => setActiveSection("plans-homes")}>{t(plansHomesNavLabel)}</a>
          {showAmenitiesAndNeighborhoodNav ? (
            <>
              <a href={navHref("amenities")} className={activeSection === "amenities" ? "active" : undefined} onClick={() => setActiveSection("amenities")}>{t(amenitiesNavLabel)}</a>
              {hasCommercialAreas ? (
                <a href={navHref("commercial-areas")} className={activeSection === "commercial-areas" ? "active" : undefined} onClick={() => setActiveSection("commercial-areas")}>{t("Commercial Areas")}</a>
              ) : null}
              <a href={navHref("neighborhood")} className={activeSection === "neighborhood" ? "active" : undefined} onClick={() => setActiveSection("neighborhood")}>{t("Neighborhood")}</a>
            </>
          ) : null}
        </nav>

        <div className="listing-hero-actions">
          <button type="button" className="action-link" aria-pressed={followingDeveloper} onClick={toggleFollowDeveloper} title={`Get a weekly email when ${project.developerName} changes pricing or posts a construction update`}>
            <Bell className="h-4 w-4" aria-hidden="true" fill={followingDeveloper ? "currentColor" : "none"} />
            {followingDeveloper ? t("Following") : t("Get updates")}
          </button>
          <button type="button" className="action-link" onClick={toggleSaved}>
            <Heart className={`h-4 w-4${savedListing ? " text-[#d94f4f]" : ""}`} aria-hidden="true" fill={savedListing ? "currentColor" : "none"} />
            {savedListing ? t("Saved") : t("Save")}
          </button>
          {whatsappHref ? (
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="request-info-btn whatsapp-btn"
              onClick={(event) => captureWhatsAppClick(event, whatsappHref, project)}
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              WhatsApp
            </a>
          ) : null}
          <button type="button" className="request-info-btn" onClick={openRequestInfo}>{t("Request info")}</button>
        </div>
      </div>
    </div>

    <section className="listing-hero">
      <div className="listing-hero-media">
        {activeMedia === null && photoItems.length > 0 && (
          <div className={`listing-hero-grid${photoItems.length === 1 ? " single-photo" : photoItems.length === 2 ? " two-photo" : ""}`}>
            <button
              type="button"
              className="listing-hero-grid-main"
              onClick={() => {
                setPhotoIndex(0);
                setLightboxView("photos");
                setIsLightboxOpen(true);
              }}
              aria-label="Open photo gallery"
            >
              <Image
                src={photoItems[0].image}
                alt={`${project.name} ${photoItems[0].label}`}
                width={1200}
                height={900}
                className={`listing-hero-grid-main-image${heroImageOverride ? " is-floor-plan" : ""}`}
                priority
              />
            </button>

            {photoItems.length > 1 && (
              <div className="listing-hero-grid-side">
                {photoItems.slice(1, 3).map((item, index) => (
                  <button
                    key={item.image}
                    type="button"
                    className="listing-hero-grid-side-item"
                    onClick={() => {
                      setPhotoIndex(index + 1);
                      setLightboxView("photos");
                      setIsLightboxOpen(true);
                    }}
                    aria-label={`Open photo: ${item.label}`}
                  >
                    <Image src={item.image} alt={`${project.name} ${item.label}`} width={700} height={440} className="listing-hero-grid-side-image" />
                  </button>
                ))}
              </div>
            )}

            <div className="listing-hero-grid-pills">
              {visibleHeroMediaPills.map((pill) => (
                <Fragment key={pill.key}>{pill.render("listing-hero-grid-pill")}</Fragment>
              ))}
            </div>
          </div>
        )}

        {/* A plan page whose plan has no drawing: a plain notice, never the building's photos. */}
        {activeMedia === null && photoItems.length === 0 && (
          <FloorPlanPlaceholder variant="hero" />
        )}

        {activeMedia === "interactiveMap" && hasInteractiveMap && (
          <iframe
            className="listing-hero-map-frame"
            title="Interactive project map"
            src={interactiveMapSrc}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        )}

        {activeMedia === "virtualTours" && virtualTourCount > 0 && (
          <div className="listing-hero-video-surface">
            <Image src={project.heroImage} alt={`${project.name} virtual tour preview`} width={1700} height={780} className="listing-hero-image" priority />
            <div className="listing-hero-video-overlay" aria-label="Virtual tour preview">
              <span>Virtual tour available</span>
            </div>
          </div>
        )}

        {activeMedia !== null && (
          <button type="button" className="listing-hero-media-back" onClick={() => setActiveMedia(null)}>
            <ChevronLeft className="h-4 w-4" aria-hidden="true" /> Back to photos
          </button>
        )}
      </div>

      {isLightboxOpen && (
        <div className="listing-photo-lightbox" role="dialog" aria-modal="true" aria-label="Photo gallery">
          <div className="listing-photo-lightbox-topbar">
            <div className="listing-photo-lightbox-toprow">
              <div className="listing-photo-lightbox-meta">
                <p className="primary-line">{project.name}</p>
                <p className="secondary-line">{project.location}</p>
              </div>

              <div className="listing-photo-lightbox-actions">
                <button type="button" className="listing-photo-lightbox-action-btn" aria-pressed={followingDeveloper} onClick={toggleFollowDeveloper}>
                  <Bell className="h-4 w-4" aria-hidden="true" fill={followingDeveloper ? "currentColor" : "none"} />
                  <span className="listing-photo-lightbox-action-label">{followingDeveloper ? t("Following") : t("Get updates")}</span>
                </button>
                <button type="button" className="listing-photo-lightbox-action-btn" onClick={toggleSaved}>
                  <Heart className={`h-4 w-4${savedListing ? " text-[#d94f4f]" : ""}`} aria-hidden="true" fill={savedListing ? "currentColor" : "none"} />
                  <span className="listing-photo-lightbox-action-label">{savedListing ? t("Saved") : t("Save")}</span>
                </button>
                <button type="button" className="listing-photo-lightbox-action-btn">
                  <Share2 className="h-4 w-4" aria-hidden="true" />
                  <span className="listing-photo-lightbox-action-label">{t("Share")}</span>
                </button>
                <button
                  type="button"
                  className="listing-photo-lightbox-close"
                  onClick={() => setIsLightboxOpen(false)}
                  aria-label="Close photo gallery"
                >
                  <X className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>
            </div>

            <div className="listing-photo-lightbox-tabs" role="tablist" aria-label="Viewer options">
              <button
                type="button"
                role="tab"
                aria-selected={lightboxView === "photos"}
                className={lightboxView === "photos" ? "active" : undefined}
                onClick={() => setLightboxView("photos")}
              >
                {t("Photos")} <span className="listing-photo-lightbox-tab-count">{photoItems.length}</span>
              </button>
              {hasApartmentExplorer && (
                <button
                  type="button"
                  role="tab"
                  aria-selected={lightboxView === "explorer"}
                  className={lightboxView === "explorer" ? "active" : undefined}
                  onClick={() => setLightboxView("explorer")}
                >
                  Apartment Explorer
                </button>
              )}
              {videoCount > 0 && (
                <button
                  type="button"
                  role="tab"
                  aria-selected={lightboxView === "videos"}
                  className={lightboxView === "videos" ? "active" : undefined}
                  onClick={() => setLightboxView("videos")}
                >
                  {t("Videos")} <span className="listing-photo-lightbox-tab-count">{videoCount}</span>
                </button>
              )}
              {/* Not a viewer tab — opens the brochure request dialog over the
                  lightbox, same as the hero's Brochure pill. Always shown, for
                  the same reason that pill is (lead capture with or without a
                  real PDF behind it). Owner's requested tab order: Photos,
                  Videos, Brochure, Maps, then everything else, Street View
                  last. */}
              <button type="button" className="listing-photo-lightbox-brochure" onClick={openBrochureRequest}>
                <FileText className="h-4 w-4" aria-hidden="true" /> {t("Brochure")}
              </button>
              {hasMap && (
                <button
                  type="button"
                  role="tab"
                  aria-selected={lightboxView === "map"}
                  className={lightboxView === "map" ? "active" : undefined}
                  onClick={() => setLightboxView("map")}
                >
                  Map
                </button>
              )}
              {hasRoadMap && (
                <button
                  type="button"
                  role="tab"
                  aria-selected={lightboxView === "roadMap"}
                  className={lightboxView === "roadMap" ? "active" : undefined}
                  onClick={() => setLightboxView("roadMap")}
                >
                  Road Map
                </button>
              )}
              {hasBlockPlanImages && (
                <button
                  type="button"
                  role="tab"
                  aria-selected={lightboxView === "blockPlan"}
                  className={lightboxView === "blockPlan" ? "active" : undefined}
                  onClick={() => setLightboxView("blockPlan")}
                >
                  Block Plan
                </button>
              )}
              {project.view360Url && (
                <button
                  type="button"
                  role="tab"
                  aria-selected={lightboxView === "view360"}
                  className={lightboxView === "view360" ? "active" : undefined}
                  onClick={() => setLightboxView("view360")}
                >
                  360° View
                </button>
              )}
              {virtualTourCount > 0 && (
                <button
                  type="button"
                  role="tab"
                  aria-selected={lightboxView === "virtualTours"}
                  className={lightboxView === "virtualTours" ? "active" : undefined}
                  onClick={() => setLightboxView("virtualTours")}
                >
                  Virtual tours
                </button>
              )}
              {hasInteractiveMap && (
                <button
                  type="button"
                  role="tab"
                  aria-selected={lightboxView === "interactiveMap"}
                  className={lightboxView === "interactiveMap" ? "active" : undefined}
                  onClick={() => setLightboxView("interactiveMap")}
                >
                  Interactive map
                </button>
              )}
              {hasStreetView && (
                <button
                  type="button"
                  role="tab"
                  aria-selected={lightboxView === "streetView"}
                  className={lightboxView === "streetView" ? "active" : undefined}
                  onClick={() => setLightboxView("streetView")}
                >
                  Street View
                </button>
              )}
            </div>
          </div>

          <div className="listing-photo-lightbox-stage">
            {lightboxView === "photos" && (
              <>
                {photoItems.length > 1 && (
                  <button type="button" className="listing-photo-lightbox-arrow left" onClick={handlePrevPhoto} aria-label="Previous photo">
                    <ChevronLeft className="h-5 w-5" aria-hidden="true" />
                  </button>
                )}
                <div className="listing-photo-lightbox-media-wrap" {...photoSwipeHandlers}>
                  <Image
                    src={activePhoto.image}
                    alt={`${project.name} ${activePhoto.label}`}
                    width={1920}
                    height={1080}
                    className={`listing-photo-lightbox-image${heroImageOverride ? " is-floor-plan" : ""}`}
                  />
                  <div className="listing-photo-lightbox-caption-row">
                    <div className="listing-photo-lightbox-caption">{activePhoto.label}</div>
                  </div>
                </div>
                {photoItems.length > 1 && (
                  <button type="button" className="listing-photo-lightbox-arrow right" onClick={handleNextPhoto} aria-label="Next photo">
                    <ChevronRight className="h-5 w-5" aria-hidden="true" />
                  </button>
                )}
              </>
            )}

            {lightboxView === "videos" && activeVideo && (
              <>
                {videoItems.length > 1 && (
                  <button type="button" className="listing-photo-lightbox-arrow left" onClick={handlePrevVideo} aria-label="Previous video">
                    <ChevronLeft className="h-5 w-5" aria-hidden="true" />
                  </button>
                )}
                <div className="listing-photo-lightbox-media-wrap">
                  {isDirectVideoFile(activeVideo.url) ? (
                    <video key={activeVideo.url} src={activeVideo.url} controls className="listing-hero-map-frame" />
                  ) : (
                    <iframe
                      key={activeVideo.url}
                      className="listing-photo-lightbox-map"
                      title={activeVideo.label}
                      src={toEmbeddableVideoUrl(activeVideo.url)}
                      loading="lazy"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                    />
                  )}
                  <div className="listing-photo-lightbox-caption-row">
                    <div className="listing-photo-lightbox-caption">{activeVideo.label}</div>
                  </div>
                </div>
                {videoItems.length > 1 && (
                  <button type="button" className="listing-photo-lightbox-arrow right" onClick={handleNextVideo} aria-label="Next video">
                    <ChevronRight className="h-5 w-5" aria-hidden="true" />
                  </button>
                )}
              </>
            )}

            {/* The free, editable MapLibre/OpenFreeMap map — every project/land page with real
                coordinates, not the locked Google Maps embed (owner, 2026-09-23; trialled on
                C'est la Vie first). "Nearby place" pins only show once that listing's `nearby`
                entries have real, verified coordinates — most don't yet. */}
            {lightboxView === "explorer" && apartmentExplorerUrl && (
              <div className="listing-photo-lightbox-explorer">
                <LazyApartmentExplorer embedded projectName={project.name} url={apartmentExplorerUrl} onClose={() => setIsLightboxOpen(false)} />
              </div>
            )}

            {lightboxView === "map" && (
              useCustomMap ? (
                <div className="listing-photo-lightbox-map-wrap">
                  <div className="listing-photo-lightbox-map">
                    <LazyMapPane projects={[project]} basePath="/projects" places={mapNearbyPlaces} area={mapArea} defaultTilt />
                  </div>
                  <p className="listing-photo-lightbox-map-legend">
                    <span><i className="neighborhood-map-legend-project" aria-hidden="true" />Project</span>
                    {mapNearbyPlaces.length > 0 ? <span><i className="neighborhood-map-legend-place" aria-hidden="true" />Nearby place</span> : null}
                    <span><i className="neighborhood-map-legend-area" aria-hidden="true" />Approximate area</span>
                  </p>
                </div>
              ) : (
                <iframe
                  className="listing-photo-lightbox-map"
                  title="Project map viewer"
                  src={mapSrc}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              )
            )}

            {lightboxView === "roadMap" && activeRoadMapItem && (
              <>
                {roadMapItems.length > 1 && (
                  <button type="button" className="listing-photo-lightbox-arrow left" onClick={handlePrevRoadMap} aria-label="Previous road map">
                    <ChevronLeft className="h-5 w-5" aria-hidden="true" />
                  </button>
                )}
                <div className="listing-photo-lightbox-media-wrap" {...roadMapSwipeHandlers}>
                  <Image
                    src={activeRoadMapItem.image}
                    alt={`${project.name} ${activeRoadMapItem.label || "road map"}`}
                    width={1920}
                    height={1080}
                    className="listing-photo-lightbox-image"
                  />
                  {activeRoadMapItem.label ? (
                    <div className="listing-photo-lightbox-caption-row">
                      <div className="listing-photo-lightbox-caption">{activeRoadMapItem.label}</div>
                    </div>
                  ) : null}
                </div>
                {roadMapItems.length > 1 && (
                  <button type="button" className="listing-photo-lightbox-arrow right" onClick={handleNextRoadMap} aria-label="Next road map">
                    <ChevronRight className="h-5 w-5" aria-hidden="true" />
                  </button>
                )}
              </>
            )}

            {lightboxView === "blockPlan" && activeBlockPlanItem && (
              <>
                {blockPlanImages.length > 1 && (
                  <button type="button" className="listing-photo-lightbox-arrow left" onClick={handlePrevBlockPlan} aria-label="Previous block plan">
                    <ChevronLeft className="h-5 w-5" aria-hidden="true" />
                  </button>
                )}
                <div className="listing-photo-lightbox-media-wrap" {...blockPlanSwipeHandlers}>
                  <Image
                    src={activeBlockPlanItem.image}
                    alt={`${project.name} ${activeBlockPlanItem.label || "block plan"}`}
                    width={1920}
                    height={1080}
                    className="listing-photo-lightbox-image"
                  />
                  {activeBlockPlanItem.label ? (
                    <div className="listing-photo-lightbox-caption-row">
                      <div className="listing-photo-lightbox-caption">{activeBlockPlanItem.label}</div>
                    </div>
                  ) : null}
                </div>
                {blockPlanImages.length > 1 && (
                  <button type="button" className="listing-photo-lightbox-arrow right" onClick={handleNextBlockPlan} aria-label="Next block plan">
                    <ChevronRight className="h-5 w-5" aria-hidden="true" />
                  </button>
                )}
              </>
            )}

            {lightboxView === "virtualTours" && virtualTourCount > 0 && (
              <div className="listing-photo-lightbox-tour">
                <div className="listing-photo-lightbox-tour-bar">
                  {(project.virtualTours ?? []).map((tour, index) => (
                    <button
                      key={tour.url}
                      type="button"
                      className={index === tourIndex ? "active" : undefined}
                      onClick={() => setTourIndex(index)}
                    >
                      {tour.label}
                    </button>
                  ))}
                  <a href={(project.virtualTours ?? [])[tourIndex]?.url} target="_blank" rel="noopener noreferrer">Open in new tab</a>
                </div>
                <iframe
                  key={(project.virtualTours ?? [])[tourIndex]?.url}
                  className="listing-photo-lightbox-map"
                  title={(project.virtualTours ?? [])[tourIndex]?.label ?? "Virtual tour"}
                  src={toEmbeddableVideoUrl((project.virtualTours ?? [])[tourIndex]?.url ?? "")}
                  allow="fullscreen; xr-spatial-tracking; accelerometer; gyroscope"
                  allowFullScreen
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              </div>
            )}

            {lightboxView === "interactiveMap" && hasInteractiveMap && (
              <iframe
                className="listing-photo-lightbox-map"
                title="Interactive map"
                src={interactiveMapSrc}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            )}

            {lightboxView === "streetView" && (
              <iframe
                className="listing-photo-lightbox-map"
                title="Street view"
                src={streetViewSrc}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            )}

            {lightboxView === "view360" && project.view360Url && (
              <iframe
                className="listing-photo-lightbox-map"
                title="360° view"
                src={project.view360Url}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            )}

          </div>
        </div>
      )}

      <div className="listing-hero-panel" ref={titlePanelRef}>
        <div className="listing-hero-title-wrap">
          <h1>{titleOverride ?? project.name}</h1>
          <p>
            By <Link href={`/developers/${project.developerSlug}`}>{project.developerName}</Link>
            {(project.coDevelopers ?? []).filter((entry) => entry.name).map((entry) => (
              <span key={entry.name}>, {entry.href ? <Link href={entry.href}>{entry.name}</Link> : entry.name}</span>
            ))}
            {hasDisplayValue(project.city) ? (
              <>
                <span> | </span>
                {project.neighborhoodSlug ? (
                  <Link href={`/neighborhoods/${project.neighborhoodSlug}`}>{project.city}</Link>
                ) : (
                  <span>{project.city}</span>
                )}
              </>
            ) : null}
          </p>
        </div>
      </div>

      {offerBoxTest && isHotDealActive(project) ? <SpecialOfferBox hotDeal={project.hotDeal!} /> : null}

      {(hasDisplayValue(project.status) || isUpcomingMoveIn(project) || project.isFeatured || paidFeatured || project.isMoveInNow || hasQuickMoveIn(project) || Boolean(project.paymentPlanBadge) || extraBadges.length > 0) ? (
        <div className="listing-hero-tags" aria-label="Listing status tags">
          {hasDisplayValue(project.status) ? <span className={`listing-hero-tag-status ${statusBadgeClass(statusLabelOverride ?? project.status)}${(statusLabelOverride ?? project.status) === "Sold Out" ? " listing-hero-tag-sold-out" : ""}`}>{t(statusLabelOverride ?? project.status)}</span> : null}
          {isUpcomingMoveIn(project) ? <span className="listing-hero-tag-move-in badge-st-move-in">{t("Move in")} {project.completionYear}</span> : null}
          {project.isMoveInNow ? <span className="listing-badge-pill badge-move-in-now">{t("Move-In Now")}</span> : null}
          {hasQuickMoveIn(project) ? <span className="listing-badge-pill badge-quick-move-in">{t("Quick Move-In")}</span> : null}
          {paidFeatured ? <span className="listing-badge-pill fp-badge">{t("Featured")}</span> : null}
          {hasPremiumStyleBadge(project.package) ? (
            <span className="listing-badge-pill badge-premium">{t("Premium")}</span>
          ) : project.isFeatured ? (
            <span className="listing-badge-pill badge-featured">{t("Featured")}</span>
          ) : null}
          {project.paymentPlanBadge ? <span className="listing-badge-pill badge-payment-plan">{project.paymentPlanBadge}</span> : null}
          {extraBadges.map((badge) => {
            const label = typeof badge === "string" ? badge : badge.label;
            const kind = typeof badge === "string" ? undefined : badge.kind;
            const className = `listing-badge-pill ${kind ? `badge-${kind}` : "badge-extra"}`;
            // "Limited Units" / "Last Few Units" jumps to the Plans & Homes
            // section, where per-plan availability (Available/Limited/Sold
            // Out) is already shown.
            if (kind === "availability") {
              return (
                <a key={`${kind}-${label}`} href="#plans-homes" className={className}>
                  {t(label)}
                </a>
              );
            }
            return <span key={`${kind ?? "extra"}-${label}`} className={className} title={typeof badge === "string" ? undefined : badge.title}>{t(label)}</span>;
          })}
        </div>
      ) : null}

      {!offerBoxTest && isHotDealActive(project) ? <HotDealCard hotDeal={project.hotDeal!} /> : null}

        <div className={`listing-hero-mobile-ctas${scrolledPastTitle ? " is-visible" : ""}${whatsappHref ? " has-whatsapp" : ""}`} aria-label="Mobile quick actions">
          {whatsappHref ? (
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="listing-hero-mobile-btn listing-hero-mobile-btn-whatsapp"
              aria-label="Chat on WhatsApp"
              onClick={(event) => captureWhatsAppClick(event, whatsappHref, project)}
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              WhatsApp
            </a>
          ) : null}
          <button type="button" className="listing-hero-mobile-btn listing-hero-mobile-btn-request" onClick={openRequestInfo}>
            {t("Request info")}
          </button>
        </div>

    </section>

    {/* Rendered as a sibling of .listing-hero (not nested inside it) so its
        containing block spans the rest of the page — position: sticky is
        bounded by its nearest containing block, so nested inside the short
        hero section it would scroll away with the section instead of
        staying pinned through the rest of the page on mobile. */}
    {quickjumpPills.length > 0 && (
      // is-scrollable: more than 6 pills — the mobile tab bar keeps every tab
      // at natural width and slides sideways (desktop hides the 7th onward
      // in CSS either way). is-visible: desktop-only scroll gating, see the
      // titlePanelRef observer above.
      <div
        ref={quickjumpRef}
        className={`listing-hero-quickjump-bar${quickjumpPills.length > 6 ? " is-scrollable" : ""}${quickjumpScroll.overflowing ? " is-overflowing" : ""}${quickjumpScroll.left ? " has-more-left" : ""}${quickjumpScroll.right ? " has-more-right" : ""}${scrolledPastTitle ? " is-visible" : ""}`}
        aria-label="Quick jump"
      >
        {quickjumpPills.map((pill) => (
          <Fragment key={pill.key}>
            {pill.render(`listing-hero-quickjump-btn${pill.lightboxKey && pill.lightboxKey === lightboxView ? " is-active" : ""}`)}
          </Fragment>
        ))}
        {/* Mobile-only scroll cues (hidden on desktop and whenever nothing is
            hidden on that side). They come AFTER the pills in the DOM so the
            :nth-child(n + 7) desktop cap keeps counting pills only; the left
            one is pulled to the front with CSS `order`. */}
        <button
          type="button"
          className="listing-hero-quickjump-more listing-hero-quickjump-more-left"
          aria-label="Scroll menu left"
          aria-hidden={!quickjumpScroll.left}
          tabIndex={quickjumpScroll.left ? 0 : -1}
          onClick={() => scrollQuickjump(-1)}
        >
          <ChevronLeft strokeWidth={2.5} aria-hidden="true" />
        </button>
        <button
          type="button"
          className="listing-hero-quickjump-more listing-hero-quickjump-more-right"
          aria-label="Scroll menu right"
          aria-hidden={!quickjumpScroll.right}
          tabIndex={quickjumpScroll.right ? 0 : -1}
          onClick={() => scrollQuickjump(1)}
        >
          <ChevronRight strokeWidth={2.5} aria-hidden="true" />
        </button>
      </div>
    )}

    <RequestInfoDialog open={requestInfoOpen} onClose={() => setRequestInfoOpen(false)} project={project} floorPlan={floorPlan} variant={requestInfoDialogVariant} whatsappHref={whatsappHref} />
    </>
  );
}

// Owner, 2026-11-26 (option C): the offer as ticked points under one heading,
// with the small print (units, closing date, T&C) on one muted line below.
// If the first sentence lists terms separated by commas, those become the
// points and the remaining sentences the small print; otherwise every sentence
// is a point.
export function splitOfferText(text: string): { points: string[]; smallPrint: string[] } {
  const sentences = text
    .split(/(?<=\.)\s+/)
    .map((part) => part.trim().replace(/\.$/, ""))
    .filter(Boolean);
  const capitalise = (value: string) => value.charAt(0).toUpperCase() + value.slice(1);
  const firstParts = (sentences[0] ?? "").split(",").map((part) => part.trim()).filter(Boolean);
  if (firstParts.length > 1) {
    return { points: firstParts.map(capitalise), smallPrint: sentences.slice(1) };
  }
  return { points: sentences.map(capitalise), smallPrint: [] };
}

function SpecialOfferBox({ hotDeal }: { hotDeal: NonNullable<Project["hotDeal"]> }) {
  const text = hasDisplayValue(hotDeal.description) ? hotDeal.description : hotDeal.title;
  const { points, smallPrint } = splitOfferText(text ?? "");
  return (
    <div className="special-offer-box">
      <p className="special-offer-box-heading">Limited-time offer from the developer</p>
      <ul className="special-offer-box-points">
        {points.map((point) => (
          <li key={point}>
            <Check className="special-offer-box-tick" aria-hidden="true" />
            <span>{point}</span>
          </li>
        ))}
      </ul>
      {smallPrint.length ? <p className="special-offer-box-small">{smallPrint.join(" · ")}</p> : null}
    </div>
  );
}

function HotDealCard({ hotDeal }: { hotDeal: NonNullable<Project["hotDeal"]> }) {
  return (
    <div className="hot-deal-banner">
      <span className="hot-deal-banner-badge">{hotDeal.badge || "Hot Deal"}</span>
      <span className="hot-deal-banner-title">{hotDeal.title}</span>
      <span className="hot-deal-banner-desc">{hotDeal.description}</span>
    </div>
  );
}

// Keyed by chip *key* (the stored picker value), not the display label.
const STAT_CHIP_ICON: Record<string, React.ComponentType<{ className?: string }>> = {
  "Listing status": HousePlus,
  Status: HousePlus,
  "Building status": Construction,
  "Move in": Clock3,
  "Price range": CircleDollarSign,
  Price: CircleDollarSign,
  "Price CAD": CircleDollarSign,
  Address: MapPin,
  "Total units": Building2,
  "Total Units": Building2,
  "Units sold": Layers,
  "Units available": Compass,
  "Floor plans": LayoutGrid,
  "Plan type": LayoutGrid,
  Stories: Ruler,
  Floors: Ruler,
  "Property type": Building,
  "Project type": Building,
  Beds: BedDouble,
  Baths: Bath,
  SqFt: Square,
  "Interior size": Square,
  Balcony: Square,
  Basement: Layers,
  Garage: Car,
  Road: MapPinned,
  Area: MapPin,
  Electricity: Zap,
  "Tap water": Droplet,
  Incentives: Gift,
  Parking: Car,
  "Carpark levels": Car,
  "Avg unit price": CircleDollarSign,
  "Avg floor area": Square,
  Ownership: ShieldCheck,
  Ceilings: Ruler,
  Neighborhood: Compass,
  Security: ShieldCheck,
  District: MapPin,
  "Sales started": Clock3,
};

// A chip's key is the value stored by the admin pickers (desktop/mobile/
// floorPlanVisibleStats — a Postgres enum), so a chip can be renamed on the
// page without a schema change: only this map moves. It also keeps one name
// per field across chips, fact sheet and admin — the same value used to be
// "Move in" as a chip and "Completed in" in the fact sheet, "Building status"
// vs "Construction status", "Property type" vs "Building type".
const STAT_DISPLAY_LABEL: Record<string, string> = {
  "Move in": "Move-in year",
  "Building status": "Construction status",
  "Total Units": "Total units",
  "Total units": "Total units",
  "Project type": "Property type",
  Stories: "Floors",
};
const statDisplayLabel = (key: string) => STAT_DISPLAY_LABEL[key] ?? key;

// The default chip set is the listing-card facts a buyer filters on, in this
// order — what they need to decide "worth a look?" in a few seconds.
// Everything else lives in the fact sheet under Overview and only becomes a
// chip when a project's picker explicitly selects it (long text like an
// address or a security note wraps badly in a chip; derived numbers like
// the old "Per SqFt (Avg)" — price ÷ first plan's size — are gone for good).
// When a default has no data on a project, the overflow list fills the slot
// in order (asked for 2026-09-08) so the row stays full: 8 on desktop, the
// first 6 of the same list on mobile. See docs/design.md "Stats chips vs
// fact sheet".
const DEFAULT_PROJECT_STAT_KEYS = ["Price range", "Property type", "Beds", "Baths", "SqFt", "Listing status", "Move in", "Total Units"];
const PROJECT_STAT_OVERFLOW_KEYS = ["Floors", "Building status", "Ownership", "Parking", "Units available", "Floor plans", "Sales started"];
// Land plots (the only remaining ProjectStatsChips floor-plan caller —
// project floor-plan pages use FloorPlanStatsChips).
const DEFAULT_FLOOR_PLAN_STAT_KEYS = ["Price", "Project type", "Plan type", "Beds", "Baths", "SqFt", "Status", "Move in"];
const FLOOR_PLAN_STAT_OVERFLOW_KEYS = ["Ownership", "Interior size", "Balcony", "Parking"];
const DEFAULT_DESKTOP_CHIP_CAP = 8;
const DEFAULT_MOBILE_CHIP_CAP = 6;
const PICKER_CHIP_CAP = 10;

type StatChip = { key: string; value: string; label?: string };

function pickDefaultChips(candidates: StatChip[], defaultKeys: string[], overflowKeys: string[]): StatChip[] {
  const byKey = new Map(candidates.map((item) => [item.key, item]));
  return [...defaultKeys, ...overflowKeys]
    .map((key) => byKey.get(key))
    .filter((item): item is StatChip => Boolean(item))
    .slice(0, DEFAULT_DESKTOP_CHIP_CAP);
}

// Facts row on project pages (owner 2027-01-02, built on Zion, "implement on other pages... make it live"):
// thin icons picked to match each fact.
const FACTS_ROW_ICON: Record<string, React.ComponentType<{ className?: string }>> = {
  "Price range": Banknote,
  "Property type": Hotel,
  SqFt: MoveDiagonal,
  "Listing status": KeyRound,
  Parking: CarFront,
  "Floor plans": LayoutPanelLeft,
  "EV charging": Zap,
  Balcony: DoorOpen,
};
// Owner 2027-01-02: "change this [District] to balcony".
const FACTS_ROW_ORDER = ["Property type", "Beds", "Baths", "SqFt", "Parking", "Balcony"];
const FACTS_ROW_MAX = 8;

export function ProjectStatsChips({ project, floorPlan, areaUnit = "SqFt", factsRow = false }: { project: Project; floorPlan?: FloorPlan; areaUnit?: "SqFt" | "perches"; /** Project page facts row: price, then up to eight facts in a fixed order, all shown on phones too (style: stats-row.module.css). */ factsRow?: boolean }) {
  const { t, tPrice } = useListingT();
  const formatArea = (value: number) => value.toLocaleString("en-US");
  // Same rule as the badge: a move-in year is a chip only while it's still
  // ahead (this year onward) — the fact sheet keeps past years as "Completed in".
  const moveInYear = isUpcomingMoveIn(project) ? String(project.completionYear) : "";

  const candidates: StatChip[] = floorPlan
    ? [
        // Defaults, in display order
        ...(floorPlan.startingPriceLkr > 0 ? [{ key: "Price", value: `From ${formatMoney(floorPlan.startingPriceLkr, project)}` }] : []),
        { key: "Project type", value: project.type },
        ...(hasDisplayValue(floorPlan.planType) ? [{ key: "Plan type", value: floorPlan.planType ?? "" }] : []),
        // A land plot maps onto this shape with 0 beds/baths — that means
        // "not applicable", never "zero bedrooms".
        ...(floorPlan.bedrooms > 0 ? [{ key: "Beds", value: String(floorPlan.bedrooms) }] : []),
        ...(floorPlan.bathrooms > 0 ? [{ key: "Baths", value: String(floorPlan.bathrooms) }] : []),
        // One plan is one exact size, so no "From" prefix here — the range
        // belongs on the project page.
        ...(floorPlan.floorAreaSqFt > 0 ? [{ key: "SqFt", value: formatArea(floorPlan.floorAreaSqFt), label: areaUnit === "perches" ? "Perches" : "SqFt" }] : []),
        { key: "Status", value: floorPlan.availability },
        ...(moveInYear ? [{ key: "Move in", value: moveInYear }] : []),
        // Picker-only
        { key: "Address", value: project.location },
        ...(hasDisplayValue(project.ownership) ? [{ key: "Ownership", value: project.ownership }] : []),
        ...(floorPlan.interiorSizeSqFt ? [{ key: "Interior size", value: `${formatArea(floorPlan.interiorSizeSqFt)} SqFt` }] : []),
        ...(hasDisplayValue(floorPlan.basement) ? [{ key: "Basement", value: floorPlan.basement ?? "" }] : []),
        ...(floorPlan.balconySizeSqFt ? [{ key: "Balcony", value: `${formatArea(floorPlan.balconySizeSqFt)} SqFt` }] : []),
        ...(hasDisplayValue(floorPlan.garage) ? [{ key: "Garage", value: floorPlan.garage ?? "" }] : []),
        ...(floorPlan.parkingSpaces ? [{ key: "Parking", value: String(floorPlan.parkingSpaces) }] : []),
        ...(hasDisplayValue(project.ceilingInfo) ? [{ key: "Ceilings", value: project.ceilingInfo ?? "" }] : []),
        ...(hasDisplayValue(project.security) ? [{ key: "Security", value: project.security }] : []),
        ...(hasDisplayValue(project.constructionStatus) ? [{ key: "Building status", value: project.constructionStatus }] : []),
      ]
    : [
        // Defaults, in display order
        ...(project.startingPriceLkr > 0 ? [{ key: "Price range", value: `From ${formatMoney(project.startingPriceLkr, project)}` }] : []),
        { key: "Property type", value: project.type },
        { key: "Beds", value: project.bedrooms },
        { key: "Baths", value: project.bathrooms },
        { key: "SqFt", value: stripSqFt(project.floorAreaRange) },
        { key: "Listing status", value: project.status },
        ...(moveInYear ? [{ key: "Move in", value: moveInYear }] : []),
        ...(project.units > 0 ? [{ key: "Total Units", value: String(project.units) }] : []),
        ...(project.floors > 0 ? [{ key: "Floors", value: String(project.floors) }] : []),
        // Picker-only
        { key: "Building status", value: project.constructionStatus },
        { key: "Address", value: project.location },
        // Developer-entered counts (never a count of plan types).
        ...((project.soldUnits ?? 0) > 0 ? [{ key: "Units sold", value: String(project.soldUnits) }] : []),
        ...((project.availableUnits ?? 0) > 0 ? [{ key: "Units available", value: String(project.availableUnits) }] : []),
        ...(project.floorPlans.length > 0 ? [{ key: "Floor plans", value: String(project.floorPlans.length) }] : []),
        { key: "Road", value: project.road ?? "" },
        { key: "Area", value: project.area ?? "" },
        { key: "Electricity", value: project.electricity ?? "" },
        { key: "Tap water", value: project.tapWater ?? "" },
        ...(project.incentives?.length ? [{ key: "Incentives", value: String(project.incentives.length) }] : []),
        ...(hasDisplayValue(project.parking) ? [{ key: "Parking", value: project.parking }] : []),
        ...(project.carparkLevels ? [{ key: "Carpark levels", value: String(project.carparkLevels) }] : []),
        ...(project.averageUnitPriceLkr ? [{ key: "Avg unit price", value: formatMoney(project.averageUnitPriceLkr, project) }] : []),
        ...(project.averageFloorAreaSqFt ? [{ key: "Avg floor area", value: `${formatArea(project.averageFloorAreaSqFt)} SqFt` }] : []),
        ...(hasDisplayValue(project.ownership) ? [{ key: "Ownership", value: project.ownership }] : []),
        ...(hasDisplayValue(project.ceilingInfo) ? [{ key: "Ceilings", value: project.ceilingInfo ?? "" }] : []),
        ...(hasDisplayValue(project.security) ? [{ key: "Security", value: project.security }] : []),
        ...(hasDisplayValue(project.district) ? [{ key: "District", value: project.district }] : []),
        ...(hasDisplayValue(project.launchDate) ? [{ key: "Sales started", value: new Date(project.launchDate).toLocaleDateString("en-US", { month: "short", year: "numeric" }) }] : []),
      ];

  // "-" is the store's "not provided" placeholder for bedrooms/bathrooms/
  // floorAreaRange — never worth a chip.
  const available = candidates.filter((item) => hasDisplayValue(item.value) && item.value.trim() !== "-");
  const picker: string[] | undefined = floorPlan ? project.floorPlanVisibleStats : project.desktopVisibleStats;
  const stats = picker?.length
    ? available.filter((item) => picker.includes(item.key)).slice(0, PICKER_CHIP_CAP)
    : pickDefaultChips(
        available,
        floorPlan ? DEFAULT_FLOOR_PLAN_STAT_KEYS : DEFAULT_PROJECT_STAT_KEYS,
        floorPlan ? FLOOR_PLAN_STAT_OVERFLOW_KEYS : PROJECT_STAT_OVERFLOW_KEYS,
      );

  // Facts row (owner 2027-01-02): price, then property type, beds, baths, size, parking and district; beds and baths
  // come from the floor plans when there are any. Listing status is left out (the badge shows it). Other facts the
  // developer picked, then a few short real facts (move-in year, floors, units...), fill any gap, EV charging last, up to eight (owner 2027-01-02: "add 2 more").
  if (factsRow && !floorPlan) {
    const range = (values: number[]) => {
      const real = values.filter((value) => value > 0);
      if (!real.length) return "";
      const low = Math.min(...real);
      const high = Math.max(...real);
      return low === high ? String(low) : `${low} - ${high}`;
    };
    const fromPlans: Record<string, string> = {
      Beds: range(project.floorPlans.map((plan) => plan.bedrooms)),
      Baths: range(project.floorPlans.map((plan) => plan.bathrooms)),
    };
    // Balcony: the size range from the floor plans, else "Yes" when Key Features list a balcony.
    const balconySizes = range(project.floorPlans.map((plan) => Math.round(plan.balconySizeSqFt ?? 0)));
    const hasBalcony = (project.unitFeatures ?? []).some((group) => (group.items ?? []).some((item) => /^balcon(y|ies)$/i.test((item.field ?? "").trim())));
    const balcony: StatChip | undefined = balconySizes
      ? { key: "Balcony", value: balconySizes, label: "Balcony, SqFt" }
      : hasBalcony
        ? { key: "Balcony", value: "Yes" }
        : undefined;
    const pick = (key: string): StatChip | undefined =>
      key === "Balcony" ? balcony : fromPlans[key] ? { key, value: fromPlans[key] } : available.find((item) => item.key === key);
    const price = available.find((item) => item.key === "Price range");
    const facts = FACTS_ROW_ORDER.map(pick).filter((item): item is StatChip => Boolean(item));
    const spare = ["Move in", "Floors", "Total Units", "Floor plans", "Units available", "Ownership", "Sales started"];
    // Statuses are on the badges already (owner 2027-01-02: "we don't need it because it's already on the badge").
    const onBadge = ["Listing status", "Building status", "Construction status"];
    const ev: StatChip[] = project.amenities.some((amenity) => amenity.name === "EV Charging") ? [{ key: "EV charging", value: "Yes" }] : [];
    // District only fills a gap now (it gave way to Balcony), after everything else.
    const district = available.filter((chip) => chip.key === "District");
    for (const item of [...stats.filter((chip) => chip.key !== "District"), ...available.filter((chip) => spare.includes(chip.key)), ...ev, ...district]) {
      if (facts.length >= FACTS_ROW_MAX) break;
      if (item.key === "Price range" || onBadge.includes(item.key) || facts.some((fact) => fact.key === item.key)) continue;
      facts.push(item);
    }
    const shown = facts.slice(0, FACTS_ROW_MAX).map((item) => {
      // "(total area)" moves into the label so the size stays on one line.
      if (item.key === "SqFt" && item.value.includes("(total area)")) return { ...item, value: item.value.replace(/\s*\(total area\)/, ""), label: "SqFt, total area" };
      // A long parking note (the fact sheet keeps it) shows as "Available" (owner 2027-01-02: "too much text").
      if (item.key === "Parking" && item.value.length > 14 && !/^\s*no\b/i.test(item.value)) return { ...item, value: "Available" };
      return item;
    });
    stats.splice(0, stats.length, ...(price ? [price] : []), ...shown);
  }

  const mobileVisibleKeys = new Set<string>(
    project.mobileVisibleStats?.length
      ? project.mobileVisibleStats
      : stats.slice(0, DEFAULT_MOBILE_CHIP_CAP).map((item) => item.key)
  );

  // The facts row on phones: the price and the first six facts, two across (owner 2027-01-02: "on desktop 8 and on mobile 6").
  if (factsRow && !floorPlan) {
    mobileVisibleKeys.clear();
    const hasPrice = stats[0]?.key === "Price range";
    for (const item of stats.slice(0, (hasPrice ? 1 : 0) + 6)) mobileVisibleKeys.add(item.key);
  }
  // Phones: when the facts don't fill the last pair, the last shown box goes full width (owner 2027-01-02:
  // "if you don't have data for 6, just make the last box into a full width"). Never filled with made-up facts.
  let phoneWideKey = "";
  if (factsRow && !floorPlan) {
    const shownFacts = stats.filter((item, index) => mobileVisibleKeys.has(item.key) && !(index === 0 && item.key === "Price range"));
    if (shownFacts.length % 2 === 1) phoneWideKey = shownFacts[shownFacts.length - 1].key;
  }

  if (!stats.length) return null;

  return (
    <div
      className="listing-hero-stats-chips stats-chips-mobile-limited"
      role="list"
      aria-label="Project summary stats"
      style={factsRow && !floorPlan ? ({ "--facts-rest": Math.max(stats.length - 1, 1) } as React.CSSProperties) : undefined}
      data-price-first={factsRow && !floorPlan && stats[0]?.key === "Price range" ? "" : undefined}
    >
      {stats.map((item) => {
        const houseType = item.key === "Property type" && /house|villa|bungalow/i.test(item.value);
        const Icon = factsRow && !floorPlan ? (houseType ? House : FACTS_ROW_ICON[item.key] ?? STAT_CHIP_ICON[item.key] ?? Building2) : STAT_CHIP_ICON[item.key] ?? Building2;
        const label = t(item.label ?? statDisplayLabel(item.key));
        return (
          <div key={item.key} role="listitem" className={`listing-hero-stat-chip${mobileVisibleKeys.has(item.key) ? " mobile-stat-visible" : ""}${item.key === phoneWideKey ? " facts-row-phone-wide" : ""}`}>
            <Icon className="listing-hero-stat-chip-icon" aria-hidden="true" />
            <div className="listing-hero-stat-chip-content">
              <span className="listing-hero-stat-chip-value">{tPrice(t(item.value))}</span>
              <span className="listing-hero-stat-chip-label">{label}</span>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function StatsContactCard({ project, developer, requestInfoVariant = "standard" }: { project: Project; developer?: Developer; requestInfoVariant?: "standard" | "inquiry" }) {
  const { t } = useListingT();
  const [requestInfoOpen, setRequestInfoOpen] = useState(false);
  const name = developer?.name ?? project.developerName ?? project.contact.name;
  const projectSocialEntries = Object.entries(project.socialLinks ?? {}).filter(([, url]) => hasDisplayValue(url)) as [string, string][];
  const developerSocialEntries = Object.entries(developer?.socialLinks ?? {}).filter(([, url]) => hasDisplayValue(url)) as [string, string][];
  // WhatsApp gets its own tracked button in the card CTAs (tracked like phone
  // clicks), so it's dropped from the social icon strip to avoid showing twice.
  const contactWhatsAppHref = listingWhatsAppHref(project.socialLinks?.whatsapp ?? developer?.socialLinks?.whatsapp, project.name);
  const socialEntries = (projectSocialEntries.length > 0 ? projectSocialEntries : developerSocialEntries)
    .filter(([platform]) => platform !== "whatsapp"); // WhatsApp is only ever the tracked button below, never an icon (owner, 2026-12-09)

  return (
    <div className="stats-contact-card">
      {developer?.logo ? (
        <Image src={developer.logo} alt={name} width={140} height={70} className="stats-contact-card-logo" />
      ) : null}

      <div className="stats-contact-card-body">
        <Link href={developer ? `/developers/${developer.slug}` : `/projects/${project.slug}`} className="stats-contact-card-name">
          {name}
        </Link>
        {developer?.respondsWithinHour ? (
          <span className="listing-badge-pill badge-responder stats-contact-card-badge" title="Answered at least 80% of inquiries within an hour over the last 90 days">
            <Zap className="h-3 w-3" aria-hidden="true" /> {t("Responds within 24 hours")}
          </span>
        ) : null}
        {isPaidPackageTier(project.package) ? (
          <span className="listing-badge-pill badge-featured stats-contact-card-badge" title={FEATURED_TOOLTIP}>
            <Star className="h-3 w-3" aria-hidden="true" fill="currentColor" /> {t(FEATURED_LABEL)}
          </span>
        ) : null}
        {developer?.domainVerified ? (
          <span className="listing-badge-pill badge-verified stats-contact-card-badge" title={VERIFIED_DEVELOPER_TOOLTIP} aria-label={`${VERIFIED_DEVELOPER_LABEL}. ${VERIFIED_DEVELOPER_TOOLTIP}`}>
            <Check className="h-3 w-3" aria-hidden="true" /> {t(VERIFIED_DEVELOPER_LABEL)}
          </span>
        ) : null}

        {/* Email intentionally not shown here (owner, 2026-11-09): buyers reach the developer through Request info or WhatsApp. */}
        {hasDisplayValue(project.contact?.address) ? (
          <span className="stats-contact-card-row">
            <MapPin className="h-4 w-4" aria-hidden="true" /> {project.contact.address}
          </span>
        ) : null}
        {hasDisplayValue(project.contact?.hours) ? (
          <span className="stats-contact-card-row">
            <Clock3 className="h-4 w-4" aria-hidden="true" /> {project.contact.hours}
          </span>
        ) : null}
        {/* No separate "Chat on WhatsApp" row here (owner, 2026-12-06): the WhatsApp button below already covers it. */}
      </div>

      {socialEntries.length > 0 ? (
        <div className="stats-contact-card-social" aria-label="Social media">
          {socialEntries.map(([platform, url]) => {
            const Icon = SOCIAL_ICON[platform];
            if (!Icon) return null;
            return (
              <a key={platform} href={url} target="_blank" rel="noreferrer noopener" aria-label={`Visit us on ${platform}`} onClick={() => trackEvent("click_social", { platform, listing_id: project.slug, ...(project.developerSlug ? { developer_slug: project.developerSlug } : {}) })} className="stats-contact-card-social-link">
                <Icon className="h-4 w-4" />
              </a>
            );
          })}
        </div>
      ) : null}

      <div className="stats-contact-card-ctas">
        {contactWhatsAppHref ? (
          <a
            href={contactWhatsAppHref}
            target="_blank"
            rel="noopener noreferrer"
            className="stats-contact-card-btn stats-contact-card-btn-whatsapp"
            onClick={(event) => captureWhatsAppClick(event, contactWhatsAppHref, project)}
          >
            <MessageCircle className="h-4 w-4" aria-hidden="true" /> WhatsApp
          </a>
        ) : null}
        <button type="button" className="stats-contact-card-btn" onClick={() => setRequestInfoOpen(true)}>
          {t("Request info")}
        </button>
      </div>

      <RequestInfoDialog open={requestInfoOpen} onClose={() => setRequestInfoOpen(false)} project={project} variant={requestInfoVariant} whatsappHref={contactWhatsAppHref} />
    </div>
  );
}

/** Short "Rs. 5.2M" style label for plot prices. */
export const compactLkrLabel = (amount: number): string => compactLkr(amount);

export function RequestInfoDialog({
  open,
  onClose,
  project,
  floorPlan,
  variant = "standard",
  defaultMessage = "",
}: {
  open: boolean;
  onClose: () => void;
  project: Project;
  /** The plan the buyer is looking at (floor-plan pages) — named in the
   * lead and in the developer's alert so they know exactly what was asked about. */
  floorPlan?: FloorPlan;
  /** "inquiry" swaps in the "Send us your inquiry" layout (Name/Email/Contact
   * Number/Message field order, a marketing opt-in checkbox) used on the
   * land detail page. "brochure" keeps the standard layout but swaps the
   * title/subtitle/submit copy and default lead message for the brochure
   * pill on the hero media bar. Everywhere else keeps the original layout. */
  variant?: "standard" | "inquiry" | "brochure";
  /** Pre-filled message (e.g. the plots a buyer selected). The parent re-keys the dialog when it changes. */
  defaultMessage?: string;
  /** Unused since 2026-11-18 (the "Get price on WhatsApp" button was removed from this form); callers may still pass it. */
  whatsappHref?: string | null;
}) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  // The message box is pre-filled so a buyer can just send (owner, 2026-11-19: "the box with hi, I'm interested in this"); a plot selection overrides it.
  const askSubject = floorPlan ? `${describeFloorPlanForLead(floorPlan)} at ${project.name}` : project.name;
  const [message, setMessage] = useState(defaultMessage || (variant === "brochure" ? `Hi, I'd like the brochure for ${askSubject}.` : `Hi, I'm interested in ${askSubject}. Please send me more details.`));
  const [phoneValue, setPhoneValue] = useState<PhoneValue>({ country: DEFAULT_PHONE_COUNTRY, national: "" });
  const [interests, setInterests] = useState<string[]>([]); // the unticked-by-default marketing box (Canada's anti-spam law needs an explicit tick)
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [fieldErrors, setFieldErrors] = useState<{ name?: string; phone?: string; email?: string }>({});
  const formRef = useRef<HTMLFormElement>(null);
  const focusedFields = useRef(new Set<string>());
  const isBrochure = variant === "brochure";
  const thankYouRouter = useRouter();
  // One short form everywhere: project Contact Us, Brochure and the land inquiry all ask email then name, no phone (owner, 2026-11-18).
  const formType = isBrochure ? "brochure" : variant === "inquiry" ? "inquiry" : "request_info";

  useEffect(() => {
    if (!open) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSubmitted(false);
    setErrorMessage("");
    setFieldErrors({});
    focusedFields.current.clear();
  }, [open]);

  useEffect(() => {
    if (!open) return;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  if (!open) return null;

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    // Say exactly what is wrong, next to the field, instead of the browser's generic "fill out this field".
    const errors: { name?: string; phone?: string; email?: string } = {};
    if (!name.trim()) errors.name = "Please enter your name so the developer knows who to reply to.";
    if (!email.trim()) errors.email = "Please enter your email so the developer can reply to you.";
    else if (!/^\S+@\S+\.\S+$/.test(email.trim())) errors.email = "That email does not look right. It should look like name@example.com.";
    const typedPhone = phoneValue.national.trim().length > 0;
    const phone = typedPhone && isPlausiblePhone(phoneValue.country, phoneValue.national) ? buildInternationalPhone(phoneValue.country, phoneValue.national) : null;
    if (typedPhone && !phone) errors.phone = phoneValue.country === "LK" ? "That number does not look right. Type your mobile number without the first 0, for example 77 123 4567." : "That number does not look right. Please check it and the country code.";
    else if (!phone && wantsWhatsAppUpdates(interests)) errors.phone = "Please enter your WhatsApp number so we can send you new listings.";
    if (errors.name || errors.email || errors.phone) {
      setFieldErrors(errors);
      if (errors.email) formRef.current?.querySelector<HTMLInputElement>("#request-info-email")?.focus();
      else if (errors.name) formRef.current?.querySelector<HTMLInputElement>("#request-info-name")?.focus();
      else if (errors.phone) formRef.current?.querySelector<HTMLInputElement>(".request-info-phone-row input")?.focus();
      return;
    }
    setFieldErrors({});
    setSubmitting(true);
    setErrorMessage("");

    try {
      const planLabel = floorPlan ? describeFloorPlanForLead(floorPlan) : "";
      const subject = planLabel ? `${planLabel} at ${project.name}` : project.name;
      // One id for this lead's Meta Pixel event, also sent with the lead so a server-side copy of the event can use the same id.
      const metaEventId = newMetaEventId();
      const response = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          phone: phone ?? "",
          marketingOptIn: interests.some((v) => v !== "whatsapp"),
          interests,
          preferredContactMethod: "Email",
          message: message.trim() || (isBrochure ? `Brochure request for ${subject}` : `Request info for ${subject}`),
          projectSlug: project.slug,
          developerSlug: project.developerSlug,
          sessionId: getSessionId(),
          trafficSource: getTrafficSource(),
          utm: getStoredUtmParams(),
          isBrochureRequest: isBrochure,
          floorPlanName: planLabel || undefined,
          metaEventId,
        }),
      });

      if (!response.ok) {
        const data = await response.json().catch(() => null);
        setErrorMessage(data?.error ?? "Unable to send your request. Please try again.");
        return;
      }

      setSubmitted(true);
      recordFeaturedLead({ projectSlug: project.slug, developerSlug: project.developerSlug }); // credits the lead to the Featured placement the visitor clicked, if it was this listing or this developer
      const { utm_campaign } = getStoredUtmParams();
      trackEvent("generate_lead", {
        listing_id: project.slug,
        listing_name: project.name,
        ...(project.developerSlug ? { developer_slug: project.developerSlug } : {}),
        traffic_source: getTrafficSource(),
        landing_page: getLandingPage(),
        form_type: formType,
        ...(utm_campaign ? { utm_campaign } : {}),
      }, metaEventId); // also the Meta Pixel "Lead" event (brochure or form), only reached after the lead was saved

      // Best-effort: start the download right away instead of making them
      // click "Download Brochure" again below — kept as a visible fallback
      // since a window.open() this far into an async handler can still get
      // blocked by the browser's popup blocker in some cases.
      if (isBrochure && project.brochureUrl) {
        logListingEvent("/api/events/brochure-download", "download_brochure", project.slug, project.name, project.developerSlug);
        window.open(project.brochureUrl, "_blank", "noopener,noreferrer");
      }
      // Then on to the thank-you page (owner, 2026-11-21): confirmation, the brochure button again, featured and similar listings.
      const thanksKind = window.location.pathname.startsWith("/land") ? "&kind=land" : "";
      thankYouRouter.push(`/thank-you?project=${encodeURIComponent(project.slug)}&type=${isBrochure ? "brochure" : variant === "inquiry" ? "inquiry" : "request"}${thanksKind}`);
    } catch {
      setErrorMessage("Unable to send your request. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  // Which field did people stop at? One event per field, the first time it is tapped in each opening of the form.
  const onFieldFocus = (field: string, input?: HTMLElement | null) => {
    if (!focusedFields.current.has(field)) {
      focusedFields.current.add(field);
      logListingInteraction("form_field_focus", project.slug, field);
      trackEvent("form_field_focus", {
        field_name: field,
        form_type: formType,
        listing_id: project.slug,
        listing_name: project.name,
        ...(project.developerSlug ? { developer_slug: project.developerSlug } : {}),
      });
    }
    // On a phone the keyboard rises over the lower half: bring the tapped field (and the buttons below it) into view.
    if (input && typeof window !== "undefined" && window.matchMedia("(max-width: 520px)").matches) {
      window.setTimeout(() => input.scrollIntoView({ block: "center", behavior: "smooth" }), 350);
    }
  };

  // Drawn straight in <body> (a portal): inside the listing page it sat in a layer below the phone's bottom tab bar, which then showed
  // through under the window (owner, 2026-11-09).
  return createPortal(
    <div className="request-info-overlay" role="dialog" aria-modal="true" aria-label="Contact us" onClick={onClose}>
      <div className="request-info-dialog request-info-dialog-brochure" onClick={(event) => event.stopPropagation()}>
        <div className="request-info-topbar">
          <p className="request-info-topbar-title">{isBrochure ? "Download Brochure" : "Request information"}</p>
          <button type="button" className="request-info-close" aria-label="Close" onClick={onClose}><X className="h-5 w-5" /></button>
        </div>

        <div className="request-info-listing request-info-listing-brochure">
          <Image src={project.heroImage} alt={project.name} width={640} height={360} sizes="(max-width: 700px) 100vw, 64px" className="request-info-listing-image" />
          {(
            <div className="request-info-listing-text">
              <p className="request-info-listing-title">{project.name}</p>
              <p className="request-info-listing-address">{listingAddress(project)}</p>
            </div>
          )}
        </div>

        {submitted ? (
          <div className="request-info-success">
            <h2>{isBrochure ? "Brochure ready" : "Request sent"}</h2>
            <p>
              {isBrochure
                ? project.brochureUrl
                  ? `Thanks, ${name.split(" ")[0] || "there"} — your download should start automatically.${email ? ` We've also emailed a copy to ${email}.` : ""}`
                  : `Thanks, ${name.split(" ")[0] || "there"} — we don't have a digital brochure for ${project.name} yet, but the developer will send you the details shortly.`
                : `Thanks, ${name.split(" ")[0] || "there"} — the developer of ${project.name} will reach out to you by email shortly.`}
            </p>
            {isBrochure && project.brochureUrl ? (
              <Button
                type="button"
                onClick={() => {
                  logListingEvent("/api/events/brochure-download", "download_brochure", project.slug, project.name, project.developerSlug);
                  window.open(project.brochureUrl, "_blank", "noopener,noreferrer");
                }}
              >
                Download Brochure
              </Button>
            ) : null}
            <Button type="button" onClick={onClose}>Close</Button>
            <AlsoLike slug={project.slug} />
          </div>
        ) : (
          <form ref={formRef} onSubmit={onSubmit} noValidate className="request-info-body">
            <p className="request-info-lead">The developer will contact you. Phone is optional.</p>

            <label className="request-info-field">
                <span>Email<span className="request-info-star">*</span></span>
                <input
                  id="request-info-email"
                  type="email"
                  inputMode="email"
                  value={email}
                  onChange={(event) => { setEmail(event.target.value); if (fieldErrors.email) setFieldErrors((e) => ({ ...e, email: undefined })); }}
                  onFocus={(event) => onFieldFocus("email", event.currentTarget)}
                  autoComplete="email"
                  aria-invalid={fieldErrors.email ? true : undefined}
                  placeholder="Enter your email"
                />
                {fieldErrors.email ? <span className="request-info-field-error" role="alert">{fieldErrors.email}</span> : null}
              </label>

            <label className="request-info-field">
              <span>Name<span className="request-info-star">*</span></span>
              <input
                id="request-info-name"
                value={name}
                onChange={(event) => { setName(event.target.value); if (fieldErrors.name) setFieldErrors((e) => ({ ...e, name: undefined })); }}
                onFocus={(event) => onFieldFocus("name", event.currentTarget)}
                autoComplete="name"
                autoCapitalize="words"
                aria-invalid={fieldErrors.name ? true : undefined}
                aria-describedby={fieldErrors.name ? "request-info-name-error" : undefined}
                placeholder="Enter your name"
              />
              {fieldErrors.name ? <span id="request-info-name-error" className="request-info-field-error" role="alert">{fieldErrors.name}</span> : null}
            </label>


            <div className="request-info-field" onFocusCapture={(event) => onFieldFocus("phone", event.target as HTMLElement)}>
              <span id="request-info-phone-label" className="sr-only">Phone number (optional)</span>
              <PhoneField value={phoneValue} onChange={(next) => { setPhoneValue(next); if (fieldErrors.phone) setFieldErrors((e) => ({ ...e, phone: undefined })); }} labelId="request-info-phone-label" placeholder="Phone number (optional)" />
              {fieldErrors.phone ? <span className="request-info-field-error" role="alert">{fieldErrors.phone}</span> : null}
            </div>

            <label className="request-info-field request-info-message-field">
              <span className="sr-only">Your message</span>
              <textarea value={message} onChange={(event) => setMessage(event.target.value.slice(0, 900))} onFocus={(event) => onFieldFocus("message", event.currentTarget)} rows={4} placeholder="Your message" />
            </label>

            <UpdatesOptIn value={interests} onChange={setInterests} />

            {errorMessage ? <p className="request-info-error" role="alert">{errorMessage}</p> : null}

            <div className="request-info-actions">
              <p className="request-info-promise">By clicking Submit, you agree that the developer and LankaNewHomes may contact you about this listing. See our <Link href="/privacy" className="underline">Privacy Policy</Link>.</p>
              <div className="request-info-actions-row">
                <button type="submit" className="request-info-submit-big" disabled={submitting}>
                  <span className="request-info-submit-icon" aria-hidden="true"><ArrowRight size={16} strokeWidth={2.5} /></span>
                  {submitting ? "Sending..." : isBrochure ? "Download Brochure" : "Submit Form"}
                </button>
              </div>
            </div>
          </form>
        )}
      </div>
    </div>,
    document.body,
  );
}

export function ProjectSummary({ project }: { project: Project }) {
  const rows = [
    ["Starting Price", formatMoney(project.startingPriceLkr, project)],
    ["Bedrooms", project.bedrooms],
    ["Bathrooms", project.bathrooms],
    ["Floor Area", project.floorAreaRange],
    ["Completion", String(project.completionYear)],
    ["Units", String(project.units)],
    ["Floors", String(project.floors)],
    ["Status", project.status],
    ["Developer", project.developerName],
  ];
  return (
    <section className="grid gap-3 border border-stone-200 bg-white p-4 md:grid-cols-3">
      {rows.map(([k, v]) => (
        <div key={k as string} className="border-b border-stone-100 pb-2 md:border-b-0">
          <p className="text-xs uppercase tracking-wide text-stone-500">{k}</p>
          <p className="text-sm font-medium text-stone-900">{v}</p>
        </div>
      ))}
    </section>
  );
}

export function ProjectStats({ project }: { project: Project }) {
  return <ProjectSummary project={project} />;
}

export function FloorPlanCard({ floorPlan, project }: { floorPlan: FloorPlan; project?: Project }) {
  return (
    <article className="grid gap-3 border border-stone-200 bg-white p-3">
      <Image src={floorPlan.image} alt={floorPlan.planName} width={1000} height={600} className="h-44 w-full object-cover" />
      <h4 className="text-base font-semibold">{floorPlan.planName}</h4>
      <p className="text-sm text-stone-700">{[floorPlan.bedrooms > 0 ? `${floorPlan.bedrooms} Bed` : "", floorPlan.bathrooms > 0 ? `${floorPlan.bathrooms} Bath` : "", floorPlan.floorAreaSqFt > 0 ? `${floorPlan.floorAreaSqFt.toLocaleString("en-US")} sq.ft` : ""].filter(Boolean).join(" • ")}</p>
      <p className="text-sm font-medium">From {formatMoney(floorPlan.startingPriceLkr, project)}</p>
      <StatusBadge status={floorPlan.availability} />
    </article>
  );
}

export function FloorPlanBrowser({ floorPlans }: { floorPlans: FloorPlan[] }) {
  const [active, setActive] = useState<number>(1);
  const tabs = [1, 2, 3, 4];
  const filtered = useMemo(() => floorPlans.filter((f) => f.bedrooms === active), [floorPlans, active]);
  return (
    <section className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {tabs.map((b) => (
          <button key={b} onClick={() => setActive(b)} className={`border px-3 py-1 text-sm ${active === b ? "border-stone-900 bg-stone-900 text-white" : "border-stone-300"}`}>
            {b} Bedroom
          </button>
        ))}
      </div>
      <div className="grid gap-4 md:grid-cols-3">
        {filtered.length ? filtered.map((f) => <FloorPlanCard key={f.id} floorPlan={f} />) : <p className="text-sm text-stone-600">No floor plans in this category.</p>}
      </div>
    </section>
  );
}

export function AmenityGrid({ amenities }: { amenities: Amenity[] }) {
  return (
    <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
      {amenities.map((a) => {
        const Icon = amenityIcons[a.name] ?? Building2;
        return (
          <div key={a.name} className="flex items-center gap-2 border border-stone-200 bg-white px-3 py-2 text-sm">
            <Icon className="h-4 w-4 text-stone-700" />{a.name}
          </div>
        );
      })}
    </div>
  );
}

export function PricingInformationLayout({ project, floorPlan }: { project: Project; floorPlan?: FloorPlan }) {
  const { t, tPrice } = useListingT();
  // Owner, 2026-10-01: the payment packages are long — show the first three,
  // the rest behind "View more".
  const [showAllPackages, setShowAllPackages] = useState(false);
  const pricingHistory = project.pricingHistory?.filter((entry) => hasDisplayValue(entry.date) || hasDisplayValue(entry.note)) ?? [];
  const incentives = project.incentives?.filter((item) => hasDisplayValue(item)) ?? [];
  const depositStructure = project.depositPaymentStructure ?? project.paymentPlan;
  const allPaymentLines = project.paymentPlanItems?.filter((item) => hasDisplayValue(item)).length
    ? project.paymentPlanItems.filter((item) => hasDisplayValue(item))
    : (depositStructure ?? "").split(";").map((item) => item.trim()).filter((item) => hasDisplayValue(item));
  // Owner, 2026-10-01: Gangani's published payment packages (A, B, C, A1,
  // B1 — lines starting "Package …") show in their own column/card, apart
  // from the listing's own deposit/payment lines.
  // Package headings look like "Package A — 6 or 12 months interest-free"; the
  // lines after a heading (until the next one) are that package's rows.
  const isPackageHeading = (line: string) => /^Package\s\w+\s—\s/.test(line);
  const firstPackage = allPaymentLines.findIndex(isPackageHeading);
  // One payment term per row (owner, 2026-10-03): "LKR 1,000,000 reservation, 30% down payment, then the 70% balance…"
  // splits at the commas that start a new term (a figure, "then …") as well as at sentences and semicolons.
  const splitTerms = (text: string) =>
    splitSentences(text).flatMap((line) => line.split(/\s*;\s*/)).flatMap((line) => line.split(/,\s+(?=then\b|\d[\d.,]*\s?%|Rs\.?\s?\d|LKR\s?\d)/i)).map((line) => line.replace(/^then\s+/i, "").trim()).filter(Boolean);
  const basePaymentLines = (firstPackage < 0 ? allPaymentLines : allPaymentLines.slice(0, firstPackage)).flatMap((line) => splitTerms(line));
  // Payment structure reads as one list, a term per line (owner, 2026-10-03):
  //   LKR 1,000,000 reservation / 30% down payment / 22 monthly instalments for the 70% balance
  const reservationLine = hasDisplayValue(project.reservationDeposit)
    ? (/^(?:rs\.?|lkr)?\s?[\d,.]+(?:\s*(?:million|mn))?$/i.test(project.reservationDeposit!.trim()) ? `${project.reservationDeposit!.trim()} reservation` : project.reservationDeposit!.trim())
    : "";
  const downPaymentLine = hasDisplayValue(project.downPayment)
    ? (/down payment|deposit/i.test(project.downPayment!) ? project.downPayment!.trim() : project.downPayment!.trim().replace(/^(\d+(?:\.\d+)?%|(?:rs\.?|lkr)\s?[\d,.]+(?:\s*(?:million|mn))?)/i, "$1 down payment"))
    : "";
  const structureTerms = [reservationLine, downPaymentLine, ...(hasDisplayValue(project.installmentSchedule) ? splitTerms(project.installmentSchedule ?? "") : [])].filter(Boolean);
  const paymentLines = [...structureTerms, ...basePaymentLines.filter((line) => !structureTerms.some((term) => term.toLowerCase() === line.toLowerCase()))];
  const packageGroups: { title: string; rows: string[] }[] = [];
  if (firstPackage >= 0) {
    for (const line of allPaymentLines.slice(firstPackage)) {
      if (isPackageHeading(line)) packageGroups.push({ title: line, rows: [] });
      else packageGroups[packageGroups.length - 1]?.rows.push(...splitSentences(line));
    }
  }
  const includedUtilities = project.includedUtilities?.filter((item) => hasDisplayValue(item)) ?? [];
  const paidUtilities = project.paidUtilities?.filter((item) => hasDisplayValue(item.label) && hasDisplayValue(item.value)) ?? [];
  const addOns = project.pricingAddOns?.filter((item) => hasDisplayValue(item.label) && hasDisplayValue(item.value)) ?? [];
  const pricingNotes = project.pricingNotes?.filter((note) => hasDisplayValue(note)) ?? [];

  const perPerch = Boolean(project.isLand) && /per perch/i.test(project.priceRange ?? "");
  const pricingFields = [
    { label: "Price range", value: perPerch && /\d\s-\s\d/.test(project.priceRange ?? "") ? `Rs. ${project.priceRange}` : "" },
    { label: "Unit price range", value: project.availablePlanPrices },
    { label: "Pricing coming soon", value: project.pricingComingSoon },
    { label: "Price per sq ft", value: project.averagePricePerSqft },
    { label: "Maintenance / management fee", value: project.monthlyMaintenancePerSqft },
    { label: "Taxes & government charges", value: project.propertyTax },
    { label: "Parking fee", value: project.parkingCost },
    { label: "Storage cost", value: project.storageCost },
    { label: "ⓘ Co-op fee realtors", value: project.coopFeeRealtors },
    { label: "Expected rental income", value: project.rentalIncome },
    { label: "Reservation request", value: project.reservationFee },
    { label: "Payment plan", value: project.paymentPlan && project.paymentPlan.trim() !== (project.depositPaymentStructure ?? "").trim() && project.depositPaymentStructure ? project.paymentPlan : "" },
    { label: "Mortgage / financing", value: project.financingOptions },
    { label: "Legal / transfer fees", value: project.legalFees },
    { label: "Utility / connection fees", value: project.utilityFees },
    { label: "Other applicable fees", value: project.otherFees },
    { label: "Price valid until", value: project.priceValidUntil },
    { label: "Last updated", value: /^\d{4}-\d{2}-\d{2}$/.test(project.pricingUpdated ?? "") ? new Date(`${project.pricingUpdated}T00:00:00Z`).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" }) : project.pricingUpdated },
  ].filter((field) => hasDisplayValue(field.value) && !(floorPlan && field.label === "Unit price range"));

  // On a floor-plan / plot page, this plan's own price figures come first; the
  // project's pricing info (average, deposit structure, fees, add-ons…) follows
  // as the fallback for whatever the plan doesn't publish (owner, 2026-09-21).
  const digits = (value: string | undefined) => (value ?? "").replace(/\D/g, "");
  const planPerSqft = floorPlan && (floorPlan.pricePerSqFtLkr ?? 0) > 0 ? `${formatMoney(floorPlan.pricePerSqFtLkr as number, project)} / SqFt` : "";
  const planFields = floorPlan
    ? [
        // Skip when it just repeats the project's "Average price per sqft".
        { label: "Price per sq ft (this plan)", value: digits(planPerSqft) && digits(planPerSqft) === digits(project.averagePricePerSqft) ? "" : planPerSqft },
        { label: "Maintenance (this plan)", value: (floorPlan.maintenancePerMonthLkr ?? 0) > 0 ? `${formatMoney(floorPlan.maintenancePerMonthLkr as number, project)} / month` : "" },
        { label: "Deposit (this plan)", value: floorPlan.deposit ?? "" },
      ].filter((field) => hasDisplayValue(field.value))
    : [];
  pricingFields.unshift(...planFields);
  // "…Penthouses are sold out." is availability, not a price: it gets its own row (owner, 2026-10-03).
  const soldOutRows: { label: string; value: string }[] = [];
  for (const field of pricingFields) {
    if (field.label !== "Unit price range" && field.label !== "Price range") continue;
    const lines = splitSentences(field.value);
    const sold = lines.filter((line) => /sold[- ]out/i.test(line));
    if (!sold.length) continue;
    field.value = lines.filter((line) => !/sold[- ]out/i.test(line)).join("\n");
    // "Junior Penthouse, 4/5-Bedroom, and 5-Bedroom Penthouse units are sold out." → one "<type>: Sold out" line each.
    const perType = sold.flatMap((line) => {
      const m = line.match(/^(.*?)\s+units?\s+(?:are|is)\s+sold[- ]out\.?$/i);
      return m ? m[1].split(/,\s*(?:and\s+)?|\s+and\s+/).map((name) => `${name.trim()}: Sold out`).filter((x) => x !== ": Sold out") : [line];
    });
    soldOutRows.push({ label: "Sold out", value: perType.join("\n") });
  }
  pricingFields.push(...soldOutRows);
  // Three columns (owner, 2026-10-03): Pricing & fees | Payment & deposit | Additional fees & charges.
  const PAYMENT_LABELS = ["Reservation request", "Payment plan", "Deposit (this plan)"];
  const FEE_LABELS = ["Parking fee", "Maintenance / management fee", "Maintenance (this plan)", "Legal / transfer fees", "Taxes & government charges", "Utility / connection fees", "Storage cost", "ⓘ Co-op fee realtors", "Other applicable fees"];
  const paymentFields = pricingFields.filter((field) => PAYMENT_LABELS.includes(field.label));
  const financingField = pricingFields.find((field) => field.label === "Mortgage / financing");
  const feeFields = pricingFields.filter((field) => FEE_LABELS.includes(field.label));
  const mainFields = pricingFields.filter((field) => hasDisplayValue(field.value) && ![...PAYMENT_LABELS, ...FEE_LABELS, "Mortgage / financing"].includes(field.label));

  // Every listing gets a Pricing section — the sticky nav always links to
  // #pricing, and a buyer looks for price first. These rows come from
  // figures already in the record (the developer's own starting price and
  // per-plan prices), so the card is never empty even before an editor
  // fills the fee fields; when there is genuinely nothing, it says so.
  // On a floor-plan page the block describes that plan only (owner, 2026-09-21):
  // its own starting price and only its own plan-price line, not the whole
  // project's list. A plan with no price of its own falls back to the project's.
  const startingPriceLkr = floorPlan && floorPlan.startingPriceLkr > 0 ? floorPlan.startingPriceLkr : project.startingPriceLkr;
  // A land priced per perch (Gangani, Prime Lands…) says so — "From Rs. 300,000
  // per perch", with the full range as its own row.
  const startingPrice = startingPriceLkr > 0 ? `From ${formatMoney(startingPriceLkr, project)}${perPerch ? " per perch" : ""}` : "";
  const planPrices = (floorPlan ? project.floorPlans.filter((plan) => plan.id === floorPlan.id) : project.floorPlans)
    .filter((plan) => plan.startingPriceLkr > 0)
    .map((plan) => `${plan.planName} — ${formatMoney(plan.startingPriceLkr, project)}`);
  const hasAnyPricingDetail = Boolean(startingPrice) || planPrices.length > 0 || addOns.length > 0 || pricingFields.length > 0 || pricingHistory.length > 0 || includedUtilities.length > 0 || paidUtilities.length > 0;

  const hasPricingCard = true;
  const hasDepositCard = paymentLines.length > 0 || paymentFields.length > 0 || Boolean(financingField);
  const hasFeesCard = feeFields.length > 0;
  const hasIncentivesCard = incentives.length > 0;
  // Banks the developer names as partners for buyer loans (comma or semicolon separated in the bankingPartners field).
  const bankingPartners = (project.bankingPartners ?? "").split(/[;,]/).map((bank) => bank.trim()).filter((bank) => hasDisplayValue(bank));
  const hasBankingCard = bankingPartners.length > 0;

  return (
    <section className="space-y-4">
      <div className="relative mx-auto w-full max-w-290 overflow-hidden border border-[#c9ddf5] bg-[#eef4fc] px-6 py-8 sm:px-8 sm:py-10 lg:px-12 lg:py-12">
        <div
          className="pointer-events-none absolute inset-0 opacity-45"
          aria-hidden="true"
          style={{
            backgroundImage: [
              "repeating-linear-gradient(0deg, transparent 0 36px, rgba(78,120,161,0.16) 36px 37px)",
              "repeating-linear-gradient(90deg, transparent 0 36px, rgba(78,120,161,0.16) 36px 37px)",
              "linear-gradient(rgba(120,155,188,0.16) 1px, transparent 1px)",
              "linear-gradient(90deg, rgba(120,155,188,0.16) 1px, transparent 1px)",
            ].join(","),
            backgroundSize: "100% 100%, 100% 100%, 112px 112px, 112px 112px",
          }}
        />

        <div className="pointer-events-none absolute left-[6%] top-[10%] h-[22%] w-[24%] border border-[#bfd4ec]/70" aria-hidden="true" />
        <div className="pointer-events-none absolute right-[7%] top-[12%] h-[18%] w-[20%] border border-[#bfd4ec]/70" aria-hidden="true" />
        <div className="pointer-events-none absolute right-[15%] bottom-[13%] h-[23%] w-[26%] border border-[#bfd4ec]/70" aria-hidden="true" />

        <div className="relative z-10 grid gap-6 lg:grid-cols-3">
          {hasPricingCard ? (
            <article className="border border-[#c9ddf5] bg-white px-6 py-6 text-[#1f2321] shadow-[0_10px_28px_rgba(36,78,54,0.08)]">
              <h3 className="text-[29px] font-semibold">{t("Pricing & fees")}</h3>

              <div className="mt-7 space-y-4 text-[15px] leading-7">
                {startingPrice ? (
                  <div>
                    <p className="font-semibold">{t("Starting price")}</p>
                    <p>{tPrice(startingPrice)}</p>
                  </div>
                ) : null}
                {planPrices.length > 0 ? (
                  <div>
                    <p className="font-semibold">{t("Plan prices")}</p>
                    <div className="space-y-1">
                      {planPrices.map((line) => <p key={line}>{line}</p>)}
                    </div>
                  </div>
                ) : null}
                {addOns.length > 0 ? (
                  <div>
                    <p className="font-semibold">Optional add-ons</p>
                    <div className="space-y-1">
                      {addOns.map((item) => (
                        <p key={item.label}>{item.label}: {item.value}</p>
                      ))}
                    </div>
                  </div>
                ) : null}
                {!hasAnyPricingDetail ? <p>Contact us for current pricing and availability.</p> : null}
                {/* Editors often type several prices/notes as one paragraph ("2-Bedroom from Rs. …. 3-Bedroom
                    from Rs. …. Penthouses are sold out."); show one row per sentence (owner, 2026-09-23). */}
                {mainFields.map((field) => (
                  <div key={field.label}>
                    <p className="font-semibold">{field.label}</p>
                    <div className="space-y-1">
                      {splitTerms(field.value ?? "").map((line) => <p key={line}>{line}</p>)}
                    </div>
                  </div>
                ))}
                {pricingHistory.length > 0 ? (
                  <div>
                    <p className="font-semibold">Pricing history</p>
                    <div className="space-y-2">
                      {pricingHistory.map((entry) => (
                        <p key={`${entry.date}-${entry.note}`}>{entry.date} - {entry.note}</p>
                      ))}
                    </div>
                  </div>
                ) : null}
                {includedUtilities.length > 0 ? (
                  <div>
                    <p className="font-semibold">Included in maintenance</p>
                    <p>{includedUtilities.join(", ")}</p>
                  </div>
                ) : null}
                {paidUtilities.length > 0 ? (
                  <div>
                    <p className="font-semibold">Paid separately</p>
                    <div className="space-y-1">
                      {paidUtilities.map((item) => (
                        <p key={item.label}>{item.label}: {item.value}</p>
                      ))}
                    </div>
                  </div>
                ) : null}
                {pricingNotes.length > 0 ? (
                  <div className="space-y-2 border-t border-[#c9ddf5] pt-4 text-[13px] leading-6 text-[#5d6560]">
                    {pricingNotes.map((note, index) => <p key={`${note}-${index}`}>{note}</p>)}
                  </div>
                ) : null}
              </div>
            </article>
          ) : null}

          {hasDepositCard ? (
            <article className="border border-[#c9ddf5] bg-white px-6 py-6 text-[#1f2321] shadow-[0_10px_28px_rgba(36,78,54,0.08)]">
              <h3 className="text-[29px] font-semibold">{t("Payment & deposit")}</h3>

              <div className="mt-7 space-y-4 text-[15px] leading-7">
                {paymentFields.map((field) => (
                  <div key={field.label}>
                    <p className="font-semibold">{field.label}</p>
                    <div className="space-y-1">
                      {splitTerms(field.value ?? "").map((line) => <p key={line}>{line}</p>)}
                    </div>
                  </div>
                ))}
                {paymentLines.length > 0 ? (
                  <div>
                    <p className="font-semibold">{t("Payment structure")}</p>
                    <div className="space-y-1">
                      {paymentLines.map((line, index) => <p key={`${line}-${index}`}>{line}</p>)}
                    </div>
                  </div>
                ) : null}
                {financingField ? (
                  <div>
                    <p className="font-semibold">{financingField.label}</p>
                    <div className="space-y-1">
                      {splitSentences(financingField.value ?? "").map((line) => <p key={line}>{line}</p>)}
                    </div>
                  </div>
                ) : null}
              </div>
            </article>
          ) : null}

          {hasBankingCard ? (
            <article className="border border-[#c9ddf5] bg-white px-6 py-6 text-[#1f2321] shadow-[0_10px_28px_rgba(36,78,54,0.08)]">
              <h3 className="text-[29px] font-semibold">Banking partners</h3>

              <div className="mt-7 space-y-4 text-[15px] leading-7">
                <p className="text-[#5d6560]">Banks the developer names as partners for buyer loans.</p>
                <div className="space-y-1">
                  {bankingPartners.map((bank) => <p key={bank}>{bank}</p>)}
                </div>
              </div>
            </article>
          ) : null}

          {hasFeesCard ? (
            <article className="border border-[#c9ddf5] bg-white px-6 py-6 text-[#1f2321] shadow-[0_10px_28px_rgba(36,78,54,0.08)]">
              <h3 className="text-[29px] font-semibold">{t("Additional fees & charges")}</h3>

              <div className="mt-7 space-y-4 text-[15px] leading-7">
                {feeFields.map((field) => (
                  <div key={field.label}>
                    <p className="font-semibold">{field.label}</p>
                    <div className="space-y-1">
                      {splitTerms(field.value ?? "").map((line) => <p key={line}>{line}</p>)}
                    </div>
                  </div>
                ))}
              </div>
            </article>
          ) : null}

          {packageGroups.length > 0 ? (
            <article className="border border-[#c9ddf5] bg-white px-6 py-6 text-[#1f2321] shadow-[0_10px_28px_rgba(36,78,54,0.08)]">
              <h3 className="text-[29px] font-semibold">Payment Packages</h3>

              <div className="mt-7 space-y-4 text-[15px] leading-7">
                {(showAllPackages ? packageGroups : packageGroups.slice(0, PACKAGES_SHOWN)).map((group) => (
                  <div key={group.title}>
                    <p className="font-semibold">{group.title}</p>
                    <div className="space-y-1">
                      {group.rows.map((row) => <p key={row}>{row}</p>)}
                    </div>
                  </div>
                ))}
                {packageGroups.length > PACKAGES_SHOWN ? (
                  <button
                    type="button"
                    className="text-[15px] underline underline-offset-4 hover:text-[#6b6355]"
                    aria-expanded={showAllPackages}
                    onClick={() => setShowAllPackages((open) => !open)}
                  >
                    {showAllPackages ? "View less" : "View more"}
                  </button>
                ) : null}
              </div>
            </article>
          ) : null}

          {hasIncentivesCard ? (
            <article className="border border-[#c9ddf5] bg-white px-6 py-6 text-[#1f2321] shadow-[0_10px_28px_rgba(36,78,54,0.08)]">
              <h3 className="text-[29px] font-semibold">{t("Current Incentives")}</h3>

              <div className="mt-7 space-y-4 text-[15px] leading-7">
                {incentives.map((incentive, index) => (
                  <div key={`${incentive}-${index}`}>
                    <p className="font-semibold">Incentive {index + 1}</p>
                    <p>{incentive}</p>
                  </div>
                ))}
              </div>
            </article>
          ) : null}
        </div>
      </div>
    </section>
  );
}


const PLAN_SORT_OPTIONS = [
  { value: "default", label: "Recommended" },
  { value: "priceAsc", label: "Price: Low to high" },
  { value: "priceDesc", label: "Price: High to low" },
  { value: "bedsAsc", label: "Beds: Low to high" },
  { value: "bedsDesc", label: "Beds: High to low" },
] as const;

type PlanSortValue = typeof PLAN_SORT_OPTIONS[number]["value"];

const planStatusPillClass = (availability: string) =>
  `plans-status-pill${availability === "Sold Out" ? " plans-status-pill-sold" : availability === "Limited" ? " plans-status-pill-booked" : ""}`;

export function PlansAndHomesSection({ project, title = "Floor Plans", excludeFloorPlanId, showQuickMoveIns = true, planHrefBase, showBedBath = true }: { project: Project; title?: string; excludeFloorPlanId?: string; showQuickMoveIns?: boolean; planHrefBase?: string; showBedBath?: boolean }) {
  const { t, tPrice } = useListingT();
  const hrefBase = planHrefBase ?? `/projects/${project.slug}/floor-plans`;
  const [activeTab, setActiveTab] = useState<string>("all");
  const [filterOpen, setFilterOpen] = useState(false);
  const [availabilityFilter, setAvailabilityFilter] = useState<Set<string>>(new Set());
  const [bedroomFilter, setBedroomFilter] = useState<Set<number>>(new Set());
  const [sortBy, setSortBy] = useState<PlanSortValue>("default");
  const [showAllPlans, setShowAllPlans] = useState(false);
  const PLANS_INITIAL_COUNT = 6;

  const floorPlans = useMemo(
    () => (excludeFloorPlanId ? project.floorPlans.filter((plan) => plan.id !== excludeFloorPlanId) : project.floorPlans),
    [project.floorPlans, excludeFloorPlanId]
  );

  const quickMoveIns = useMemo(
    () => floorPlans.filter((plan) => plan.quickMoveIn),
    [floorPlans]
  );

  // Add-on units (e.g. Maison Ceylon's Bungalow Ithiri, bought together with a villa) get their own tab.
  const addOns = useMemo(() => floorPlans.filter((plan) => plan.planType === "ADD ON"), [floorPlans]);

  const availabilityOptions = useMemo(() => Array.from(new Set(floorPlans.filter((plan) => !plan.availabilityUnknown).map((plan) => plan.availability))), [floorPlans]);
  // 0 means "not provided" (e.g. Vauxhall's penthouses) — never offered as a bedroom filter.
  const bedroomOptions = useMemo(() => Array.from(new Set(floorPlans.map((plan) => plan.bedrooms).filter((count) => count > 0))).sort((a, b) => a - b), [floorPlans]);

  const activeFilterCount = availabilityFilter.size + bedroomFilter.size + (sortBy !== "default" ? 1 : 0);

  const toggleSetValue = <T,>(set: Set<T>, setter: (next: Set<T>) => void, value: T) => {
    const next = new Set(set);
    if (next.has(value)) next.delete(value);
    else next.add(value);
    setter(next);
  };

  const resetFilters = () => {
    setAvailabilityFilter(new Set());
    setBedroomFilter(new Set());
    setSortBy("default");
  };

  const visiblePlans = useMemo(() => {
    const base = activeTab === "quickMoveIns"
      ? quickMoveIns
      : activeTab === "addOns"
        ? addOns
        : activeTab === "all"
        ? floorPlans
        : floorPlans.filter((plan) => plan.availability === activeTab);

    const filtered = base.filter((plan) => {
      if (availabilityFilter.size > 0 && !availabilityFilter.has(plan.availability)) return false;
      if (bedroomFilter.size > 0 && !bedroomFilter.has(plan.bedrooms)) return false;
      return true;
    });

    const sorted = [...filtered];
    if (sortBy === "priceAsc") sorted.sort((a, b) => a.startingPriceLkr - b.startingPriceLkr);
    else if (sortBy === "priceDesc") sorted.sort((a, b) => b.startingPriceLkr - a.startingPriceLkr);
    else if (sortBy === "bedsAsc") sorted.sort((a, b) => a.bedrooms - b.bedrooms);
    else if (sortBy === "bedsDesc") sorted.sort((a, b) => b.bedrooms - a.bedrooms);

    return sorted;
  }, [activeTab, floorPlans, quickMoveIns, addOns, availabilityFilter, bedroomFilter, sortBy]);

  // A listing with no floor plans at all (owner, 2026-12-15: "if there is no floor plan you can put floor plan coming soon") shows one
  // neutral "Floor plan coming soon" card instead of "All (0)" and an empty grid. No plan is invented. Not for plot lists or "Other floor plans".
  if (project.floorPlans.length === 0 && !excludeFloorPlanId && showBedBath) {
    return (
      <section id="plans-homes" className="plans-homes-shell" aria-label="Plans and homes">
        <div className="plans-homes-head">
          <h2>{t(title)}</h2>
        </div>
        <div className="plans-homes-grid">
          <div className="plans-home-card">
            <figure>
              <FloorPlanPlaceholder variant="card" />
            </figure>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section id="plans-homes" className="plans-homes-shell" aria-label="Plans and homes">
      <div className="plans-homes-head">
        <h2>{t(title)}</h2>
      </div>

      <div className="plans-homes-toolbar">
        <div className="plans-homes-tabs" role="tablist" aria-label="Plans and homes tabs">
          <button
            type="button"
            role="tab"
            className={activeTab === "all" ? "active" : undefined}
            aria-selected={activeTab === "all"}
            onClick={() => { setActiveTab("all"); setShowAllPlans(false); }}
          >
            All ({floorPlans.length})
          </button>
          {availabilityOptions.map((option) => (
            <button
              key={option}
              type="button"
              role="tab"
              className={activeTab === option ? "active" : undefined}
              aria-selected={activeTab === option}
              onClick={() => { setActiveTab(option); setShowAllPlans(false); }}
            >
              {option} ({floorPlans.filter((plan) => plan.availability === option).length})
            </button>
          ))}
          {showQuickMoveIns && quickMoveIns.length > 0 ? (
            <button
              type="button"
              role="tab"
              className={activeTab === "quickMoveIns" ? "active" : undefined}
              aria-selected={activeTab === "quickMoveIns"}
              onClick={() => { setActiveTab("quickMoveIns"); setShowAllPlans(false); }}
            >
              Quick move ins ({quickMoveIns.length})
            </button>
          ) : null}
          {addOns.length > 0 ? (
            <button
              type="button"
              role="tab"
              className={activeTab === "addOns" ? "active" : undefined}
              aria-selected={activeTab === "addOns"}
              onClick={() => { setActiveTab("addOns"); setShowAllPlans(false); }}
            >
              Add on ({addOns.length})
            </button>
          ) : null}
        </div>

        <div className="plans-filter-wrap">
          <button type="button" className="plans-filter-btn" onClick={() => setFilterOpen(true)}>
            <SlidersHorizontal className="h-4 w-4" aria-hidden="true" /> Filter &amp; sort{activeFilterCount > 0 ? ` (${activeFilterCount})` : ""}
          </button>

          {filterOpen ? (
            <div className="plans-filter-overlay" role="dialog" aria-modal="true" aria-label="Filter and sort" onClick={() => setFilterOpen(false)}>
              <div className="plans-filter-panel" onClick={(event) => event.stopPropagation()}>
                <div className="plans-filter-panel-head">
                  <p>Filter &amp; sort</p>
                  <button type="button" aria-label="Close" onClick={() => setFilterOpen(false)}><X className="h-4 w-4" /></button>
                </div>

                <div className="plans-filter-group">
                  <p className="plans-filter-group-label">Sales status</p>
                  <div className="plans-filter-options">
                    {availabilityOptions.map((option) => (
                      <label key={option} className="plans-filter-option">
                        <input type="checkbox" checked={availabilityFilter.has(option)} onChange={() => toggleSetValue(availabilityFilter, setAvailabilityFilter, option)} />
                        <span>{option}</span>
                      </label>
                    ))}
                  </div>
                </div>

                <div className="plans-filter-group">
                  <p className="plans-filter-group-label">Beds</p>
                  <div className="plans-filter-options">
                    {bedroomOptions.map((option) => (
                      <label key={option} className="plans-filter-option">
                        <input type="checkbox" checked={bedroomFilter.has(option)} onChange={() => toggleSetValue(bedroomFilter, setBedroomFilter, option)} />
                        <span>{option} bd</span>
                      </label>
                    ))}
                  </div>
                </div>

                <div className="plans-filter-group">
                  <p className="plans-filter-group-label">Sort by</p>
                  <div className="plans-filter-options">
                    {PLAN_SORT_OPTIONS.map((option) => (
                      <label key={option.value} className="plans-filter-option">
                        <input type="radio" name="plan-sort" checked={sortBy === option.value} onChange={() => setSortBy(option.value)} />
                        <span>{option.label}</span>
                      </label>
                    ))}
                  </div>
                </div>

                <div className="plans-filter-panel-actions">
                  <button type="button" className="plans-filter-reset" onClick={resetFilters}>Reset filters</button>
                  <button type="button" className="plans-filter-apply" onClick={() => setFilterOpen(false)}>View results ({visiblePlans.length})</button>
                </div>
              </div>
            </div>
          ) : null}
        </div>
      </div>

      <div className="plans-homes-grid">
        {(showAllPlans ? visiblePlans : visiblePlans.slice(0, PLANS_INITIAL_COUNT)).map((plan) => (
          <Link key={plan.id} href={`${hrefBase}/${plan.slug ?? plan.id}`} className="plans-home-card">
            {/* Only a real floor-plan image is shown here. A plan with no drawing
                shows a neutral "Floor plan coming soon" block — never the
                building photo as a stand-in (owner, 2026-09-21). */}
            <figure>
              {plan.image ? (
                <Image src={plan.image} alt={plan.planName} width={960} height={620} className="plans-home-image" />
              ) : (
                <FloorPlanPlaceholder variant="card" />
              )}
              {plan.availabilityUnknown ? null : <span className={planStatusPillClass(plan.availability)}>{plan.availability}</span>}
            </figure>

            <div className="plans-home-body">
              {project.isFeatured ? (
                <div className="plans-home-badge-row" aria-label={`${title} badges`}>
                  <span className="badge-featured">Featured</span>
                </div>
              ) : null}
              <h4>{planTitleWithFloor(plan.planName, plan.floorRange)}</h4>
              {plan.startingPriceLkr === 0 && isPlanSoldOut(plan) ? null : <p className="plans-home-price">{plan.startingPriceLkr > 0 ? tPrice(`From ${formatMoney(plan.startingPriceLkr, project)}`) : <span className="badge-contact-pricing">{t("Contact for pricing")}</span>}</p>}
              <p className="plans-home-type">{plan.planType || project.type}</p>
              <div className="plans-home-facts">
                {showBedBath ? (
                  <>
                    <span><BedDouble className="h-3.5 w-3.5" aria-hidden="true" /> {plan.bedrooms} bd</span>
                    {plan.bathrooms > 0 ? <span><Bath className="h-3.5 w-3.5" aria-hidden="true" /> {plan.bathrooms}</span> : null}
                  </>
                ) : null}
                {plan.floorAreaSqFt > 0 ? <span><Square className="h-3.5 w-3.5" aria-hidden="true" /> From {plan.floorAreaSqFt.toLocaleString("en-US")} SqFt</span> : null}
              </div>
            </div>
          </Link>
        ))}
      </div>

      {!showAllPlans && visiblePlans.length > PLANS_INITIAL_COUNT ? (
        <div className="plans-more-wrap">
          <button type="button" className="plans-more-btn" onClick={() => setShowAllPlans(true)}>
            Show all plans &amp; homes ({visiblePlans.length}) <span aria-hidden="true">+</span>
          </button>
        </div>
      ) : null}
    </section>
  );
}

// One icon per Key Features tab (owner, 2026-10-16: "all the tabs need different icons"). Looked up by the tab's key, then by its
// visitor-facing name, so older custom tabs on land listings get one too.
const KEY_FEATURE_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  specifications: ClipboardList,
  finishes: Paintbrush,
  "general-features": SlidersHorizontal,
  "safety-security": ShieldCheck,
  indoor: Sofa,
  "building-services": Building2,
  "building-structure": Landmark,
  interior: Armchair,
  outdoor: Trees,
  "recreation-wellness": Dumbbell,
  sustainability: Leaf,
  accessibility: Accessibility,
  utilities: Plug,
  "road-access": Route,
  location: MapPin,
  "payment-finance": Wallet,
  "other-features": Sparkles,
  "legal-documents": FileText,
  community: Users,
  plots: LayoutPanelLeft,
  title: ScrollText,
  // Room tabs of a project's Specifications (owner, 2026-11-15: one tab per room: Doors, Living Areas, Bedrooms...)
  doors: DoorOpen,
  "living-areas": Sofa,
  kitchen: CookingPot,
  "bedrooms-closets": BedDouble,
  bathroom: Bath,
  "heating-cooling-systems": Snowflake,
  "additional-spaces": LayoutGrid,
  balcony: Sun,
  view: Eye,
  flooring: Layers,
  "walls-ceilings": Paintbrush,
  "fixtures-fittings": Hammer,
  "air-conditioning": Snowflake,
  bedrooms: BedDouble,
  "hot-water": Droplet,
  "backup-power": Zap,
  elevators: Building2,
  "doors-windows": DoorOpen,
  parking: Car,
  bathrooms: Bath,
  "maids-room": BedDouble,
};

function keyFeatureIcon(group: { key: string; label: string }): React.ComponentType<{ className?: string }> {
  const slug = (value: string) => value.toLowerCase().replace(/&/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  return KEY_FEATURE_ICONS[group.key] ?? KEY_FEATURE_ICONS[slug(group.key)] ?? KEY_FEATURE_ICONS[slug(group.label)] ?? (/ithiri/i.test(group.label) ? House : LayoutGrid);
}

/** Accepts either the current `KeyFeatureCategory[]` shape or the legacy
 * `{ indoor?: string[]; outdoor?: string[]; other?: string[] }` shape still
 * held by projects saved before the Key Features redesign — Supabase jsonb
 * has no schema to enforce the newer type at read time. */
function normalizeUnitFeaturesForDisplay(raw: unknown): { key: string; label: string; items: { field: string; value: string }[] }[] {
  if (!raw) return [];
  if (Array.isArray(raw)) {
    // A group typed under "Other" in the CMS arrives with key: null and the text in key_other / label — never let a null key through.
    return (raw as { key?: string | null; key_other?: string | null; label?: string | null; items?: { field: string; value: string }[] }[]).map((g, i) => {
      const key = g.key || g.key_other || g.label || `group-${i}`;
      return { key, label: g.label || key, items: g.items ?? [] };
    });
  }

  const legacy = raw as { indoor?: string[]; outdoor?: string[]; other?: string[] };
  const parseLines = (lines?: string[]) =>
    (lines ?? []).map((line) => {
      const sepIndex = line.indexOf(": ");
      return sepIndex === -1 ? { field: "", value: line } : { field: line.slice(0, sepIndex), value: line.slice(sepIndex + 2) };
    });
  return [
    { key: "indoor", label: "Indoor Features", items: parseLines(legacy.indoor) },
    { key: "outdoor", label: "Outdoor Features", items: parseLines(legacy.outdoor) },
    { key: "other", label: "Other", items: parseLines(legacy.other) },
  ];
}

// Features of ONE floor plan / plot, taken from that plan's own fields (owner,
// 2026-09-21). It is the first Key Features group on a plan page; the project's
// own groups follow, and stand alone when the plan carries no data of its own.
function floorPlanFeatureGroup(plan: FloorPlan, label: string): { key: string; label: string; items: { field: string; value: string }[] } | null {
  const text = (value: unknown): string | undefined => (typeof value === "string" && value.trim() !== "" && value.trim() !== "-" ? value.trim() : undefined);
  // Yes/No selects: only "yes"-style answers are features ("Maid's room: No" is not).
  const positive = (value: unknown): string | undefined => {
    const v = text(value);
    return v && v.toLowerCase() !== "no" ? v : undefined;
  };
  const count = (value: unknown): string | undefined => (typeof value === "number" && Number.isFinite(value) && value > 0 ? String(value) : undefined);
  const area = (value: unknown): string | undefined => (typeof value === "number" && Number.isFinite(value) && value > 0 ? `${value.toLocaleString("en-US")} SqFt` : undefined);
  const items: { field: string; value: string }[] = [];
  const add = (field: string, value: string | undefined) => {
    if (value) items.push({ field, value });
  };
  add("View", text(plan.view));
  add("Aspect", text(plan.aspect));
  add("Ceiling height", text(plan.ceilingHeight));
  add("Balcony", area(plan.balconySizeSqFt));
  add("Terrace", area(plan.terraceSqFt));
  add("Ensuite bathrooms", count(plan.ensuiteBaths));
  add("Powder rooms", count(plan.powderRooms));
  add("Maid's room", positive(plan.maidsRoom));
  add("Study room", positive(plan.studyRoom));
  add("Pantry", positive(plan.pantry));
  add("Storage", positive(plan.storage));
  add("Utility area", positive(plan.utilityArea));
  add("Furnishing", text(plan.furnishing));
  add("AC provision", text(plan.acProvision));
  add("Hot water", text(plan.hotWater));
  add("Floor finish", text(plan.floorFinish));
  add("Handover condition", text(plan.handoverCondition));
  add("Parking", [count(plan.parkingSpaces), text(plan.parkingType)].filter(Boolean).join(" · ") || undefined);
  add("Basement", text(plan.basement));
  add("Garage", text(plan.garage));
  add("Corner unit", plan.cornerUnit ? "Yes" : undefined);
  return items.length ? { key: "floor-plan", label, items } : null;
}

// One published name per line (contractors etc.), stacked tight.
function FactLines({ text, linkFirst }: { text: string; linkFirst?: { href: string } }) {
  return <>{text.split("\n").map((line) => line.trim()).filter(Boolean).map((line, index) => <span key={index} className="block">{linkFirst && index === 0 ? <Link href={linkFirst.href} className="overview-link">{line}</Link> : line}</span>)}</>;
}


// Icon for a room / topic column inside an open Key Features category (owner, 2026-11-15). Exact tab icons first, then keywords, so every
// stored field name (Flooring, Plumbing, Fire Protection System, Road, Electricity...) gets a plain line icon instead of a generic one.
const FEATURE_FIELD_ICON_RULES: [RegExp, React.ComponentType<{ className?: string }>][] = [
  // Ownership & Services topics
  [/warrant|guarantee/i, ShieldCheck],
  [/maintenance|manage|supervis|repair/i, Wrench],
  [/resident|owner app|privilege|buyer|eligib/i, Users],
  [/purchase|reservation|rental|return|payment|fee|deposit/i, Wallet],
  [/handover|handing/i, Gift],
  [/foreign|overseas|expat|non-resident/i, Globe],
  [/ownership|freehold|leasehold|title|deed|legal|required doc/i, ScrollText],
  [/fire/i, Flame],
  [/hot water|geyser|heater/i, Flame],
  [/door|window/i, DoorOpen],
  [/kitchen|pantry|counter|sink|appliance/i, CookingPot],
  [/bath|toilet|shower|lavatory/i, Bath],
  [/washing machine|laundry/i, WashingMachine],
  [/bed|closet|wardrobe/i, BedDouble],
  [/living|lounge|dining|hall/i, Sofa],
  [/air con|\bac\b|a\/c|cooling|heating|hvac|ventilat/i, Snowflake],
  [/security|cctv|guard|alarm|safety|surveillance|access control/i, ShieldCheck],
  [/lift|elevator/i, Building2],
  [/telecom|tv|telephone|internet|fibre|fiber|data/i, Phone],
  [/electric|power|generator|backup|wiring|socket|switch/i, Zap],
  [/light|fans/i, Lightbulb],
  [/plumb|water|drain|sewer|sewage|sanit|waterproof|storm/i, Droplet],
  [/floor|tile|staircase|hand rail|stairs/i, Layers],
  [/wall|ceiling|roof|paint|colour|color|finish|plaster/i, Paintbrush],
  [/foundation|structure|slab|beam|column|frame/i, Landmark],
  [/garbage|waste|refuse|bin/i, Trash2],
  [/termite|pest/i, Bug],
  [/park|garage|car /i, Car],
  [/road|route|transport|highway|interchange|bus|street|access/i, Route],
  [/document|deed|title|term|legal|approval/i, FileText],
  [/hospital|school|bank|supermarket|market|nearby|location|distance/i, MapPin],
  [/area|size|boundar|extent|perch|acre|sq/i, Ruler],
  [/view|paddy|sea|lake|garden/i, Eye],
  [/additional|maid|space|study|office|storage|utility/i, LayoutGrid],
  [/feature|general|amenit|facility|facilities|service/i, Sparkles],
];
function featureFieldIcon(field: string): React.ComponentType<{ className?: string }> {
  const slug = field.toLowerCase().replace(/&/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  return KEY_FEATURE_ICONS[slug] ?? FEATURE_FIELD_ICON_RULES.find(([pattern]) => pattern.test(field))?.[1] ?? Check;
}

// Items that share a `field` (the room: Doors, Bedrooms...) are merged; a value written as "a; b; c" becomes separate lines.
function groupItemsByField(items: { field: string; value: string }[]): { field: string; values: string[] }[] {
  const subs: { field: string; values: string[] }[] = [];
  for (const item of items) {
    const field = (item.field || "").trim();
    const values = String(item.value ?? "").split(/;\s+/).map((v) => v.trim()).filter(Boolean).map((v) => v.charAt(0).toUpperCase() + v.slice(1));
    const sub = subs.find((x) => x.field.toLowerCase() === field.toLowerCase());
    if (sub) sub.values.push(...values);
    else subs.push({ field, values });
  }
  return subs;
}

export function KeyFeaturesSection({ unitFeatures, floorPlan, floorPlanLabel = "This floor plan" }: { unitFeatures: unknown; floorPlan?: FloorPlan; floorPlanLabel?: string }) {
  const { t } = useListingT();
  const planGroup = floorPlan ? floorPlanFeatureGroup(floorPlan, floorPlanLabel) : null;
  const groups = [...(planGroup ? [planGroup] : []), ...normalizeUnitFeaturesForDisplay(unitFeatures).filter((group) => group.items.length > 0)];

  // Every row starts collapsed (owner, 2026-09-11) — the first group used
  // to open by default.
  const [openKey, setOpenKey] = useState<string | null>(null);

  if (!groups.length) return null;

  return (
    <section id="key-features" className="key-features-shell" aria-label="Key features">
      <div className="key-features-pattern" aria-hidden="true" />
      <h2>{t("Key Features")}</h2>

      <div className="key-features-list">
        {groups.map((group) => {
          const isOpen = openKey === group.key;
          const Icon = keyFeatureIcon(group);
          return (
            <div key={group.key} className={`key-features-row ${isOpen ? "open" : ""}`}>
              <button
                type="button"
                className="key-features-row-trigger"
                aria-expanded={isOpen}
                onClick={() => setOpenKey(isOpen ? null : group.key)}
              >
                <Icon className="h-6 w-6" aria-hidden="true" />
                <span>{group.label}</span>
                <ChevronDown className="key-features-chevron h-6 w-6" aria-hidden="true" />
              </button>
              {isOpen ? (
                <div className="key-features-row-body">
                  {group.items.some((item) => item.field) ? (
                    // Fielded items (rooms inside a category, e.g. Interior > Doors) show as columns under plain headings.
                    groupItemsByField(group.items).map((block, bi) => (
                      <div key={`${block.field}-${bi}`} className="key-features-block">
                        <h3 className="key-features-block-title">
                          {(() => { const BlockIcon = featureFieldIcon(block.field); return <BlockIcon className="h-5 w-5" aria-hidden="true" />; })()}
                          {block.field || t("Other")}
                        </h3>
                        {block.values.map((v, vi) => <span key={`${v}-${vi}`} className="key-features-item">{v}</span>)}
                      </div>
                    ))
                  ) : (
                    group.items.flatMap((item, index) =>
                      // A field-less value written as "a; b; c" shows as separate lines (first letter capitalised).
                      String(item.value ?? "").split(/;\s+/).map((v) => v.trim()).filter(Boolean).map((v, vi) => (
                        <span key={`${index}-${vi}`} className="key-features-item">{v.charAt(0).toUpperCase() + v.slice(1)}</span>
                      )),
                    )
                  )}
                </div>
              ) : null}
            </div>
          );
        })}
      </div>
    </section>
  );
}

export function OwnershipServicesSection({ ownershipServices, title = "Ownership & Services", showWhenEmpty = false }: { ownershipServices: unknown; title?: string; showWhenEmpty?: boolean }) {
  const { t } = useListingT();
  const groups = normalizeUnitFeaturesForDisplay(ownershipServices)
    .map((group) => ({ ...group, items: group.items.filter((item) => hasDisplayValue(item.value)) }))
    .filter((group) => group.items.length > 0);
  // Both groups start collapsed, like Key Features.
  const [openKey, setOpenKey] = useState<string | null>(null);
  if (!groups.length && !showWhenEmpty) return null;
  // Owner 2026-12-30: "we need to have this section on all listings". When the developer publishes
  // nothing on ownership, the box still shows and points buyers to the developer (no made-up facts).
  if (!groups.length) {
    return (
      <section id="ownership-services" className="ownership-services-shell" aria-label="Ownership and services">
        <div className="ownership-services-pattern" aria-hidden="true" />
        <h2>{t(title)}</h2>
        <p className="ownership-services-empty">{t("The developer has not published ownership details for this project yet. Ask them about freehold or leasehold, title deeds, foreign buyers and after-sales service.")}</p>
      </section>
    );
  }

  return (
    <section id="ownership-services" className="ownership-services-shell" aria-label="Ownership and services">
      <div className="ownership-services-pattern" aria-hidden="true" />
      <h2>{t(title)}</h2>
      <div className="key-features-list">
        {groups.map((group) => {
          const isOpen = openKey === group.key;
          const Icon = group.key.startsWith("After") ? Wrench : ScrollText;
          return (
            <div key={group.key} className={`key-features-row ${isOpen ? "open" : ""}`}>
              <button type="button" className="key-features-row-trigger" aria-expanded={isOpen} onClick={() => setOpenKey(isOpen ? null : group.key)}>
                <Icon className="h-6 w-6" aria-hidden="true" />
                <span>{t(group.label)}</span>
                <ChevronDown className="key-features-chevron h-6 w-6" aria-hidden="true" />
              </button>
              {isOpen ? (
                <div className="key-features-row-body">
                  {group.items.some((item) => item.field) ? (
                    groupItemsByField(group.items).map((block, bi) => {
                      const BlockIcon = featureFieldIcon(block.field);
                      return (
                        <div key={`${block.field}-${bi}`} className="key-features-block">
                          <h3 className="key-features-block-title"><BlockIcon className="h-5 w-5" aria-hidden="true" />{block.field || t("Other")}</h3>
                          {block.values.map((v, vi) => <span key={`${v}-${vi}`} className="key-features-item">{v}</span>)}
                        </div>
                      );
                    })
                  ) : (
                    group.items.map((item, index) => <span key={`${item.field}-${index}`} className="key-features-item">{item.value}</span>)
                  )}
                </div>
              ) : null}
            </div>
          );
        })}
      </div>
    </section>
  );
}

export function AmenitiesShowcaseSection({ amenities, gallery, heroImage, title = "Amenities" }: { amenities: Amenity[]; gallery: { label: string; image: string }[]; heroImage: string; title?: string }) {
  const { t } = useListingT();
  const amenityItems = useMemo(() => {
    const fallbackDescriptions: Record<string, string> = {
      Pool: "Resort-style pool areas create a calming retreat for daily relaxation and weekend gatherings.",
      Gym: "A modern fitness studio with essential equipment for strength, cardio, and everyday wellness.",
      Rooftop: "Elevated rooftop spaces deliver skyline views, fresh air, and flexible lounge zones.",
      Parking: "Secure resident parking is designed for smooth arrival, organized flow, and convenience.",
      Security: "Round-the-clock managed security and monitored entry points provide resident peace of mind.",
      CCTV: "Integrated camera coverage supports safer common areas and building-wide visibility.",
      Garden: "Landscaped green pockets offer a tranquil environment for breaks, walks, and family time.",
      "Children's Area": "Dedicated play zones provide safe, engaging spaces tailored for younger residents.",
      Clubhouse: "A private clubhouse supports social events, meetings, and shared community experiences.",
      "EV Charging": "Future-ready charging points support electric vehicle ownership within the community.",
      Concierge: "Concierge assistance helps coordinate everyday resident requests and guest arrivals.",
      "Gated Community": "Controlled gated access with dedicated entry points adds an extra layer of security and privacy.",
      Beachfront: "Direct beachfront access puts the shoreline right at the edge of the property.",
      "Sea View": "Open sea views add lasting value and a standout setting for the parcel.",
    };

    return amenities.map((amenity) => {
      // Prefer a photo filed under the amenities/ folder with the exact
      // amenity name, then any amenities/ photo mentioning it, and only then
      // a general gallery photo — so "Beachfront Villa" (a property photo)
      // doesn't get borrowed as the "Beachfront" amenity image.
      const name = amenity.name.toLowerCase();
      const isAmenityPhoto = (item: { image: string }) => /\/amenities\//.test(item.image);
      // Spacing/punctuation-insensitive ("Pickleball Court" finds "Pickle Ball Court") and a few
      // synonyms for developers' own wording ("Kids Play Area" for "Children's Area").
      const squash = (value: string) => value.toLowerCase().replace(/[^a-z0-9]/g, "");
      const hints = (AMENITY_IMAGE_HINTS[amenity.name] ?? []).map(squash);
      const imageMatch =
        gallery.find((item) => isAmenityPhoto(item) && item.label.toLowerCase() === name) ??
        gallery.find((item) => isAmenityPhoto(item) && item.label.toLowerCase().includes(name)) ??
        gallery.find((item) => isAmenityPhoto(item) && squash(item.label).includes(squash(amenity.name))) ??
        gallery.find((item) => isAmenityPhoto(item) && hints.some((hint) => squash(item.label).includes(hint))) ??
        gallery.find((item) => item.label.toLowerCase().includes(name));

      return {
        name: amenity.name,
        description: amenity.description?.trim() || (fallbackDescriptions[amenity.name] ?? "Thoughtfully planned amenity spaces enhance comfort and support modern urban living."),
        // No heroImage fallback on purpose — showing the building's exterior
        // shot for an amenity that has no real photo (e.g. "Security") would
        // misrepresent what that amenity actually looks like.
        image: imageMatch?.image ?? null,
      };
    });
  }, [amenities, gallery]);

  const [activeAmenityIndex, setActiveAmenityIndex] = useState(0);
  // Same show-more pattern as PlansAndHomesSection: the first 8 render, the
  // rest sit behind a "Show all" button. Used to be a silent slice(0, 8) —
  // a listing with 21 published amenities (Waterfall Residencies) showed 8
  // with no hint the others existed.
  const [showAllAmenities, setShowAllAmenities] = useState(false);
  const visibleAmenityItems = showAllAmenities ? amenityItems : amenityItems.slice(0, AMENITIES_INITIAL_COUNT);
  const activeAmenity = amenityItems[Math.max(0, Math.min(activeAmenityIndex, amenityItems.length - 1))];

  if (!amenityItems.length || !activeAmenity) {
    return null;
  }

  return (
    <section id="amenities" className="amenities-showcase-shell" aria-label={title}>
      <h2>{t(title)}</h2>

      <div className="amenities-showcase-grid">
        <figure className={`amenities-showcase-image-wrap${activeAmenity.image ? "" : " no-image"}`}>
          {activeAmenity.image ? (
            <Image
              src={activeAmenity.image}
              alt={`${activeAmenity.name} amenity`}
              width={1400}
              height={950}
              className="amenities-showcase-image"
            />
          ) : (
            <div className="amenities-showcase-image-placeholder" aria-hidden="true">
              <span>{activeAmenity.name}</span>
            </div>
          )}
        </figure>

        <div className="amenities-showcase-list" role="list" aria-label="Amenity details">
          {visibleAmenityItems.map((amenity, index) => {
            const isActive = index === activeAmenityIndex;

            return (
              <button
                key={amenity.name}
                type="button"
                role="listitem"
                className={`amenities-showcase-item ${isActive ? "active" : ""}`.trim()}
                aria-pressed={isActive}
                onClick={() => setActiveAmenityIndex(index)}
              >
                <span className="amenities-showcase-item-icon" aria-hidden="true">✓</span>

                <span className="amenities-showcase-item-copy">
                  <strong>{amenity.name}</strong>
                </span>
              </button>
            );
          })}

          {!showAllAmenities && amenityItems.length > AMENITIES_INITIAL_COUNT ? (
            <button type="button" className="plans-more-btn amenities-more-btn" onClick={() => setShowAllAmenities(true)}>
              Show all amenities ({amenityItems.length}) <span aria-hidden="true">+</span>
            </button>
          ) : null}
        </div>
      </div>
    </section>
  );
}

const AMENITIES_INITIAL_COUNT = 8;

// Simpler sibling of AmenitiesShowcaseSection — commercial areas are named
// tenants with their own photo already paired (not generic tags matched
// against the gallery by name), so no fallback-description lookup is needed.
export function CommercialAreasSection({ commercialAreas, title = "Commercial Areas" }: { commercialAreas: { label: string; image: string }[]; title?: string }) {
  const { t } = useListingT();
  const [activeIndex, setActiveIndex] = useState(0);
  const active = commercialAreas[Math.max(0, Math.min(activeIndex, commercialAreas.length - 1))];

  if (!commercialAreas.length || !active) {
    return null;
  }

  return (
    <section id="commercial-areas" className="amenities-showcase-shell" aria-label={title}>
      <div className="key-features-pattern" aria-hidden="true" />
      <h2>{t(title)}</h2>

      <div className="amenities-showcase-grid">
        <figure className="amenities-showcase-image-wrap">
          <Image src={active.image} alt={active.label} width={1400} height={950} className="amenities-showcase-image" />
        </figure>

        <div className="amenities-showcase-list" role="list" aria-label="Commercial area details">
          {commercialAreas.map((area, index) => {
            const isActive = index === activeIndex;

            return (
              <button
                key={area.label}
                type="button"
                role="listitem"
                className={`amenities-showcase-item ${isActive ? "active" : ""}`.trim()}
                aria-pressed={isActive}
                onClick={() => setActiveIndex(index)}
              >
                <span className="amenities-showcase-item-icon" aria-hidden="true">✓</span>
                <span className="amenities-showcase-item-copy">
                  <strong>{area.label}</strong>
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}

// Order of src/collections/shared-fields.ts CONSTRUCTION_STATUS_OPTIONS.
// Milestone labels below are the literal enum values (nothing invented) —
// a project on a custom "(Other)" status text isn't in this list, so its
// index is -1 and the whole stepper is skipped rather than guessing where
// a made-up status sits.
const CONSTRUCTION_STATUS_ORDER = ["Not Started", "Foundation", "Under Construction", "Structure Complete", "Finishing", "Completed", "Ready to Move In"];

// Where construction has got to, as one fact-sheet row (owner, 2026-10-03: replaces the Construction Progress stepper).
// The 7-value status collapses to the four milestones: Construction started / Structure complete / Finishing / Completed.
function constructionProgressLabel(status: string): string | null {
  const index = CONSTRUCTION_STATUS_ORDER.indexOf(status);
  if (index === -1) return null;
  if (index === 0) return "Not started";
  if (index <= 2) return "Construction started";
  if (index === 3) return "Structure complete";
  if (index === 4) return "Finishing";
  return "Completed";
}

export function ConstructionTimelineSection({ updates, title = "Construction Updates" }: { updates: { date: string; image: string; note: string }[]; title?: string }) {
  const { t } = useListingT();
  const sorted = sortConstructionUpdates(updates);

  if (!sorted.length) return null;

  return (
    <section id="construction-updates" className="construction-timeline-shell" aria-label={title}>
      <h2>{t(title)}</h2>
      <div className="construction-timeline-list">
        {sorted.map((entry) => (
          <article key={`${entry.date}-${entry.image}`} className="construction-timeline-item">
            <span className="construction-timeline-dot" aria-hidden="true" />
            <figure className="construction-timeline-image-wrap">
              <Image src={entry.image} alt={entry.note || title} width={640} height={420} className="construction-timeline-image" />
            </figure>
            <div className="construction-timeline-copy">
              <p className="construction-timeline-date">
                {new Date(entry.date).toLocaleDateString("en-US", { day: "numeric", month: "short", year: "numeric" })}
              </p>
              {entry.note ? <p className="construction-timeline-note">{entry.note}</p> : null}
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

export function ListingSidebarCard({ project, developer }: { project: Project; developer?: Developer }) {
  const [requestInfoOpen, setRequestInfoOpen] = useState(false);
  const contactName = developer?.name ?? project.contact.name;
  const address = hasDisplayValue(developer?.location) ? developer!.location : project.location;
  const hoursLines = formatOfficeHours(developer?.officeHours);
  const socialEntries = Object.entries(developer?.socialLinks ?? {}).filter(([, url]) => hasDisplayValue(url)) as [string, string][];
  const salesWhatsAppHref = listingWhatsAppHref(project.socialLinks?.whatsapp ?? developer?.socialLinks?.whatsapp, project.name);

  return (
    <div className="listing-sidebar-card">
      <Link href={developer ? `/developers/${developer.slug}` : `/projects/${project.slug}`} className="listing-sidebar-heading">
        {contactName}
      </Link>

      {hasDisplayValue(address) ? (
        <p className="listing-sidebar-info-address">
          <MapPin className="h-4 w-4" aria-hidden="true" /> {address}
        </p>
      ) : null}

      {hoursLines.length > 0 ? (
        <div className="listing-sidebar-hours">
          <span className="listing-sidebar-hours-title">Hours</span>
          {hoursLines.map((line) => (
            <div key={line.label} className="listing-sidebar-hours-row">
              <span>{line.label}</span>
              <span>{line.value}</span>
            </div>
          ))}
        </div>
      ) : null}

      {socialEntries.length > 0 ? (
        <div className="listing-sidebar-social-row" aria-label="Social media">
          {socialEntries.map(([platform, url]) => {
            const Icon = SOCIAL_ICON[platform];
            if (!Icon) return null;
            return (
              <a key={platform} href={url} target="_blank" rel="noreferrer noopener" aria-label={`Visit us on ${platform}`} onClick={() => trackEvent("click_social", { platform, listing_id: project.slug, ...(project.developerSlug ? { developer_slug: project.developerSlug } : {}) })} className="listing-sidebar-social-link">
                <Icon className="h-4 w-4" />
              </a>
            );
          })}
        </div>
      ) : null}

      <button type="button" className="listing-sidebar-submit-btn" onClick={() => setRequestInfoOpen(true)}>
        Request info
      </button>

      {salesWhatsAppHref ? (
        <a
          href={salesWhatsAppHref}
          target="_blank"
          rel="noopener noreferrer"
          className="listing-sidebar-call-line listing-sidebar-whatsapp-line"
          onClick={(event) => captureWhatsAppClick(event, salesWhatsAppHref, project)}
        >
          <MessageCircle className="h-4 w-4" aria-hidden="true" /> Chat on WhatsApp
        </a>
      ) : null}

      <RequestInfoDialog open={requestInfoOpen} onClose={() => setRequestInfoOpen(false)} project={project} />
    </div>
  );
}

export function SalesCenterSection({ project, developer }: { project: Project; developer?: Developer }) {
  const { t } = useListingT();
  const [requestInfoOpen, setRequestInfoOpen] = useState(false);

  const socialEntries = Object.entries(developer?.socialLinks ?? {}).filter(([, url]) => hasDisplayValue(url)) as [string, string][];
  const hoursLines = formatOfficeHours(developer?.officeHours);

  return (
    <section className="sales-center-shell" aria-label="Sales center">
      <div className="sales-alert-card">
        <div className="sales-alert-top">
          <div className="sales-alert-columns">
            <div className="sales-alert-contact">
              {developer?.logo ? (
                <div className="sales-alert-logo">
                  <Image src={developer.logo} alt={developer.name} width={120} height={60} />
                </div>
              ) : null}
              <p className="sales-alert-center-label">{t("Sales Center")}</p>
              <h2 className="sales-alert-heading">{project.name}</h2>
              <button type="button" className="sales-alert-request" onClick={() => setRequestInfoOpen(true)}>{t("Request info")}</button>
            </div>

            {hoursLines.length > 0 ? (
              <div className="sales-alert-hours" aria-label="Sales center hours">
                <span>Hours</span>
                {hoursLines.map((line) => (
                  <div key={line.label} className="sales-alert-hours-row">
                    <strong>{line.label}</strong>
                    <span>{line.value}</span>
                  </div>
                ))}
              </div>
            ) : null}

            {socialEntries.length > 0 ? (
              <div className="sales-alert-socials" aria-label="Sales center social media">
                {socialEntries.map(([platform, url]) => {
                  const Icon = SOCIAL_ICON[platform];
                  if (!Icon) return null;
                  return (
                    <a key={platform} href={url} target="_blank" rel="noreferrer noopener" aria-label={`Visit us on ${platform}`} onClick={() => trackEvent("click_social", { platform, listing_id: project.slug, ...(project.developerSlug ? { developer_slug: project.developerSlug } : {}) })} className="sales-alert-social">
                      <Icon className="h-4 w-4" />
                    </a>
                  );
                })}
              </div>
            ) : null}
          </div>
        </div>
      </div>

      <RequestInfoDialog open={requestInfoOpen} onClose={() => setRequestInfoOpen(false)} project={project} />
    </section>
  );
}

const DESCRIPTION_TRUNCATE_WORDS = 70;

// Shared by ProjectDescriptionSection below and the neighborhood page's
// Overview section — mobile-only truncation (see .project-description-full/
// -short in globals.css): desktop always shows the full text regardless of
// this button's state, no separate desktop word limit.
export function TruncatedDescription({ text, paragraphs = false }: { text: string; paragraphs?: boolean }) {
  const { t } = useListingT();
  const [expanded, setExpanded] = useState(false);
  const words = text.trim().split(/\s+/);
  const isLong = words.length > DESCRIPTION_TRUNCATE_WORDS;
  const shortText = `${words.slice(0, DESCRIPTION_TRUNCATE_WORDS).join(" ")}…`;

  // Long multi-paragraph copy (the neighborhood "About" text): one <p> per blank-line-separated block.
  if (paragraphs) {
    const blocks = text.split(/\n{2,}/).map((block) => block.trim()).filter(Boolean);
    const paragraphList = (className?: string) => (
      <div className={className}>
        {blocks.map((block, index) => <p key={index}>{block}</p>)}
      </div>
    );
    if (!isLong) return paragraphList("project-description-paragraphs");
    return (
      <>
        {expanded ? paragraphList("project-description-short") : <p className="project-description-short">{shortText}</p>}
        {paragraphList("project-description-full")}
        <button type="button" className="project-description-toggle" onClick={() => setExpanded((value) => !value)}>
          {expanded ? t("View less") : t("View more")}
        </button>
      </>
    );
  }

  if (!isLong) return <p>{text}</p>;

  return (
    <>
      <p className="project-description-short">{expanded ? text : shortText}</p>
      <p className="project-description-full">{text}</p>
      <button type="button" className="project-description-toggle" onClick={() => setExpanded((value) => !value)}>
        {expanded ? t("View less") : t("View more")}
      </button>
    </>
  );
}

export function ProjectDescriptionSection({ project, floorPlan, headingOverride, developer }: { project: Project; floorPlan?: FloorPlan; headingOverride?: string; developer?: Developer }) {
  const { t, language } = useListingT();
  // A specific floor plan has its own detail page (linked from the main
  // project page, which already shows the project-wide highlights/
  // description) — reusing that same project-level copy here would just
  // repeat it under a different heading. Build a short summary from the
  // plan's own facts (plus the project's construction status/move-in year,
  // since a plan doesn't track those itself) instead.
  if (floorPlan) {
    const facts = [
      floorPlan.bedrooms ? `${floorPlan.bedrooms} bedroom${floorPlan.bedrooms === 1 ? "" : "s"}` : "",
      floorPlan.bathrooms ? `${floorPlan.bathrooms} bathroom${floorPlan.bathrooms === 1 ? "" : "s"}` : "",
      floorPlan.floorAreaSqFt > 0 ? `${floorPlan.floorAreaSqFt} sq.ft. of floor area` : "",
    ].filter(Boolean).join(", ");

    const sentences = [
      facts ? `The ${floorPlan.planName} is a ${facts} home at ${project.name}.` : `The ${floorPlan.planName} is a home at ${project.name}.`,
      floorPlan.startingPriceLkr > 0 ? `Priced from ${formatMoney(floorPlan.startingPriceLkr, project)}.` : "",
      hasDisplayValue(floorPlan.availability) ? `Currently ${floorPlan.availability.toLowerCase()}.` : "",
      floorPlan.quickMoveIn ? "Available for quick move-in." : "",
      // "The project is completed, completed in 2022" read badly — a finished
      // building gets one clean sentence; anything else gets its status plus
      // a move-in year only when that year is still ahead.
      hasDisplayValue(project.constructionStatus)
        ? (/complete/i.test(project.constructionStatus) && project.completionYear > 0 && !isUpcomingMoveIn(project)
          ? `The project was completed in ${project.completionYear}.`
          : `The project is ${project.constructionStatus.toLowerCase()}${isUpcomingMoveIn(project) ? `, with move-in expected in ${project.completionYear}` : ""}.`)
        : "",
    ].filter(Boolean);

    // Sinhala/Tamil get their own sentence templates (word order differs);
    // English keeps the one above.
    const summaryText = language === "en"
      ? sentences.join(" ")
      : floorPlanSummarySentence(language, floorPlan, project, isUpcomingMoveIn(project));

    return (
      <section id="overview" className="project-description-shell" aria-label="Floor plan description">
        <h2>{headingOverride ? t(headingOverride) : `${floorPlan.planName} ${t("Details")}`}</h2>
        <p>{summaryText}</p>
      </section>
    );
  }

  // The Overview shows the description only. `summary` is the short teaser
  // for cards and the meta description — appending it here just repeated
  // the paragraph in miniature at the end (dropped 2026-09-07). It's still
  // the fallback when a project has no description at all.
  // Sinhala/Tamil prose comes from the project's Translations tab, field by
  // field, falling back to English.
  const copy = localizedProjectCopy(project, language);
  const fullText = hasDisplayValue(copy.description) ? copy.description : (copy.summary ?? "");
  const highlights = copy.highlights.filter(Boolean);

  return (
    <section id="overview" className="project-description-shell" aria-label="Project description">
      <h2>{t(headingOverride ?? "Overview")}</h2>
      {highlights.length > 0 ? (
        <ul className="project-description-highlights">
          {highlights.map((highlight) => (
            <li key={highlight}>{highlight}</li>
          ))}
        </ul>
      ) : null}
      <TruncatedDescription text={fullText} />
      {/* Owner, 2026-09-30: "under the paragraph you need to put a source,
          where did you get those infos... the name of the company and
          mostly is the builders... give it a link." Only the description
          itself is credited (not the floor-plan branch above, which is a
          summary built from our own structured data, not sourced prose) —
          and only when the developer actually has a real website to link
          to, never a fabricated one. */}
      {project.sourceUrl || developer?.website ? (
        <p className="project-description-source">
          {t("Source")}: <a href={project.sourceUrl || developer?.website} target="_blank" rel="noopener noreferrer">{project.developerName}</a>
        </p>
      ) : null}
    </section>
  );
}


// Land-appropriate equivalent of ProjectNarrativeDetails below — used by
// both the land detail page and the plot detail page (buildLandDetailRows,
// src/lib/land-to-project.ts) so the two stay identical rather than one
// drifting from the other.
export function LandDetailsTable({ rows }: { rows: { label: string; value: string; href?: string }[] }) {
  if (rows.length === 0) return null;
  const PER_ROW = 2;
  const groups: (typeof rows)[number][][] = [];
  for (let i = 0; i < rows.length; i += PER_ROW) groups.push(rows.slice(i, i + PER_ROW));

  return (
    <section className="project-narrative-shell" aria-label="Land details">
      <table className="project-fact-sheet">
        <tbody>
          {groups.map((group) => (
            <tr key={group[0].label}>
              {group.map(({ label, value, href }) => (
                <td key={label}>
                  <span className="project-fact-label">{label}:</span> {href ? <Link href={href} className="overview-link">{value}</Link> : value}
                </td>
              ))}
              {group.length < PER_ROW ? <td aria-hidden="true" /> : null}
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}

export function ProjectNarrativeDetails({ project }: { project: Project }) {
  const { t } = useListingT();
  const launchDate = project.launchDate ? new Date(project.launchDate) : null;
  const salesStarted = launchDate && !Number.isNaN(launchDate.getTime())
    ? launchDate.toLocaleDateString("en-US", { month: "short", year: "numeric" })
    : "";
  // Only a year is stored, so show only the year — the previous
  // `${year}-12-01` invented a month the developer never stated, and UTC-
  // midnight parsing then drifted it to "Nov" in western timezones.
  const completionMonth = project.completionYear > 0 ? String(project.completionYear) : "";
  const constructionStartDate = project.constructionStarted ? new Date(project.constructionStarted) : null;
  const constructionStarted = constructionStartDate && !Number.isNaN(constructionStartDate.getTime())
    ? constructionStartDate.toLocaleDateString("en-US", { month: "short", year: "numeric" })
    : "";

  const parkingSummary = hasDisplayValue(project.parking) ? project.parking : "";
  const balconyFact = hasDisplayValue(project.balcony) ? (project.balcony as string) : project.floorPlans.some((plan) => /balcon/i.test(plan.outdoorSpace ?? "")) ? "Available" : "";
  // "-" is the store's "not provided" placeholder — not a fact to list.
  const isFact = (value: unknown) => hasDisplayValue(value) && String(value).trim() !== "-";

  const incentives = (project.incentives ?? []).filter((item) => isFact(item));

  // The fact sheet is the full reference table. Row order is the one set on
  // 2026-09-07 (docs/design.md "Stats chips vs fact sheet"): type & status
  // → timeline → pricing → inventory → home size → building → utilities →
  // location, then the who's-who links. Headline facts (Beds, Baths, SqFt,
  // Listing status, Price range, Total units) deliberately repeat the hero
  // chips. Labels match the chip names exactly (one name per field — see
  // STAT_DISPLAY_LABEL). Every number here is developer-entered: unit
  // counts come from availableUnits/soldUnits (never from counting plan
  // types), the averages and price-per-sqft from their own fields — nothing
  // is computed (docs/supabase-workflow.md Standing Rule 4).
  const detailRows = [
    // A developer's own qualifier ("Off-plan villa, turnkey") sits after the
    // value instead of in Key Features (owner, 2026-09-21).
    {
      label: "Property type",
      show: isFact(project.type),
      value: (
        <>
          {project.typeNote && isFact(project.typeNote) && project.typeNote.toLowerCase().includes(project.type.toLowerCase().replace(/s$/, ""))
            ? <Link href={`/projects?type=${encodeURIComponent(project.type)}`} className="overview-link">{project.typeNote}</Link>
            : <>
                <Link href={`/projects?type=${encodeURIComponent(project.type)}`} className="overview-link">{project.type}</Link>
                {isFact(project.typeNote) ? ` — ${project.typeNote}` : ""}
              </>}
        </>
      ),
    },
    { label: "Listing status", show: isFact(project.status), value: isFact(project.statusNote) ? `${t(project.status)} — ${project.statusNote}` : project.status },
    { label: "Construction status", show: isFact(project.constructionStatus) && !isFact(project.constructionStageNote), value: project.constructionStatus },
    { label: "Construction stage", show: isFact(project.constructionStageNote), value: project.constructionStageNote ?? "" },
    { label: "Construction progress", show: isFact(constructionProgressLabel(project.constructionStatus)) && !isFact(project.constructionStageNote), value: constructionProgressLabel(project.constructionStatus) ?? "" },
    { label: "Sales started", show: isFact(salesStarted), value: salesStarted },
    // A year still ahead is a move-in date; a past one is simply when the
    // building was finished (rule of 2026-09-07 — no "Move in 2022").
    { label: isUpcomingMoveIn(project) ? "Move-in year" : "Completed in", show: isFact(completionMonth), value: completionMonth },
    { label: "Price range", show: project.startingPriceLkr > 0, value: `From ${formatMoney(project.startingPriceLkr, project)}` },
    { label: "Avg unit price", show: Boolean(project.averageUnitPriceLkr), value: project.averageUnitPriceLkr ? formatMoney(project.averageUnitPriceLkr, project) : "" },
    { label: "Per SqFt (Avg)", show: isFact(project.averagePricePerSqft), value: project.averagePricePerSqft ?? "" },
    { label: "Incentives", show: incentives.length > 0, value: incentives.join("; ") },
    { label: "Total units", show: project.units > 0, value: String(project.units) },
    { label: "Units available", show: (project.availableUnits ?? 0) > 0, value: String(project.availableUnits ?? 0) },
    { label: "Units sold", show: (project.soldUnits ?? 0) > 0, value: String(project.soldUnits ?? 0) },
    { label: "Floors", show: project.floors > 0, value: String(project.floors) },
    { label: "Floor plans", show: project.floorPlans.length > 0, value: String(project.floorPlans.length) },
    { label: "Beds", show: isFact(project.bedrooms), value: project.bedrooms },
    { label: "Baths", show: isFact(project.bathrooms), value: project.bathrooms },
    // Balcony: the developer's figure when set ("1", "Type A 4, Type B 5"), otherwise "Available" when any floor plan has balconies.
    { label: "Balcony", show: isFact(balconyFact), value: balconyFact },
    { label: "SqFt", show: isFact(project.floorAreaRange), value: withSqFt(project.floorAreaRange) },
    { label: "Avg floor area", show: Boolean(project.averageFloorAreaSqFt), value: project.averageFloorAreaSqFt ? `${project.averageFloorAreaSqFt.toLocaleString("en-US")} SqFt` : "" },
    { label: "Ceilings", show: isFact(project.ceilingInfo), value: project.ceilingInfo ?? "" },
    { label: "Ownership", show: isFact(project.ownership), value: project.ownership },
    // Free-text parking note (e.g. "1 dedicated bay per residence").
    { label: "Parking", show: isFact(parkingSummary), value: parkingSummary },
    { label: "Carpark levels", show: (project.carparkLevels ?? 0) > 0, value: String(project.carparkLevels ?? 0) },
    { label: "Visitor parking", show: isFact(project.visitorParking), value: project.visitorParking ?? "" },
    { label: "EV charging", show: project.amenities.some((amenity) => amenity.name === "EV Charging"), value: "Yes" },
    { label: "Security", show: isFact(project.security), value: project.security },
    { label: "Electricity", show: isFact(project.electricity), value: project.electricity ?? "" },
    { label: "Tap water", show: isFact(project.tapWater), value: project.tapWater ?? "" },
    { label: "Address", show: isFact(project.location), value: project.location },
    { label: "Road", show: isFact(project.road), value: project.road ?? "" },
    { label: "Area", show: isFact(project.area), value: project.area ?? "" },
    { label: "Living rooms", show: isFact(project.livingRooms), value: project.livingRooms ?? "" },
    {
      label: "Neighborhood",
      show: isFact(project.neighborhood),
      // Several towns ("Ahangama, Weligama, Mirissa") are shown as plain text, not as a link to one neighbourhood page.
      value: project.neighborhoodSlug && !project.neighborhood.includes(",")
        ? renderEntityLink(project.neighborhood, project.neighborhoodSlug, "/neighborhoods", "overview-link")
        : <span className="overview-link">{project.neighborhood}</span>,
    },
    {
      label: "District",
      show: isFact(project.district),
      // Owner, 2026-09-30: "you can slso give a link for colombo and ither
      // district in the facts sectiob" — Colombo has its own dedicated
      // collection page (/projects/colombo); other districts don't yet,
      // so they fall back to search results, same pattern the
      // Neighborhood row above already uses when it has no linked page.
      value: project.district === "Colombo"
        ? <Link href="/projects/colombo" className="overview-link">Colombo</Link>
        : <Link href={`/search?q=${encodeURIComponent(project.district ?? "")}`} className="overview-link">{project.district}</Link>,
    },
    // Not in the ordered list above — kept after it so the links to the
    // company profile pages aren't lost.
    { label: "Construction started", show: isFact(constructionStarted), value: constructionStarted },
    { label: "Developer", show: isFact(project.developerName), value: renderEntityLink(project.developerName, project.developerSlug, "/developers", "overview-link") },
    { label: "Architect", show: isFact(project.architectName), value: renderEntityLink(project.architectName ?? "", project.architectSlug, "/architects", "overview-link") },
    { label: "Structural engineer", show: isFact(project.structuralEngineer), value: project.structuralEngineer ?? "" },
    { label: "MEP consultant", show: isFact(project.mepConsultant), value: project.mepConsultant ?? "" },
    { label: "Main contractor", show: isFact(project.contractor), value: project.contractorSlug ? <FactLines text={project.contractor ?? ""} linkFirst={{ href: `/construction-companies/${project.contractorSlug}` }} /> : <FactLines text={project.contractor ?? ""} /> },
    { label: "Superstructure contractor", show: isFact(project.superstructureContractor), value: <FactLines text={project.superstructureContractor ?? ""} /> },
    { label: (project.finishingContractor ?? "").trim().split("\n").filter(Boolean).length > 1 ? "Finishing contractors" : "Finishing contractor", show: isFact(project.finishingContractor), value: <FactLines text={project.finishingContractor ?? ""} /> },
    { label: "Quantity surveyor", show: isFact(project.quantitySurveyor), value: project.quantitySurveyor ?? "" },
    { label: "Landscape architect", show: isFact(project.landscapeArchitect), value: project.landscapeArchitect ?? "" },
    { label: "Project manager", show: isFact(project.projectManagementCompany), value: project.projectManagementCompany ?? "" },
    { label: "Marketing company", show: isFact(project.marketingCompanyName), value: renderEntityLink(project.marketingCompanyName ?? "", project.marketingCompanySlug, "/marketing-companies", "overview-link") },
    { label: "Sales company", show: isFact(project.salesCompanyName), value: renderEntityLink(project.salesCompanyName ?? "", project.salesCompanySlug, "/sales-companies", "overview-link") },
    { label: "Interior designer", show: isFact(project.interiorDesignerName), value: renderEntityLink(project.interiorDesignerName ?? "", project.interiorDesignerSlug, "/interior-designers", "overview-link") },
  ].filter((row) => row.show);

  // Mobile shows a shorter list in its own order (set by the owner
  // 2026-09-07) — a subset of the desktop rows, so both tables are built
  // from the same detailRows and the CSS picks one per breakpoint (≤980px),
  // no JS/hydration involved.
  const byLabel = new Map(detailRows.map((row) => [row.label, row]));
  const mobileRows = MOBILE_FACT_SHEET_ORDER.map((label) => byLabel.get(label)).filter((row): row is (typeof detailRows)[number] => Boolean(row));

  return (
    <section className="project-narrative-shell" aria-label="Project details">
      <FactSheetTable rows={detailRows} className="project-fact-sheet project-fact-sheet-desktop" />
      <FactSheetTable rows={mobileRows} className="project-fact-sheet project-fact-sheet-mobile" />
    </section>
  );
}

// Fact-sheet rows shown on mobile, in order. Labels are the display names
// used in ProjectNarrativeDetails (one name per field).
const MOBILE_FACT_SHEET_ORDER = [
  "Property type",
  "Listing status",
  "Construction status",
  "Move-in year",
  "Completed in",
  "Price range",
  "Per SqFt (Avg)",
  "Beds",
  "Baths",
  "SqFt",
  "Total units",
  "Floors",
  "Ownership",
  "Parking",
  "Visitor parking",
  "Address",
  "Neighborhood",
  "District",
];

// Two columns filled top-to-bottom, not left-to-right: the first half of the
// ordered list runs down the LEFT column (highest priority), the second half
// down the RIGHT (lowest) — so the eye reads the list in priority order by
// scanning down, then across.
export function FactSheetTable({ rows, className }: { rows: { label: string; value: React.ReactNode }[]; className: string }) {
  const { t, tPrice } = useListingT();
  // Labels and plain-string values (statuses, types, "From Rs. …") are
  // translated; links/nodes and numbers pass through untouched.
  const show = (value: React.ReactNode) => (typeof value === "string" ? tPrice(t(value)) : value);
  if (!rows.length) return null;
  const split = Math.ceil(rows.length / 2);
  const left = rows.slice(0, split);
  const right = rows.slice(split);

  return (
    <table className={className}>
      <tbody>
        {left.map((leftRow, index) => {
          const rightRow = right[index];
          return (
            <tr key={leftRow.label}>
              <td><span className="project-fact-label">{t(leftRow.label)}:</span> {show(leftRow.value)}</td>
              {rightRow
                ? <td><span className="project-fact-label">{t(rightRow.label)}:</span> {show(rightRow.value)}</td>
                : <td aria-hidden="true" />}
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}

export function ProjectGallery({ gallery }: { gallery: { label: string; image: string }[] }) {
  return (
    <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
      {gallery.map((g) => (
        <figure key={g.label} className="overflow-hidden border border-stone-200">
          <Image src={g.image} alt={g.label} width={900} height={700} className="h-52 w-full object-cover" />
          <figcaption className="border-t border-stone-200 px-2 py-1 text-xs text-stone-700">{g.label}</figcaption>
        </figure>
      ))}
    </div>
  );
}

export function DeveloperCard({ developer }: { developer: Developer }) {
  return (
    <article className="grid gap-2 border border-stone-200 bg-white p-4">
      <Image src={developer.logo} alt={developer.name} width={100} height={100} className="h-14 w-14 rounded-full object-cover" />
      <h4 className="text-lg font-semibold">{developer.name}</h4>
      <p className="text-sm text-stone-600">{developer.location}</p>
      <p className="text-sm text-stone-700">{developer.description}</p>
      <p className="text-xs text-stone-600">{developer.activeProjects} active developments</p>
      <Link href={`/developers/${developer.slug}`} className="text-sm font-medium">View projects</Link>
    </article>
  );
}

export function LocationCard({ location }: { location: Location }) {
  return (
    <article className="border border-stone-200 bg-white">
      <Image src={location.image} alt={location.name} width={900} height={500} className="h-40 w-full object-cover" />
      <div className="space-y-1 p-3">
        <h4 className="text-lg font-semibold">{location.name}</h4>
        <p className="text-xs text-stone-600">{location.district} District</p>
        <p className="text-sm text-stone-700">{location.summary}</p>
      </div>
    </article>
  );
}

export function ArticleCard({ article }: { article: Article }) {
  return (
    <article className="border border-stone-200 bg-white">
      <Image src={article.image} alt={article.title} width={1000} height={600} className="h-44 w-full object-cover" />
      <div className="space-y-2 p-3">
        <p className="text-xs uppercase tracking-wide text-stone-500">{article.category}</p>
        <h4 className="text-lg font-semibold">{article.title}</h4>
        <p className="text-sm text-stone-700">{article.excerpt}</p>
        <p className="text-xs text-stone-500">{article.readTime}</p>
      </div>
    </article>
  );
}

export function LeadForm({ projectSlug, developerSlug }: { projectSlug: string; developerSlug: string }) {
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
            preferredContactMethod: "Email" as "Email" | "Phone" | "WhatsApp",
    message: "",
  });
  const [state, setState] = useState<"idle" | "loading" | "success" | "error">("idle");

  return (
    <form
      className="grid gap-3 border border-stone-200 bg-white p-4 md:grid-cols-2"
      onSubmit={async (event) => {
        event.preventDefault();
        setState("loading");
        try {
          const payload = {
            name: form.name,
            email: form.email,
            phone: form.phone,
            preferredContactMethod: form.preferredContactMethod as "Email" | "Phone" | "WhatsApp",
            message: form.message,
            projectSlug,
            developerSlug,
          };

          const response = await fetch("/api/leads", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
          });

          if (!response.ok) {
            throw new Error("Request failed");
          }

          setState("success");
          setForm({ name: "", email: "", phone: "", preferredContactMethod: "Email", message: "" });
        } catch {
          setState("error");
        }
      }}
    >
      <input className="border border-stone-300 px-3 py-2 text-sm" placeholder="Full Name" value={form.name} onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))} required />
      <input className="border border-stone-300 px-3 py-2 text-sm" placeholder="Email" type="email" value={form.email} onChange={(e) => setForm((prev) => ({ ...prev, email: e.target.value }))} required />
      <input className="border border-stone-300 px-3 py-2 text-sm" placeholder="Phone" value={form.phone} onChange={(e) => setForm((prev) => ({ ...prev, phone: e.target.value }))} required />
      <select className="border border-stone-300 px-3 py-2 text-sm" value={form.preferredContactMethod} onChange={(e) => setForm((prev) => ({ ...prev, preferredContactMethod: e.target.value as "Email" | "Phone" | "WhatsApp" }))}>
        <option value="Email">Email</option><option value="Phone">Phone</option><option value="WhatsApp">WhatsApp</option>
      </select>
      <textarea className="md:col-span-2 border border-stone-300 px-3 py-2 text-sm" rows={4} placeholder="Message" value={form.message} onChange={(e) => setForm((prev) => ({ ...prev, message: e.target.value }))} required />
      <Button className="md:col-span-2 rounded-sm" disabled={state === "loading"}>{state === "loading" ? "Sending..." : "Request Information"}</Button>
      {state === "success" ? <p className="md:col-span-2 text-sm text-green-700">Request sent successfully.</p> : null}
      {state === "error" ? <p className="md:col-span-2 text-sm text-red-700">Something went wrong. Please try again.</p> : null}
    </form>
  );
}

export function Header({ menuCard }: { menuCard?: React.ReactNode } = {}) {
  const { language, setLanguage } = useLanguage();
  const navPath = usePathname() ?? "";
  const router = useRouter();
  const [navQuery, setNavQuery] = useState("");
  const [navSuggestions, setNavSuggestions] = useState<{ label: string; detail: string; href: string; sponsored?: boolean; developer?: string }[]>([]);
  const [navSearchOpen, setNavSearchOpen] = useState(false);
  // Paid Featured photo cards in the header search drop-down: the matches while typing, the default ones before anything is typed.
  const [navFeatured, setNavFeatured] = useState<FeaturedSuggestion[]>([]);
  useEffect(() => {
    const q = navQuery.trim();
    if (q.length < 2) return;
    const timer = setTimeout(() => {
      fetch(`/api/search/suggest?q=${encodeURIComponent(q)}`)
        .then((response) => response.json())
        .then((data) => { setNavSuggestions(Array.isArray(data?.suggestions) ? data.suggestions : []); setNavFeatured(readFeaturedSuggestions(data)); })
        .catch(() => { setNavSuggestions([]); setNavFeatured([]); });
    }, 150);
    return () => clearTimeout(timer);
  }, [navQuery]);
  const navDefaultFeatured = useDefaultFeatured(navSearchOpen);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  // Desktop mega menu: photo tiles load once, the first time the pointer reaches the nav. A click on any link closes the panel
  // (it would otherwise stay open under the pointer after the page changes) until the pointer leaves that nav item.
  const [megaTiles, setMegaTiles] = useState<{ projects: MegaTile[]; lands: MegaTile[] }>({ projects: [], lands: [] });
  const megaTilesRequested = useRef(false);
  const loadMegaTiles = () => {
    if (megaTilesRequested.current) return;
    megaTilesRequested.current = true;
    fetch("/api/nav/featured")
      .then((response) => response.json())
      .then((data) => setMegaTiles({ projects: Array.isArray(data?.projects) ? data.projects : [], lands: Array.isArray(data?.lands) ? data.lands : [] }))
      .catch(() => { megaTilesRequested.current = false; });
  };
  const [megaClosed, setMegaClosed] = useState(false);
  const closeMega = () => {
    setMegaClosed(true);
    if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
  };
  const megaHover = { onMouseLeave: () => setMegaClosed(false) };
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false); // the same pop-up as the home page hero search, on phones
  const [openMobileGroup, setOpenMobileGroup] = useState<"homes" | "land" | "company" | null>(null);

  const labels: Record<SiteLanguage, { homes: string; company: string; login: string; signup: string; menu: string; search: string }> = {
    en: {
      homes: "New Homes for Sale",
      company: "Company",
      login: "Log in",
      signup: "Sign up",
      menu: "Menu",
      search: "Search",
    },
    ta: {
      homes: "விற்பனைக்கு புதிய வீடுகள்",
      company: "நிறுவனம்",
      login: "உள்நுழை",
      signup: "பதிவுபெறு",
      menu: "மெனு",
      search: "தேடல்",
    },
    si: {
      homes: "විකිණීමට නව නිවාස",
      company: "සමාගම",
      login: "පිවිසෙන්න",
      signup: "ලියාපදිංචි වන්න",
      menu: "මෙනුව",
      search: "සොයන්න",
    },
  };

  const text = labels[language];

  return (
    <>
    <header className="site-header">
      <div className="site-header-inner">
        <div className="site-brand-group">
          <Link href="/" className="site-logo" aria-label="LankaNewHomes home">
            {/* eslint-disable-next-line @next/next/no-img-element -- small static brand image */}
            <img src="/brand/lankanewhomes-logo.png" alt="LankaNewHomes" width={640} height={287} className="site-logo-img site-logo-mark" />
          </Link>
          <form
            className="header-search"
            action="/search"
            method="get"
            role="search"
            onSubmit={(event) => {
              event.preventDefault();
              setNavSearchOpen(false);
              // Same as the home page hero search: "plots in Negombo" goes to the land page, everything else to project search, an empty search opens /search.
              const query = navQuery.trim();
              const wantsLand = query ? parseNaturalSearch(query).land === true : false;
              if (query) trackEvent("search", { search_term: query.slice(0, 100), search_location: "nav", wants_land: wantsLand });
              router.push(query ? `${wantsLand ? "/land" : "/search"}?q=${encodeURIComponent(query)}` : "/search");
            }}
            onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setNavSearchOpen(false); }}
          >
            <IconSearch size={16} stroke={1.75} aria-hidden="true" />
            <input type="search" name="q" value={navQuery} autoComplete="off" onChange={(event) => { setNavQuery(event.target.value); setNavSearchOpen(true); }} onFocus={() => setNavSearchOpen(true)} placeholder={`Try searching "apartments in Colombo"`} aria-label={text.search} />
            <button type="submit" className="header-search-button" aria-label={text.search}><IconSearch size={18} stroke={1.75} aria-hidden="true" /></button>
            {navSearchOpen && navQuery.trim().length < 2 ? (
              <div className="header-search-chips" onMouseDown={(event) => event.preventDefault()}>
                <SearchFeaturedStrip layout="grid" items={navDefaultFeatured} onPick={() => setNavSearchOpen(false)} />
                <SearchQuickChips onPick={() => setNavSearchOpen(false)} />
              </div>
            ) : null}
            {navSearchOpen && navQuery.trim().length >= 2 && (navSuggestions.length > 0 || navFeatured.length > 0) ? (
              <div className="header-search-suggestions" role="listbox" aria-label="Search suggestions" onMouseDown={(event) => event.preventDefault()}>
                <SearchFeaturedStrip layout="grid" items={navFeatured} onPick={() => setNavSearchOpen(false)} />
                {(navFeatured.length ? navSuggestions.filter((suggestion) => !suggestion.sponsored) : navSuggestions).map((suggestion) => (
                  <button key={`${suggestion.detail}-${suggestion.label}`} type="button" role="option" aria-selected={false} onMouseDown={(event) => event.preventDefault()} onClick={() => { if (suggestion.sponsored) trackFeatured("click", { placement: "search-autocomplete", projectSlug: suggestion.href.split("/").pop(), developer: suggestion.developer }); setNavSearchOpen(false); setNavQuery(suggestion.label); router.push(suggestion.href); }}>
                    <IconSearch size={16} aria-hidden="true" /><span>{suggestion.label}</span><small>{suggestion.sponsored ? <em className="fp-sponsored" style={{ fontStyle: "normal" }}>Featured</em> : suggestion.detail}</small>
                  </button>
                ))}
              </div>
            ) : null}
          </form>
        </div>
        <nav onMouseEnter={loadMegaTiles} onMouseMove={loadMegaTiles} onFocus={loadMegaTiles}>
          <div {...megaHover} className={`nav-dropdown${megaClosed ? " is-closed" : ""}${navPath.startsWith("/projects") ? " is-active" : ""}`}>
            <Link href="/projects"><MobileHomeIcon size={24} /><span>{text.homes}</span></Link>
            <NavMegaPanel menuKey="homes" tiles={megaTiles[MEGA_MENUS.homes.tiles]} onNavigate={closeMega} />
          </div>
          <div {...megaHover} className={`nav-dropdown${megaClosed ? " is-closed" : ""}${navPath.startsWith("/land") ? " is-active" : ""}`}>
            <Link href="/land"><MobileLandIcon size={24} /><span>Land</span></Link>
            <NavMegaPanel menuKey="land" tiles={megaTiles[MEGA_MENUS.land.tiles]} onNavigate={closeMega} />
          </div>
          <div {...megaHover} className={`nav-dropdown${megaClosed ? " is-closed" : ""}${["/about", "/contact", "/blog", "/press"].some((r) => navPath.startsWith(r)) ? " is-active" : ""}`}>
            <span className="nav-dropdown-label"><MobileCompanyIcon size={24} /><span>{text.company}</span></span>
            <NavMegaPanel menuKey="company" tiles={megaTiles[MEGA_MENUS.company.tiles]} onNavigate={closeMega} />
          </div>
        </nav>
        <div className="header-actions">
          {/* Log in is enough on desktop; the login form links to sign up (owner, 2026-10-05). */}
          <AccountMenu loginLabel={text.login} signupLabel={text.signup} showSignup={false} />
        </div>
        <div className="mobile-header-actions">
          <button type="button" className="mobile-search-trigger" aria-label={text.search} onClick={() => setMobileSearchOpen(true)}>
            <IconSearch size={20} stroke={1.75} />
          </button>
          <button className="mobile-menu" onClick={() => setMobileMenuOpen((v) => !v)} aria-expanded={mobileMenuOpen} aria-label={text.menu}>
            {mobileMenuOpen ? <TablerX size={26} stroke={1} /> : <IconMenu2 size={26} stroke={1} />}
          </button>
        </div>
      </div>
      <div className={`mobile-menu-panel${mobileMenuOpen ? " is-open" : ""}`}>
          <div className="mobile-menu-group mobile-menu-group-link">
            <Link href="/" onClick={() => setMobileMenuOpen(false)}>
              <MobileHomeIcon /> Home
            </Link>
          </div>
          <div className="mobile-menu-group">
            <button
              type="button"
              className={`mobile-menu-group-label mobile-menu-group-toggle${openMobileGroup === "homes" ? " is-open" : ""}`}
              aria-expanded={openMobileGroup === "homes"}
              onClick={() => setOpenMobileGroup(openMobileGroup === "homes" ? null : "homes")}
            >
              <span className="mobile-menu-group-toggle-label">
                <MobileBuildingIcon /> {text.homes}
              </span>
              <TablerChevronRight size={18} stroke={1} className="mobile-menu-group-chevron" aria-hidden="true" />
            </button>
            {openMobileGroup === "homes" ? (
              <>
                <Link href="/projects" onClick={() => setMobileMenuOpen(false)}>All new homes</Link>
                <Link href="/projects?type=Condominium" onClick={() => setMobileMenuOpen(false)}>Condominium</Link>
                <Link href="/projects?type=Apartments" onClick={() => setMobileMenuOpen(false)}>Apartments</Link>
                <Link href="/projects?type=Villas" onClick={() => setMobileMenuOpen(false)}>Villas</Link>
                <Link href="/projects?type=Mixed+Use" onClick={() => setMobileMenuOpen(false)}>Mixed Use</Link>
                <Link href="/projects?type=Housing" onClick={() => setMobileMenuOpen(false)}>Housing</Link>
                <Link href="/projects?type=Township+Developments" onClick={() => setMobileMenuOpen(false)}>Township Developments</Link>
                <Link href="/projects?type=Private+Residence" onClick={() => setMobileMenuOpen(false)}>Private Residence</Link>
                <Link href="/projects?type=Townhouse" onClick={() => setMobileMenuOpen(false)}>Townhouse</Link>
              </>
            ) : null}
          </div>
          <div className="mobile-menu-group">
            <button
              type="button"
              className={`mobile-menu-group-label mobile-menu-group-toggle${openMobileGroup === "land" ? " is-open" : ""}`}
              aria-expanded={openMobileGroup === "land"}
              onClick={() => setOpenMobileGroup(openMobileGroup === "land" ? null : "land")}
            >
              <span className="mobile-menu-group-toggle-label">
                <MobileLandIcon /> Lands
              </span>
              <TablerChevronRight size={18} stroke={1} className="mobile-menu-group-chevron" aria-hidden="true" />
            </button>
            {openMobileGroup === "land" ? (
              <>
                <Link href="/land" onClick={() => setMobileMenuOpen(false)}>All land</Link>
                <Link href="/land?landUse=Residential" onClick={() => setMobileMenuOpen(false)}>Residential</Link>
                <Link href="/land?landUse=Commercial" onClick={() => setMobileMenuOpen(false)}>Commercial</Link>
                <Link href="/land?landUse=Agricultural" onClick={() => setMobileMenuOpen(false)}>Agricultural</Link>
                <Link href="/land?landUse=Mixed+Use" onClick={() => setMobileMenuOpen(false)}>Mixed Use</Link>
              </>
            ) : null}
          </div>
          <div className="mobile-menu-group">
            <button
              type="button"
              className={`mobile-menu-group-label mobile-menu-group-toggle${openMobileGroup === "company" ? " is-open" : ""}`}
              aria-expanded={openMobileGroup === "company"}
              onClick={() => setOpenMobileGroup(openMobileGroup === "company" ? null : "company")}
            >
              <span className="mobile-menu-group-toggle-label">
                <MobileCompanyIcon /> {text.company}
              </span>
              <TablerChevronRight size={18} stroke={1} className="mobile-menu-group-chevron" aria-hidden="true" />
            </button>
            {openMobileGroup === "company" ? (
              <>
                <Link href="/about" onClick={() => setMobileMenuOpen(false)}>About</Link>
                <Link href="/contact" onClick={() => setMobileMenuOpen(false)}>Contact</Link>
                <Link href="/blog" onClick={() => setMobileMenuOpen(false)}>Blog</Link>
                <Link href="/press" onClick={() => setMobileMenuOpen(false)}>Press</Link>
              </>
            ) : null}
          </div>
          <div className="mobile-menu-actions">
            <AccountMenu loginLabel={text.login} signupLabel={text.signup} />
          </div>
          <div className="mobile-menu-language language-segmented" role="group" aria-label="Language switcher">
            <button type="button" className={language === "en" ? "active" : undefined} onClick={() => setLanguage("en")}>EN</button>
            <button type="button" className={language === "si" ? "active" : undefined} onClick={() => setLanguage("si")}>සිංහල</button>
            <button type="button" className={language === "ta" ? "active" : undefined} onClick={() => setLanguage("ta")}>தமிழ்</button>
          </div>
        </div>
    </header>
    <MobileSearchOverlay open={mobileSearchOpen} onClose={() => setMobileSearchOpen(false)} location="nav" />
    </>
  );
}

// Footer brand is the plain-text wordmark (Lanka·New·Homes with "New" in
// brand orange), not /logo.svg — the old approach inverted the whole SVG to
// white for the dark background, which turned the orange house badge into a
// blank white square. The same wordmark exists as a standalone asset at
// public/logo-wordmark.svg / logo-wordmark-white.svg (Archivo 700 outlined
// to paths) for use outside the site.
export function Footer() {
  const { language, setLanguage } = useLanguage();
  return (
    <footer className="site-footer">
      <div className="footer-inner">
        <div className="footer-brand-row">
          <Link href="/" className="footer-wordmark" aria-label="LankaNewHomes home">
            {/* eslint-disable-next-line @next/next/no-img-element -- small static brand image */}
            <img src="/brand/lankanewhomes-logo-white.png" alt="LankaNewHomes" width={640} height={287} className="footer-logo-mark" />
          </Link>
          <Link href="/for-developers" className="footer-cta">List your project</Link>
        </div>
        <p className="footer-tagline">Discover new homes and land for sale across Sri Lanka, all in one place.</p>
        <div className="footer-social-row" role="group" aria-label="Follow LankaNewHomes">
          <div className="footer-follow-buttons">
            <a href="https://www.instagram.com/lankanewhomes/" target="_blank" rel="noopener noreferrer" className="footer-follow-button" aria-label="Follow LankaNewHomes on Instagram">
              <IconBrandInstagram size={16} stroke={1.75} aria-hidden="true" /> Instagram
            </a>
            <a href="https://www.tiktok.com/@lankanewhomes" target="_blank" rel="noopener noreferrer" className="footer-follow-button" aria-label="Follow LankaNewHomes on TikTok">
              <IconBrandTiktok size={16} stroke={1.75} aria-hidden="true" /> TikTok
            </a>
            <a href="https://www.facebook.com/lankanewhomes" target="_blank" rel="noopener noreferrer" className="footer-follow-button" aria-label="Follow LankaNewHomes on Facebook">
              <IconBrandFacebook size={16} stroke={1.75} aria-hidden="true" /> Facebook
            </a>
            <a href="https://www.linkedin.com/company/144207855/" target="_blank" rel="noopener noreferrer" className="footer-follow-button" aria-label="Follow LankaNewHomes on LinkedIn">
              <IconBrandLinkedin size={16} stroke={1.75} aria-hidden="true" /> LinkedIn
            </a>
          </div>
        </div>

        <div className="footer-link-groups">
          <div className="footer-link-group">
            <p className="footer-link-row-label">Explore</p>
            <nav className="footer-link-row" aria-label="Explore listings">
              <Link href="/projects">New homes for sale</Link>
              <Link href="/land">Land for sale</Link>
              <Link href="/neighborhoods">Neighborhoods</Link>
              <Link href="/postal-codes">Postal codes</Link>
              <Link href="/developers">Developers</Link>
              <Link href="/construction-companies">Construction companies</Link>
              <Link href="/architects">Architects</Link>
              <Link href="/interior-designers">Interior designers</Link>
              <Link href="/marketing-companies">Marketing companies</Link>
              <Link href="/sales-companies">Sales companies</Link>
            </nav>
          </div>

          <div className="footer-link-group">
            <p className="footer-link-row-label">For developers</p>
            <nav className="footer-link-row" aria-label="For developers">
              <Link href="/for-developers">Why list with us</Link>
              <Link href="/web-design">Website design for developers</Link>
              <Link href="/developers/register">Developer register</Link>
              <Link href="/developers/login">Developer login</Link>
            </nav>
          </div>

          <div className="footer-link-group">
            <p className="footer-link-row-label">Company</p>
            <nav className="footer-link-row" aria-label="Company">
              <Link href="/about">About</Link>
              <Link href="/contact">Contact</Link>
              <Link href="/blog">Blog</Link>
              <Link href="/press">Press</Link>
            </nav>
          </div>

          <div className="footer-link-group">
            <p className="footer-link-row-label">Legal</p>
            <nav className="footer-link-row" aria-label="Legal">
              <Link href="/privacy">Privacy Policy</Link>
              <Link href="/cookies">Cookie Policy</Link>
              <Link href="/terms">Terms of Service</Link>
              <Link href="/sitemap">Sitemap</Link>
            </nav>
          </div>
        </div>

        <div className="footer-bottom">
          <p className="copyright">© {new Date().getFullYear()} LankaNewHomes. All rights reserved.</p>
          <div className="footer-language" role="group" aria-label="Language switcher">
            <button type="button" className={language === "en" ? "active" : undefined} onClick={() => setLanguage("en")} aria-pressed={language === "en"}>EN</button>
            <button type="button" className={language === "si" ? "active" : undefined} onClick={() => setLanguage("si")} aria-pressed={language === "si"}>සිංහල</button>
            <button type="button" className={language === "ta" ? "active" : undefined} onClick={() => setLanguage("ta")} aria-pressed={language === "ta"}>தமிழ்</button>
          </div>
        </div>
      </div>
    </footer>
  );
}

export function ProjectOverview({ project }: { project: Project }) {
  const detailsSentence = `${project.name} by ${project.developerName} is located in ${project.location}. ${project.type} with ${project.units} units across ${project.floors} floors. ${project.constructionStatus} and expected completion in ${project.completionYear}.`;
  const launchDate = project.launchDate ? new Date(project.launchDate) : null;
  const salesStarted = launchDate && !Number.isNaN(launchDate.getTime())
    ? launchDate.toLocaleDateString("en-US", { month: "short", year: "numeric" })
    : "";

  return (
    <section className="project-overview-shell">
      <div className="project-main-overview">
        <h3>Overview</h3>
        <div className="project-main-overview-copy">
          <p>{project.description}</p>
          <p>{project.summary}</p>
          <p className="overview-fact-line">{detailsSentence}</p>
        </div>
        <div className="project-overview-pill-row" aria-label="Project snapshot">
          {hasDisplayValue(project.status) ? <span>{project.status}</span> : null}
          {hasDisplayValue(project.neighborhood) ? <span>{project.neighborhood}</span> : null}
          {hasDisplayValue(project.type) ? <span>{project.type}</span> : null}
        </div>
      </div>

      <div className="project-overview-details-head">
        <p>Project details</p>
        <h3 className="project-overview-title">{project.name}</h3>
      </div>

      <div className="project-overview-layout">
        <div className="project-overview-left">
          {hasDisplayValue(project.status) ? <p className="project-overview-eyebrow">{project.status.toUpperCase()}</p> : null}
          {hasDisplayValue(project.neighborhood) ? <p className="project-overview-eyebrow">{project.neighborhood.toUpperCase()}</p> : null}

          <p className="project-overview-text">
            {project.name} by <Link href={`/developers/${project.developerSlug}`} className="overview-link">{project.developerName}</Link> in {project.location} is a {project.type.toLowerCase()} with {project.units} units.
          </p>

          <div className="project-overview-bottom-rows">
            <p>
              <strong>Neighborhood:</strong>{" "}
              {project.neighborhoodSlug
                ? <Link href={`/neighborhoods/${project.neighborhoodSlug}`} className="overview-link">{project.neighborhood}</Link>
                : <Link href={`/projects?neighborhood=${encodeURIComponent(project.neighborhood)}`} className="overview-link">{project.neighborhood}</Link>}
            </p>
            <p>
              <strong>Building type:</strong> {project.type}
            </p>
          </div>
        </div>

        <div className="project-overview-right" role="list" aria-label="Project details list">
          {hasDisplayValue(project.bedrooms) ? <p role="listitem"><strong>Beds:</strong> {project.bedrooms}</p> : null}
          {hasDisplayValue(project.bathrooms) ? <p role="listitem"><strong>Baths:</strong> {project.bathrooms}</p> : null}
          {hasDisplayValue(project.ownership) ? <p role="listitem"><strong>Ownership:</strong> {project.ownership}</p> : null}
          {hasDisplayValue(project.status) ? <p role="listitem"><strong>Listing status:</strong> {project.status}</p> : null}
          {hasDisplayValue(salesStarted) ? <p role="listitem"><strong>Sales started:</strong> {salesStarted}</p> : null}
          {hasDisplayValue(project.constructionStatus) ? <p role="listitem"><strong>Construction status:</strong> {project.constructionStatus}</p> : null}
          {hasDisplayValue(project.completionYear) ? <p role="listitem"><strong>Completed in:</strong> {project.completionYear}</p> : null}
          {hasDisplayValue(project.developerName) ? (
            <p role="listitem">
              <strong>Builders:</strong> <Link href={`/developers/${project.developerSlug}`} className="overview-link">{project.developerName}</Link>
              {(project.coDevelopers ?? []).filter((entry) => entry.name).map((entry) => <span key={entry.name}>, {entry.name}</span>)}
            </p>
          ) : null}
          {hasDisplayValue(project.salesCompanyName) ? <p role="listitem"><strong>Sales company:</strong> {renderEntityLink(project.salesCompanyName ?? "", project.salesCompanySlug, "/sales-companies", "overview-link")}</p> : null}
          {hasDisplayValue(project.interiorDesignerName) ? <p role="listitem"><strong>Interior designer:</strong> {renderEntityLink(project.interiorDesignerName ?? "", project.interiorDesignerSlug, "/interior-designers", "overview-link")}</p> : null}
        </div>
      </div>
    </section>
  );
}

const NEARBY_CATEGORY_ICON: Record<NearbyPlace["category"], React.ComponentType<{ className?: string }>> = {
  School: Building2,
  Hospital: HeartPulse,
  Shopping: LayoutGrid,
  Restaurant: UtensilsCrossed,
  Transport: Navigation,
  Landmark: Landmark,
  Access: MapPinned,
  Road: Route,
  Business: Briefcase,
};

// Shared accordion UI — used both by NeighborhoodSection (the "Neighborhood"
// tab on a project page) and the standalone neighborhood guide page, so the
// two stay visually identical rather than drifting into two designs. Takes
// plain group data (from groupNearbyPlaces, a server-safe helper) and
// resolves icons here on the client — a resolved icon *component* can't
// itself be passed as a server->client prop.
export function NearbyPlacesAccordion({ groups }: { groups: ReturnType<typeof groupNearbyPlaces> }) {
  // Every row starts collapsed (owner, 2026-09-11) — the first group used
  // to open by default.
  const [openKey, setOpenKey] = useState<string | null>(null);

  if (groups.length === 0) return null;

  return (
    <div className="key-features-list">
      {groups.map((group) => {
        const isOpen = openKey === group.key;
        const Icon = NEARBY_CATEGORY_ICON[group.key];
        return (
          <div key={group.key} className={`key-features-row ${isOpen ? "open" : ""}`}>
            <button
              type="button"
              className="key-features-row-trigger"
              aria-expanded={isOpen}
              onClick={() => setOpenKey(isOpen ? null : group.key)}
            >
              <Icon className="h-6 w-6" aria-hidden="true" />
              <span>{group.label}</span>
              <ChevronDown className="key-features-chevron h-6 w-6" aria-hidden="true" />
            </button>
            {isOpen ? (
              <div className="key-features-row-body">
                {group.items.map((place) => {
                  // Travel times are stored in the name, e.g. "Odel (12 min by car)" — shown as
                  // "Odel: 12 min by car" rather than "Odel (12 min by car): Nearby"
                  // (owner, 2026-10-01: "how you structure this info is wrong").
                  const timed = place.name.match(/^(.*?)\s*\(([^)]*\bmin(?:ute)?s?\b[^)]*)\)\s*$/i);
                  const label = timed ? timed[1] : place.name;
                  const value = hasDisplayValue(place.distanceKm)
                    ? formatDistanceKm(place.distanceKm ?? 0)
                    : timed
                      ? timed[2].replace(/\bminutes?\b/i, "min").replace(/\s+/g, " ").trim()
                      : "Nearby";
                  return (
                    <span key={place.name} className="key-features-item">
                      <span className="key-features-item-label">{label}:</span> {value}
                    </span>
                  );
                })}
              </div>
            ) : null}
          </div>
        );
      })}
    </div>
  );
}

// First sentence(s) of a neighborhood description, cut at a sentence end so the
// preview never stops mid-word.
function neighborhoodExcerpt(text: string, maxChars = 240): string {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= maxChars) return clean;
  const cut = clean.slice(0, maxChars);
  const lastStop = Math.max(cut.lastIndexOf(". "), cut.lastIndexOf("— "));
  return lastStop > 80 ? cut.slice(0, lastStop + 1) : `${cut.replace(/\s+\S*$/, "")}…`;
}

export type NeighborhoodPreview = { name: string; slug: string; heroImage?: string; description?: string; highlights?: string[] };

export function NeighborhoodSection({ nearby, neighborhoodName, neighborhoodSlug, neighborhoodPageExists, neighborhood }: { nearby: NearbyPlace[]; neighborhoodName?: string; neighborhoodSlug?: string; neighborhoodPageExists?: boolean; neighborhood?: NeighborhoodPreview }) {
  const { t } = useListingT();
  const groups = groupNearbyPlaces(nearby);

  if (!hasDisplayValue(neighborhoodName) && groups.length === 0) return null;

  // With a linked neighborhood page the section previews it (photo, a few
  // highlights) and links straight to the full guide; otherwise it falls back
  // to the old "View neighbourhood" search link.
  const highlights = (neighborhood?.highlights ?? []).filter(Boolean).slice(0, 3);
  const excerpt = neighborhood?.description ? neighborhoodExcerpt(neighborhood.description) : "";

  return (
    <section id="neighborhood" className="key-features-shell" aria-label="Neighborhood">
      <div className="key-features-pattern" aria-hidden="true" />
      <h2>{t("Neighborhood")}</h2>

      {neighborhood && neighborhoodPageExists ? (
        <div className="neighborhood-preview">
          {neighborhood.heroImage ? (
            <Link href={`/neighborhoods/${neighborhood.slug}`} className="neighborhood-preview-media" aria-label={`${neighborhood.name} neighborhood guide`}>
              <Image src={neighborhood.heroImage} alt={neighborhood.name} fill sizes="(max-width: 900px) 100vw, 420px" style={{ objectFit: "cover" }} />
            </Link>
          ) : null}
          <div className="neighborhood-preview-body">
            <h3>About {neighborhood.name}</h3>
            {excerpt ? <p>{excerpt}</p> : null}
            {highlights.length > 0 ? (
              <ul>
                {highlights.map((highlight) => <li key={highlight}>{highlight}</li>)}
              </ul>
            ) : null}
            <Link href={`/neighborhoods/${neighborhood.slug}`} className="featured-listings-button neighborhood-section-explore">
              Read the {neighborhood.name} guide
              <ArrowUpRight className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
            </Link>
          </div>
        </div>
      ) : null}

      <NearbyPlacesAccordion groups={groups} />

      {hasDisplayValue(neighborhoodName) && !(neighborhood && neighborhoodPageExists) ? (
        <Link href={neighborhoodPageExists && neighborhoodSlug ? `/neighborhoods/${neighborhoodSlug}` : `/search?q=${encodeURIComponent(neighborhoodName!)}`} className="featured-listings-button neighborhood-section-explore">
          View neighbourhood
          <ArrowUpRight className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
        </Link>
      ) : null}
    </section>
  );
}

// Reuses AmenitiesShowcaseSection's exact click-to-swap card design
// (amenities-showcase-*) for the neighborhood page's landmark highlights —
// no per-landmark photos exist yet, so every entry shows the same
// text-only placeholder AmenitiesShowcaseSection already falls back to for
// an amenity with no matched gallery image, rather than inventing new CSS.
export type LandmarkPhoto = { landmark: string; url: string; caption?: string; credit?: string; sourceUrl?: string };

// Without a photo only these kinds of place qualify as a "known landmark"; schools, transport, roads,
// access points and business districts stay in "What's Nearby".
const LANDMARK_LIST_CATEGORIES: NearbyPlace["category"][] = ["Landmark", "Hospital", "Shopping", "Restaurant"];

export function KnownLandmarksSection({ nearby, title = "Known Landmarks", photos = [] }: { nearby: NearbyPlace[]; title?: string; photos?: LandmarkPhoto[] }) {
  const { t } = useListingT();
  const photoFor = (name: string) => photos.find((photo) => photo.landmark === name);
  // Places with a photo come first so the cards that can show a picture are never cut off, and a photo
  // lets a school or station qualify too; without one, schools and transport stay in "What's Nearby".
  const landmarkItems = useMemo(() => {
    const hasPhoto = (place: NearbyPlace) => photos.some((photo) => photo.landmark === place.name);
    const withPhoto = nearby.filter(hasPhoto);
    const without = nearby.filter((place) => !hasPhoto(place) && LANDMARK_LIST_CATEGORIES.includes(place.category));
    return [...withPhoto, ...without].slice(0, 8);
  }, [nearby, photos]);

  const [activeIndex, setActiveIndex] = useState(0);
  const active = landmarkItems[Math.max(0, Math.min(activeIndex, landmarkItems.length - 1))];

  if (!landmarkItems.length || !active) return null;
  const activePhoto = photoFor(active.name);

  return (
    <section id="known-landmarks" className="amenities-showcase-shell" aria-label={title}>
      <h2>{t(title)}</h2>

      <div className="amenities-showcase-grid">
        <figure className={`amenities-showcase-image-wrap${activePhoto ? " has-landmark-photo" : " no-image"}`}>
          {activePhoto ? (
            <>
              <Image src={activePhoto.url} alt={activePhoto.caption ?? active.name} width={1400} height={950} sizes="(max-width: 900px) 100vw, 780px" className="amenities-showcase-image" />
              {activePhoto.caption || activePhoto.credit ? (
                <figcaption className="landmark-photo-caption">
                  {activePhoto.caption ? <strong>{activePhoto.caption}</strong> : null}
                  {activePhoto.credit ? (
                    activePhoto.sourceUrl ? (
                      <a href={activePhoto.sourceUrl} target="_blank" rel="noopener noreferrer">{activePhoto.credit}</a>
                    ) : (
                      <span>{activePhoto.credit}</span>
                    )
                  ) : null}
                </figcaption>
              ) : null}
            </>
          ) : (
            <div className="amenities-showcase-image-placeholder" aria-hidden="true">
              <span>{active.name}</span>
            </div>
          )}
        </figure>

        <div className="amenities-showcase-list" role="list" aria-label="Landmark details">
          {landmarkItems.map((place, index) => {
            const isActive = index === activeIndex;

            return (
              <button
                key={place.name}
                type="button"
                role="listitem"
                className={`amenities-showcase-item ${isActive ? "active" : ""}`.trim()}
                aria-pressed={isActive}
                onClick={() => setActiveIndex(index)}
              >
                <span className="amenities-showcase-item-icon" aria-hidden="true">✓</span>
                <span className="amenities-showcase-item-copy">
                  <strong>{place.name}</strong>
                  {place.distanceKm ? ` — ${formatDistanceKm(place.distanceKm)} away` : ""}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export function LeadTable({ rows }: { rows: Lead[] }) {
  return (
    <div className="overflow-x-auto border border-stone-200 bg-white">
      <table className="w-full min-w-175 text-sm"><thead className="bg-stone-50"><tr><th className="p-3 text-left">Name</th><th className="p-3 text-left">Project</th><th className="p-3 text-left">Date</th><th className="p-3 text-left">Status</th></tr></thead><tbody>{rows.map((r) => <tr key={r.id} className="border-t border-stone-100"><td className="p-3">{r.name}</td><td className="p-3">{r.projectSlug}</td><td className="p-3">{r.date}</td><td className="p-3">{r.status}</td></tr>)}</tbody></table>
    </div>
  );
}

export function ResultsToolbar({ count }: { count: number }) {
  return (
    <div className="flex flex-wrap items-center gap-2 border border-stone-200 bg-white p-3 text-sm">
      <Search className="h-4 w-4" aria-hidden="true" />
      <span>{count} {count === 1 ? "PROJECT" : "PROJECTS"}</span>
    </div>
  );
}

export function PriceTag({ amount }: { amount: number }) {
  return <span>{compactLkr(amount)}</span>;
}
