import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ADD_ONS, CONTACT, EXTRA_SPOT, PROJECT_OPTIONS, projectOptionLabel, TIERS } from "@/lib/featured/config";
import { ADVERTISE_PUBLIC } from "@/lib/featured/demo";
import { HeroDrawing, PlacementMock, mockGrid, type MockKind } from "./placement-mock";

// "How your package looks" (owner, 2027-01-02: "create a page shows how our packages will be displayed", inspired by another portal's
// performance page, written in our own words). One small drawing per placement, grouped by the package that unlocks it, then the paid
// extras. Prices come from src/lib/featured/config.ts. Not indexed, linked only from /advertise.
export const metadata: Metadata = {
  title: "How your package looks",
  description: "See where your project appears on LankaNewHomes with a Featured, Premium or Elite package.",
  robots: { index: false, follow: false },
};

type Spot = { kind: MockKind; title: string; where: string; text: string; image?: string };

const FEATURED: Spot[] = [
  { kind: "results-card", image: "/advertise/how-it-looks/results-card.webp", where: "Search results", title: "Featured badge and highlighted card", text: "Your project card carries a Featured badge and stands out from the plain cards around it." },
  { kind: "results-inline", image: "/advertise/how-it-looks/results-inline.webp", where: "Search results", title: "Sponsored card inside the results", text: "A card for your project appears between the normal results as buyers scroll, on pages that match it." },
  { kind: "map-pin", image: "/advertise/how-it-looks/map-pin.webp", where: "Map search", title: "Bigger pin on the map", text: "Your pin is larger and stays visible when buyers look for homes on the map." },
  { kind: "similar", image: "/advertise/how-it-looks/similar.webp", where: "Other listing pages", title: "In Similar and Nearby projects", text: "Buyers reading about a project near yours see your project in the rows under it." },
  { kind: "thank-you", image: "/advertise/how-it-looks/thank-you.webp", where: "After an enquiry", title: "On the thank-you page", text: "After a buyer sends an enquiry, your project is one of the homes we suggest next." },
];

const PREMIUM: Spot[] = [
  { kind: "pinned-top", image: "/advertise/how-it-looks/pinned-top.webp", where: "Location and category pages", title: "Pinned in the top 3", text: "Your project sits above the normal results on pages for its location and type of home, such as apartments in Colombo." },
  { kind: "search-bar", where: "Search box, phone and desktop", title: "Photo card in the search box", text: "The moment a buyer taps the search box, your project is there with its photo, before they type." },
  { kind: "guide", where: "Buying guides", title: "Cards inside matching guides", text: "Guides on the topic your project fits show its card between the paragraphs." },
  { kind: "directory", image: "/advertise/how-it-looks/directory.webp", where: "Developers page", title: "Pinned on the developers list", text: "Your company is at the top of the developers list, marked Featured." },
  { kind: "logo-video", image: "/advertise/how-it-looks/logo-video.webp", where: "Your cards", title: "Your logo and video on your cards", text: "Your cards show your company logo and play your project video." },
];

const ELITE: Spot[] = [
  { kind: "hero", image: "/advertise/how-it-looks/hero.webp", where: "Homepage", title: "1 week on the homepage hero each month", text: "Your project fills the big picture at the top of the homepage for a week every month." },
  { kind: "banner", image: "/advertise/how-it-looks/banner.webp", where: "Location and category pages", title: "Banner on matching pages", text: "A wide banner for your project at the top of the pages for its location and type." },
  { kind: "menu-card", image: "/advertise/how-it-looks/menu-card.webp", where: "Top menu", title: "Card in the Projects menu", text: "Your project photo in the menu that opens from the top of every page." },
  { kind: "logo-bar", where: "Homepage", title: "Logo in the homepage developer row", text: "Your logo in the row of developers on the homepage." },
  { kind: "social-icons", image: "/advertise/how-it-looks/social-icons.webp", where: "Your listing pages", title: "Your social media icons", text: "Facebook, Instagram, TikTok and YouTube icons on your listings and profile. Other packages show only WhatsApp and Request info." },
  { kind: "competitor-free", where: "Your listing pages", title: "No competitors on your pages", text: "No other developer's paid projects appear on your project pages." },
  { kind: "email", where: "Weekly email", title: "First in our weekly email", text: "Your listing opens our weekly email to subscribers, and we make 2 social posts about it each month." },
  { kind: "facebook-cover", where: "Our Facebook page", title: "On our Facebook page cover", text: "Your project is the cover picture of the LankaNewHomes Facebook page." },
];

const rs = (amount: number) => `Rs. ${amount.toLocaleString("en-US")}`;
// "1 project Rs. 40,000, 2 projects Rs. 50,000 or up to 3 projects Rs. 60,000 a month."
const sizes = (tier: "premium" | "elite") => (PROJECT_OPTIONS[tier] ?? []).map((o) => `${projectOptionLabel(tier, o)} ${rs(o.priceLkrPerMonth)}`).join(", ").replace(/, ([^,]*)$/, " or $1");

function Section({ id, title, sub, spots, tone }: { id: string; title: string; sub: string; spots: Spot[]; tone: string }) {
  return (
    <section className={`fdv-box ${tone}`} id={id} aria-label={title}>
      <div className="wdx-section-head">
        <h2>{title}</h2>
        <p>{sub}</p>
      </div>
      <div className={mockGrid}>
        {spots.map((spot) => <PlacementMock key={spot.title} {...spot} />)}
      </div>
    </section>
  );
}

export default function HowItLooksPage() {
  if (!ADVERTISE_PUBLIC) notFound();
  const live = ADD_ONS["whatsapp-live-chat"];
  const link = ADD_ONS["website-link"];
  const extras: Spot[] = [
    { kind: "website-link", where: `Extra: ${rs(link.priceLkr)} ${link.unit}`, title: link.name, text: `${link.description} ${link.max ?? ""}`.trim() },
    { kind: "whatsapp-chat", image: "/advertise/how-it-looks/whatsapp-chat.webp", where: live.priceLkr > 0 ? `Extra: ${rs(live.priceLkr)} ${live.unit}` : "Extra: price coming soon", title: live.name, text: live.description },
  ];
  return (
    <div className="fdv-page adv-page">
      <section className="fdv-hero fdv-hero--split" aria-label="How your package looks">
        <div className="fdv-hero-split-inner">
          <div className="fdv-hero-content">
            <h1 className="fdv-hero-headline">See where your project shows up.</h1>
            <p className="fdv-hero-sub">Each picture is a real page of LankaNewHomes, shown with sample projects in the paid spots. Where a spot cannot be shown as a real page, there is a drawing marked Example. Every package also gets everything in the ones below it.</p>
            <div className="fdv-hero-ctas">
              <Link className="fdv-cta-final-button" href="/advertise#packages">See prices</Link>
              <a href={`${CONTACT.whatsappHref}?text=${encodeURIComponent("Hi, I'd like to talk about advertising packages on LankaNewHomes.")}`} className="fdv-cta-secondary fdv-hero-explore-link">WhatsApp {CONTACT.whatsappDisplay}</a>
            </div>
          </div>
          <HeroDrawing image="/advertise/how-it-looks/hero.webp" />
        </div>
      </section>
      <Section id="featured" tone="fdv-box--cream" title={`Featured, ${rs(TIERS.featured.priceLkrPerMonth)} a month`} sub={`${TIERS.featured.projectSlots} project. ${TIERS.featured.tagline}`} spots={FEATURED} />
      <Section id="premium" tone="fdv-box--gray" title={`Premium, from ${rs(PROJECT_OPTIONS.premium?.[0]?.priceLkrPerMonth ?? TIERS.premium.priceLkrPerMonth)} a month`} sub={`${sizes("premium")} a month, then ${rs(EXTRA_SPOT.premium?.priceLkrPerMonth ?? 0)} for each extra project. Everything in Featured, plus:`} spots={PREMIUM} />
      <Section id="elite" tone="fdv-box--cream" title={`Elite, from ${rs(PROJECT_OPTIONS.elite?.[0]?.priceLkrPerMonth ?? TIERS.elite.priceLkrPerMonth)} a month`} sub={`${sizes("elite")} a month, then ${rs(EXTRA_SPOT.elite?.priceLkrPerMonth ?? 0)} for each extra project. Everything in Premium, first in every rotation, plus:`} spots={ELITE} />
      <Section id="extras" tone="fdv-box--gray" title="Paid extras" sub="Sold on their own, each with its own monthly price." spots={extras} />
    </div>
  );
}
