import type { Metadata } from "next";
import { clipDescription, withSocial } from "@/lib/seo";

export type BlogExample = { name: string; href: string; src: string; alt: string; note: string };

export type BlogSection = {
  heading: string;
  body: string;
  /** Short list under the paragraph (owner, 2026-10-23: "add some bulleted points so it's easy to read"). */
  bullets?: string[];
  /** Illustration shown between the paragraph and the list. */
  image?: { src: string; alt: string; /** Small muted line under the photo, e.g. "Photo: Pexels". */ credit?: string };
  /** A row of small captioned photos (e.g. four areas), shown where `image` would be. `galleryCredit` is the muted credit line under the row. */
  gallery?: { src: string; alt: string; caption: string }[];
  galleryCredit?: string;
  /** Real listings that show the point (owner, 2026-11-27: "update with visuals… i want the user engaging… use the images from the website").
   * Shown as photo cards that open the listing; one card is wide, two or three sit in a row. */
  examples?: BlogExample[];
  /** An interactive widget shown under the paragraph (owner, 2026-11-27: engaging articles). Only the citizenship route picker exists. */
  widget?: "citizenship-picker" | "abroad-clock" | "care-picker" | "care-calendar" | "flyback-checklist" | "buy-build-picker" | "routes-compare" | "land-price-chart" | "build-cost-estimator" | "forged-deeds-stat" | "red-flag-checker" | "check-steps" | "deed-or-title" | "visit-season-picker" | "holiday-price-chart" | "own-or-stay-calculator" | "wattala-route" | "wattala-population" | "wattala-land-prices";
  /** One highlighted takeaway at the end of the section. */
  callout?: string;
  /** Puts the whole section in one of the site's soft contained boxes (owner, 2026-10-23: "apply a container bg"). */
  tone?: "sage" | "cream" | "gray" | "lilac";
};

export type BlogPost = {
  slug: string;
  path: string;
  metaTitle: string;
  metaDescription: string;
  title: string;
  excerpt: string;
  category: string;
  author: string;
  publishDate: string; // ISO date, e.g. "2026-09-29"
  readMinutes: number;
  /** The one article pinned to the top of /blog as the featured article (owner, 2026-10-02). Set on a single post. */
  featured?: boolean;
  /** Draft = reachable only by its direct URL: hidden from /blog, the sitemap and search engines, with a draft notice on
   * the page. Remove the flag to publish (owner, 2026-10-02: "don't publish it … preview link"). */
  draft?: boolean;
  /** Closing call-to-action box; the default (web-design service) is used when omitted. */
  cta?: { heading: string; body: string; links: { label: string; href: string }[]; /** Up to three short steps shown as cards beside the text. */ steps?: string[] };
  heroImage: string;
  /** Link-preview cover (1200x630, black look with the title) shown when the post is shared; falls back to heroImage. */
  previewImage?: string;
  /** Describes the hero photo for search and screen readers; empty = decorative. */
  heroImageAlt?: string;
  /** ISO date of the last meaningful edit (structured data dateModified). */
  updatedDate?: string;
  intro: string;
  sections: BlogSection[];
  /** Official pages the facts came from, shown as a short "Sources" list under the last section. The only place a post links off the site. */
  sources?: { label: string; href: string }[];
};

// Config-driven, same pattern as src/lib/guides.ts — add an entry here and a
// route reads it, rather than a bespoke page per post. Only one post exists
// today; this is still worth the small amount of structure since a blog is
// meant to accumulate posts over time, unlike a one-off guide.

export const blogPosts: Record<string, BlogPost> = {
  "7-ways-to-make-your-project-website-sell-more-units": {
    slug: "7-ways-to-make-your-project-website-sell-more-units",
    path: "/blog/7-ways-to-make-your-project-website-sell-more-units",
    metaTitle: "7 Ways to Make Your Project Site Sell More",
    metaDescription:
      "Seven fixes that turn visitors to a property project website into enquiries: real images, visible prices, one-tap contact, dated progress photos, a phone-first design, speed and more.",
    title: "7 Ways to Make Your Project Site Sell More",
    excerpt:
      "A LankaNewHomes listing gets your project found. Your own website decides whether the buyer enquires. These seven fixes make the biggest difference.",
    category: "Web design",
    author: "LankaNewHomes",
    publishDate: "2026-09-29",
    updatedDate: "2026-10-24",
    readMinutes: 4,
    heroImage: "https://media.lankanewhomes.com/projects/crystal-sands-sky-villas/gallery/crystal-sands-sky-villas_building-exterior.jpg",
    previewImage: "https://media.lankanewhomes.com/blog/7-ways-to-make-your-project-website-sell-more-units/preview.png",
    heroImageAlt: "A new beachfront apartment building in Hikkaduwa, Sri Lanka",
    intro:
      "A listing gets your project found. What happens next, after a Facebook ad click, a signboard QR code or a referral, usually happens on your own website. Seven fixes decide whether that visitor enquires. Counts below are from the 107 projects on LankaNewHomes in October 2026.",
    sections: [
      {
        heading: "Quick answer",
        tone: "cream",
        body: "Seven fixes turn a visitor into an enquiry.",
        bullets: [
          "Use your own images, and show prices and floor plans.",
          "Make contact one tap: WhatsApp and a call button.",
          "Show dated progress, build for phones and keep the site fast.",
        ],
      },
      {
        heading: "Should the site use your own images?",
        examples: [
          { name: "Central Park Boulevard, Port City Colombo", href: "/projects/central-park-boulevard-port-city-colombo", src: "https://media.lankanewhomes.com/projects/central-park-boulevard-port-city-colombo/gallery/central-park-boulevard-port-city-colombo_aerial-dusk.jpg", alt: "Aerial view of the Central Park Boulevard towers, canal and parks at dusk", note: "The developer's own aerial render of the towers, canal and parks" },
        ],
        tone: "gray",
        body: "Yes. Buyers can tell a site built around your development from a template with your logo on it. Lead with your own renders, floor plans and site photos, not stock images of a villa that is not yours.",
        image: { src: "https://media.lankanewhomes.com/blog/7-ways-to-make-your-project-website-sell-more-units/site-own-t.png", alt: "Lead with your own renders, floor plans and site photos" },
        callout: "If construction has not started, professional renders are worth the cost. They are the first thing a buyer judges the project by.",
      },
      {
        heading: "Should you show prices and floor plans?",
        examples: [
          { name: "BayFonte Marina Villas", href: "/projects/bayfonte-marina-villas", src: "https://media.lankanewhomes.com/projects/bayfonte-marina-villas/floor-plans/bayfonte-marina-villas_type-a-3br-2950.jpg", alt: "Floor plan of a Type A three-bedroom villa at BayFonte Marina Villas", note: "Type A 3-bedroom villa, 2,950 sq ft: the floor plan is open to every visitor" },
        ],
        tone: "sage",
        body: "Yes. \"From Rs. X\" keeps a serious buyer on the page. \"Contact us for pricing\" sends them to a developer who showed a number. A floor plan locked behind a form is one more step most visitors will not take.",
        image: { src: "https://media.lankanewhomes.com/blog/7-ways-to-make-your-project-website-sell-more-units/site-numbers-t.png", alt: "72 of 107 LankaNewHomes projects publish a starting price, 92 show floor plans and 10 publish a price for individual floor plans" },
        callout: "See how [project pages](/projects) show a starting price and floor plans next to each other, and read [what buyers actually look for](/blog/what-buyers-actually-look-for-in-a-new-home-in-sri-lanka) in a new home.",
      },
      {
        heading: "How easy should it be to contact you?",
        tone: "cream",
        body: "One tap. A form at the bottom of a long page loses the buyer who only wanted to ask one question.",
        image: { src: "https://media.lankanewhomes.com/blog/7-ways-to-make-your-project-website-sell-more-units/site-contact-t.png", alt: "WhatsApp, call and a short enquiry form" },
        bullets: [
          "A WhatsApp chat button in the header, repeated near every unit type.",
          "A tap-to-call number that works on a phone.",
        ],
      },
      {
        heading: "Should you show construction progress?",
        examples: [
          { name: "Grand Lavinia, Mount Lavinia", href: "/projects/grand-lavinia-mount-lavinia", src: "https://media.lankanewhomes.com/projects/grand-lavinia-mount-lavinia/construction/grand-lavinia-mount-lavinia_construction/2026-10-11-2.jpg", alt: "Construction of the 9th residential floor slab at Grand Lavinia", note: "Dated update, 11 October 2026: 9th residential floor slab concreting started" },
        ],
        tone: "gray",
        body: "Yes, with dated photos. An off-plan buyer hands over a deposit before there is a building to walk through. A project that shows them stands out.",
        image: { src: "https://media.lankanewhomes.com/blog/7-ways-to-make-your-project-website-sell-more-units/site-progress-t.png", alt: "Dated photos of foundations, structure and finishing" },
        callout: "Nothing new to show? Skip the update. A stale progress section reads worse than none.",
      },
      {
        heading: "Is your site built for a phone?",
        tone: "sage",
        body: "Design the phone layout first, then scale up. Visitors arrive from a Facebook ad, a WhatsApp forward or a QR code, and often on a phone.",
        image: { src: "https://media.lankanewhomes.com/blog/7-ways-to-make-your-project-website-sell-more-units/site-phone-t.png", alt: "Readable text, full-width floor plans and thumb-friendly forms" },
        callout: "Open your own site on a phone. If you have to pinch to read a price, a buyer will leave.",
      },
      {
        heading: "How fast should the site load?",
        tone: "cream",
        body: "Fast enough that nobody waits. A gallery of 8 MB photos loads slowly on mobile data, and a slow site loses the visitor before the price or the contact button appears.",
        image: { src: "https://media.lankanewhomes.com/blog/7-ways-to-make-your-project-website-sell-more-units/site-speed-t.png", alt: "Compress photos, keep pages lean and test on a phone with mobile data" },
        callout: "Test with mobile data, not office wifi.",
      },
      {
        heading: "Should buyers have more than one way to enquire?",
        tone: "gray",
        body: "Yes. Some buyers want to talk now, some want to read first, and some want to be called back. A site with one path turns the others away.",
        image: { src: "https://media.lankanewhomes.com/blog/7-ways-to-make-your-project-website-sell-more-units/site-paths-t.png", alt: "Talk now by phone or WhatsApp, read first in a brochure, or be called back through a form" },
        callout: "Put your brochure one tap away, so a buyer can read it before they call.",
      },
    ],
  },
  "how-to-choose-the-right-lankanewhomes-package": {
    slug: "how-to-choose-the-right-lankanewhomes-package",
    path: "/blog/how-to-choose-the-right-lankanewhomes-package",
    metaTitle: "Choosing the Right LankaNewHomes Package",
    metaDescription:
      "How to choose a LankaNewHomes developer package: how many spots you need, swapping projects, whether annual billing pays off, and what Campaign is for.",
    title: "How to Choose the Right LankaNewHomes Package for Your Project",
    excerpt:
      "Listing is always free. A paid package only changes how many of your projects get extra reach. Here is how to tell which one fits.",
    category: "For developers",
    author: "LankaNewHomes",
    publishDate: "2026-09-30",
    updatedDate: "2026-10-24",
    readMinutes: 2,
    draft: true,
    heroImage: "https://media.lankanewhomes.com/projects/villa-sahana/gallery/villa-sahana_image-01.webp",
    heroImageAlt: "A new villa with a private pool on Sri Lanka's south coast",
    intro:
      "Listing on LankaNewHomes is free, permanently. A paid package only buys reach: your project shown in more places, to more buyers, more often. Choose by how many projects you are actively selling right now.",
    sections: [
      {
        heading: "How many paid spots do you need?",
        tone: "gray",
        body: "Match the package to the projects you are selling now. A single-project developer mid-sale is covered by Featured or Featured Plus, so Developer Pro's extra spots would go unused. Running several developments at once? The cost per project drops sharply as you move up a tier.",
        image: { src: "https://media.lankanewhomes.com/blog/how-to-choose-the-right-lankanewhomes-package/package-spots-t.png", alt: "Featured has one paid spot, Featured Plus three, Developer Pro five plus the analytics dashboard" },
      },
      {
        heading: "Can you change which projects use the spots?",
        tone: "sage",
        body: "Yes. A package buys a number of spots, not a fixed list of projects.",
        image: { src: "https://media.lankanewhomes.com/blog/how-to-choose-the-right-lankanewhomes-package/package-swap-t.png", alt: "When a development sells out, swap in a new launch; the swap is immediate and the end date does not reset" },
        callout: "That is what makes a multi-project package worth it even if your lineup changes over the year.",
      },
      {
        heading: "Is annual billing worth it?",
        tone: "cream",
        body: "Usually, if you want the reach for a full sales cycle. Most developments take 12 months or more to sell out.",
        image: { src: "https://media.lankanewhomes.com/blog/how-to-choose-the-right-lankanewhomes-package/package-billing-t.png", alt: "Monthly and quarterly cost the same per month; annual is priced at 10 months for 12 months of coverage" },
      },
      {
        heading: "What is the Campaign package for?",
        tone: "gray",
        body: "A launch window, a price-drop promotion or a handover push. It is not meant for year-round use.",
        image: { src: "https://media.lankanewhomes.com/blog/how-to-choose-the-right-lankanewhomes-package/package-campaign-t.png", alt: "Ongoing reach from the other packages compared with a fixed-period Campaign push" },
      },
      {
        heading: "What do you get free, whichever package you choose?",
        tone: "sage",
        body: "Paying does not unlock features your free listing was missing.",
        image: { src: "https://media.lankanewhomes.com/blog/how-to-choose-the-right-lankanewhomes-package/package-free-t.png", alt: "Free on every listing: project page, photos and floor plans, brochure, WhatsApp and phone enquiries, Verified badge with any package" },
        callout: "Paying moves you up in search and city-page ranking, into the homepage's featured rotation and, on Developer Pro, pins you in the developer directory.",
      },
    ],
    cta: {
      heading: "List your project for free.",
      body: "Listing is always free. Paid packages only add reach.",
      links: [
        { label: "List your project", href: "/for-developers" },
      ],
    },
  },
  "what-buyers-actually-look-for-in-a-new-home-in-sri-lanka": {
    slug: "what-buyers-actually-look-for-in-a-new-home-in-sri-lanka",
    path: "/blog/what-buyers-actually-look-for-in-a-new-home-in-sri-lanka",
    metaTitle: "What to Check Before Buying a Home in Sri Lanka",
    metaDescription:
      "Five things to check before you choose a new home in Sri Lanka: the real commute, the floor plan, how far construction is, the full payment plan and whether the developer replies.",
    title: "What Buyers Should Check Before Choosing a New Home in Sri Lanka",
    excerpt:
      "Not the render on the cover page. Five checks that tell you more about a new home than the headline price.",
    category: "Market insights",
    author: "LankaNewHomes",
    publishDate: "2026-10-01",
    updatedDate: "2026-10-24",
    readMinutes: 3,
    featured: true,
    heroImage: "https://media.lankanewhomes.com/projects/crystal-sands-sky-villas/gallery/crystal-sands-sky-villas_suite-living-room-ocean-view.jpg",
    previewImage: "https://media.lankanewhomes.com/blog/what-buyers-actually-look-for-in-a-new-home-in-sri-lanka/preview.png",
    heroImageAlt: "Living room of a new apartment with an ocean view in Hikkaduwa",
    intro:
      "Before you choose a new home in Sri Lanka, check five things: the real commute, the floor plan, how far construction has got, the full payment plan, and whether the developer replies. The counts below come from the 107 projects on LankaNewHomes in October 2026.",
    sections: [
      {
        heading: "Quick answer",
        tone: "cream",
        body: "Check five things before you choose a new home.",
        bullets: [
          "The real commute and whether your furniture fits the floor plan.",
          "How far construction has got, and the full payment plan.",
          "Whether the developer replies the same day.",
        ],
      },
      {
        heading: "How far is it from the places you go every day?",
        examples: [
          { name: "Bay One Residences, Port City Colombo", href: "/projects/bay-one-residences-colombo", src: "https://media.lankanewhomes.com/projects/bay-one-residences-colombo/road-map/bay-one-residences-colombo_road-map-brochure.jpg", alt: "Road map showing how to reach Bay One Residences in Port City Colombo", note: "The listing's road map: check your own drive against it" },
        ],
        tone: "gray",
        body: "Look past the address. \"Colombo 5\" tells you less than it used to. What matters is the drive to your office, your child's school and the nearest hospital, and how the road feels at rush hour.",
        image: { src: "https://media.lankanewhomes.com/blog/what-buyers-actually-look-for-in-a-new-home-in-sri-lanka/buy-commute-t.png", alt: "Check the commute to your office, the distance to schools and hospitals, and the nearest expressway entrance" },
        callout: "Browse [projects](/projects) by area, and read our [neighbourhood guides](/neighborhoods) to see what each area is like. Still deciding on the type of home? Compare [land, an apartment and a house](/blog/land-apartment-or-house-in-sri-lanka).",
      },
      {
        heading: "Will your furniture fit the floor plan?",
        examples: [
          { name: "Bayfonte Marina Resort Apartments", href: "/projects/bayfonte-marina", src: "https://media.lankanewhomes.com/projects/bayfonte-marina/floor-plans/bayfonte-marina_2br-01-04.jpg", alt: "Floor plan of a two-bedroom apartment at Bayfonte Marina", note: "2-bedroom unit 01/04, 1,095 sq ft, with room sizes on the plan" },
        ],
        tone: "sage",
        body: "Compare the plan with what you own now. Room sizes and a clear floor plan help more than a render of the finished living room.",
        image: { src: "https://media.lankanewhomes.com/blog/what-buyers-actually-look-for-in-a-new-home-in-sri-lanka/buy-plan-t.png", alt: "Place your furniture in the plan and check room sizes" },
      },
      {
        heading: "How far along is construction?",
        examples: [
          { name: "Havelock Signature, Colombo 5", href: "/projects/havelock-signature-colombo-05", src: "https://media.lankanewhomes.com/projects/havelock-signature-colombo-05/construction/havelock-signature-colombo-05_construction/2026-09-29.jpg", alt: "Construction of the 13th floor slab at Havelock Signature", note: "Dated update, 29 September 2026: 13th floor slab concreting started" },
        ],
        tone: "cream",
        body: "\"Under construction\" can mean foundations poured last month or handover in six weeks. It changes the price you should expect and the risk you take on.",
        image: { src: "https://media.lankanewhomes.com/blog/what-buyers-actually-look-for-in-a-new-home-in-sri-lanka/buy-progress-t.png", alt: "Ask whether the building is at foundations or finishing, ask for dated photos and ask for the handover date in writing" },
        callout: "No dated photos on the listing? Ask the developer for some before you pay a deposit.",
      },
      {
        heading: "What is the full payment plan?",
        examples: [
          { name: "Courtyard by Prime, Thalawathugoda", href: "/projects/courtyard-by-prime-samagi-mawatha-thalawathugoda", src: "https://media.lankanewhomes.com/projects/courtyard-by-prime-samagi-mawatha-thalawathugoda/gallery/courtyard-by-prime-samagi-mawatha-thalawathugoda_photo-3.webp", alt: "Courtyard by Prime homes in Thalawathugoda", note: "The full plan on the listing, until 31 December 2026: LKR 15M down payment, LKR 850K a month, balance at handover" },
        ],
        tone: "gray",
        body: "A price means little without the deposit, the stage payments and the amount due at handover. When two similar homes cost about the same, the one with the clearer plan is the safer choice.",
        image: { src: "https://media.lankanewhomes.com/blog/what-buyers-actually-look-for-in-a-new-home-in-sri-lanka/buy-payment-t.png", alt: "Ask for the deposit, the stage payments and the amount due at handover" },
        callout: "Put every figure in writing before you pay a deposit. Take our [five questions to ask before buying](/blog/questions-to-ask-before-buying-a-home-in-sri-lanka) to the meeting.",
      },
      {
        heading: "Does the developer reply?",
        tone: "sage",
        body: "A same-day reply to your first message is a good sign. Buyers who ask the same question of two developers learn a lot from the difference.",
        image: { src: "https://media.lankanewhomes.com/blog/what-buyers-actually-look-for-in-a-new-home-in-sri-lanka/buy-reply-t.png", alt: "A same-day reply is a good sign; compare the answers from two developers; look for the Responds within 24 hours badge" },
        callout: "Look for the \"Responds within 24 hours\" badge on a [project page](/projects).",
      },
    ],
    cta: {
      heading: "Find your next home.",
      body: "Browse new homes and land across Sri Lanka.",
      links: [
        { label: "Browse new homes", href: "/projects" },
        { label: "Browse land", href: "/land" },
      ],
    },
  },
  "sri-lanka-new-home-market-october-2026": {
    slug: "sri-lanka-new-home-market-october-2026",
    path: "/blog/sri-lanka-new-home-market-october-2026",
    metaTitle: "Sri Lanka Homes for Sale: New-Home Market, Oct 2026",
    metaDescription:
      "How the Sri Lankan new-home market looks in October 2026: rising condominium prices, fewer sales, higher borrowing costs, and what 107 projects and 349 land plots show.",
    title: "Sri Lanka Homes for Sale: How the New-Home Market Looks in October 2026",
    excerpt:
      "Prices are still climbing while fewer homes change hands, and borrowing costs more. What the Central Bank data says, and what developers' prices and floor plans on LankaNewHomes show.",
    category: "Market insights",
    author: "LankaNewHomes",
    publishDate: "2026-10-02",
    updatedDate: "2026-10-24",
    readMinutes: 5,
    draft: true,
    heroImage: "https://media.lankanewhomes.com/projects/edmonton-bliss-residencies/gallery/edmonton-bliss-residencies_aerial-skyline-view.jpg",
    heroImageAlt: "Aerial view of the Colombo skyline with new apartment towers",
    intro:
      "New condominium prices in Colombo are rising quickly, fewer buyers are completing purchases, and borrowing got more expensive in May. This article combines the latest Central Bank and industry data with the published prices, floor plans and land listings from the 107 projects and 349 land plots on LankaNewHomes in October 2026.",
    sections: [
      {
        heading: "Are new-home prices still rising?",
        tone: "gray",
        body: "Yes, but fewer homes are changing hands. The Central Bank of Sri Lanka's condominium survey for the first quarter of 2026 covers the Colombo District. Most units in completed projects were already sold, and most buyers were Sri Lankan residents paying with their own funds.",
        image: { src: "https://media.lankanewhomes.com/blog/sri-lanka-new-home-market-october-2026/mkt-prices-t.png", alt: "New condominium price index up 18.5 per cent, sales volume index down 15.2 per cent, Colombo District 65 per cent of sales" },
        callout: "Land moved the same way: Colombo District land prices were reported up 31.9 per cent year on year by March 2026.",
      },
      {
        heading: "Who is buying, and at what price?",
        tone: "sage",
        body: "Buyers are moving up the price ladder. Market reports of the Central Bank data show that price growth is partly the result of which homes were sold: fewer mid-priced purchases and more at the top.",
        image: { src: "https://media.lankanewhomes.com/blog/sri-lanka-new-home-market-october-2026/mkt-mix-t.png", alt: "Apartments above Rs. 75 million rose from 11 to 29 per cent of sales; the Rs. 25 to 50 million band fell from 49 to 29 per cent" },
        callout: "Asking prices are what sellers hope to get, not what buyers pay.",
      },
      {
        heading: "What does borrowing cost now?",
        tone: "cream",
        body: "More than a year ago. The Central Bank raised its policy rate by 100 basis points in May and held it on 30 September 2026. It expects inflation to stay in the high single digits until early 2027, and the economy grew 4.7 per cent in the first half of the year.",
        image: { src: "https://media.lankanewhomes.com/blog/sri-lanka-new-home-market-october-2026/mkt-rates-t.png", alt: "Policy rate 8.75 per cent, inflation 8.0 per cent in August, housing-loan rates of roughly 12.5 to 15.5 per cent at two large banks" },
        callout: "With loans costing more, compare the deposit, the stage payments and the balance at handover, not only the price.",
      },
      {
        heading: "What are developers asking on LankaNewHomes?",
        tone: "gray",
        body: "These are each developer's own \"from\" price for its lowest-priced unit, not a typical price and not a sale price. 35 projects publish no price, and only 29 of the 107 publish a deposit or payment plan.",
        image: { src: "https://media.lankanewhomes.com/blog/sri-lanka-new-home-market-october-2026/mkt-asking-t.png", alt: "72 of 107 projects publish a starting price, from Rs. 19.5 million to Rs. 317.5 million, in four price bands" },
        callout: "Before you visit, ask for the full price list and payment plan. A starting price describes only one unit.",
      },
      {
        heading: "What is actually being built?",
        tone: "sage",
        body: "Mostly homes with two or three bedrooms. The floor plans developers publish show what they expect buyers to want, and many buyers are paying for homes that will take years to finish.",
        image: { src: "https://media.lankanewhomes.com/blog/sri-lanka-new-home-market-october-2026/mkt-built-t.png", alt: "628 floor plans, mostly two and three bedrooms; 54 projects now selling; handover years from 2026 to 2031" },
        callout: "Check how far construction has got, using dated photos where the developer provides them.",
      },
      {
        heading: "Where does tourism meet property?",
        tone: "cream",
        body: "On the coast and in the hills. Several newer projects are hotel residencies in tourist areas, and the Sri Lanka Tourism Development Authority counted more than 1.64 million international arrivals by late September 2026, with India, the United Kingdom and China the largest sources.",
        image: { src: "https://media.lankanewhomes.com/blog/sri-lanka-new-home-market-october-2026/mkt-coast-t.png", alt: "Hotel residency starting prices: Sigiriya Rs. 26.6 million, Hikkaduwa Rs. 28 million, Negombo Rs. 39.4 million, Nuwara Eliya Rs. 72 million" },
        callout: "Developers often advertise rental or capital-gain projections. Treat them as marketing until you have the rental terms and the management agreement in writing.",
      },
      {
        heading: "How much land is for sale, and at what price?",
        tone: "gray",
        body: "A lot of plots, with wide gaps in price. Where plot sizes are published they run from 1 to 94 perches. Only 3 listings publish a total price, so compare per-perch prices in the same area.",
        image: { src: "https://media.lankanewhomes.com/blog/sri-lanka-new-home-market-october-2026/mkt-land-t.png", alt: "349 land plots, 135 in the Colombo District, 259 priced per perch from Rs. 65,000 to Rs. 6,950,000" },
        bullets: [
          "Lowest published price per perch: Rs. 65,000 in Colombo, Rs. 70,000 in Galle, Rs. 75,000 in Kalutara, Rs. 77,500 in Gampaha and Rs. 85,000 in Kandy.",
          "Location, road frontage and utilities explain much of the spread. Browse [land for sale](/land) by area.",
        ],
      },
      {
        heading: "What does this mean if you are buying?",
        tone: "sage",
        body: "Four things. Ask for the price list and payment plan before you visit. Compare deposit, stage payments and the balance at handover. Check construction progress. And if you are a foreign buyer, get legal advice first.",
        bullets: [
          "Foreign buyers: condominium units in a registered condominium can be bought on any level, provided the full price is paid in advance by inward foreign remittance. Freehold land is closed to foreigners, who can lease it for up to 99 years.",
          "Confirm the current rules with an attorney-at-law before you pay a deposit.",
        ],
        callout: "This article is general information, not financial or legal advice.",
      },
      {
        heading: "How reliable are these numbers?",
        tone: "cream",
        body: "Reliable for what they cover, and no more.",
        bullets: [
          "Central Bank figures come from its first-quarter 2026 condominium survey, which covers the Colombo District and other major cities. Interest-rate and inflation figures are from its 30 September 2026 policy statement.",
          "Prices on LankaNewHomes are the starting prices developers publish. They are not transaction prices, and some developers publish none.",
          "The tourism figure is from the tourism authority's published arrivals.",
        ],
      },
    ],
    cta: {
      heading: "See the homes behind the numbers.",
      body: "Browse new homes and land across Sri Lanka, with floor plans and developer prices.",
      links: [
        { label: "Browse new homes", href: "/projects" },
        { label: "Browse land", href: "/land" },
      ],
    },
  },
  "before-buying-land-in-sri-lanka": {
    slug: "before-buying-land-in-sri-lanka",
    path: "/blog/before-buying-land-in-sri-lanka",
    metaTitle: "Buying Land in Sri Lanka: A Simple Guide",
    metaDescription:
      "Buying land in Sri Lanka? Check the title, the survey plan and what you may build before you pay. A short guide to perches, deeds and costly mistakes.",
    title: "Before Buying Land in Sri Lanka",
    excerpt:
      "A simple guide to choosing the right land, understanding the land structure, and avoiding costly mistakes.",
    category: "Buying guide",
    author: "LankaNewHomes",
    publishDate: "2026-10-23",
    updatedDate: "2026-10-24",
    readMinutes: 3,
    heroImage: "https://media.lankanewhomes.com/lands/isla-hokandara/gallery/isla-hokandara_photo-01.png",
    previewImage: "https://media.lankanewhomes.com/blog/before-buying-land-in-sri-lanka/preview.png",
    heroImageAlt: "Aerial view of a gated residential plot development with tarred internal roads in Hokandara, Sri Lanka",
    intro:
      "Before you pay for land in Sri Lanka, have an attorney-at-law check the title, read the deed and survey plan, and confirm what you may build. This short guide shows how. It is general guidance, not legal advice.",
    sections: [
      {
        heading: "Quick answer",
        tone: "cream",
        body: "Before you pay for land, have an attorney-at-law check it.",
        bullets: [
          "Check the title, the deed and the survey plan.",
          "Confirm what you are allowed to build.",
          "Visit more than once, and avoid the five costly mistakes.",
        ],
      },
      {
        heading: "What should you decide before buying land in Sri Lanka?",
        examples: [
          { name: "Atigala Floralia", href: "/land/atigala-floralia", src: "https://media.lankanewhomes.com/lands/atigala-floralia/gallery/atigala-floralia_plots-marked-out.webp", alt: "Marked-out residential plots at Atigala Floralia", note: "Plots marked out on the ground, ready to view" },
        ],
        tone: "gray",
        body: "Decide what the land is for first. It shapes every other choice. Still choosing between a plot and a finished home? Read [what buyers look for in a new home](/blog/what-buyers-actually-look-for-in-a-new-home-in-sri-lanka).",
        image: { src: "https://media.lankanewhomes.com/blog/before-buying-land-in-sri-lanka/land-purpose-t.png", alt: "Three common reasons to buy land: a home to live in, an investment, or farming and a retreat" },
        callout: "Write down your purpose, your full budget including costs after purchase, and the largest size you would use.",
      },
      {
        heading: "How is land measured and priced in Sri Lanka?",
        tone: "sage",
        body: "On LankaNewHomes, 259 of the 349 [land listings](/land) publish a price per perch, from Rs. 65,000 to Rs. 6,950,000. To see what an acre looks like, open the [1 acre land page](/land/1-acre-land-for-sale-in-sri-lanka).",
        image: { src: "https://media.lankanewhomes.com/blog/before-buying-land-in-sri-lanka/land-measures-t.png", alt: "1 acre equals 4 roods equals 160 perches" },
        callout: "Compare plots in the same area with similar road access. The [lowest-priced plots](/land/cheap-land-for-sale-in-sri-lanka) and the [land around Colombo](/land/best-land-for-sale-in-colombo) show how far apart prices can be.",
      },
      {
        heading: "What documents should you check when buying land?",
        examples: [
          { name: "Lion Gate, Sinharagama", href: "/land/lion-gate-sinharagama", src: "https://media.lankanewhomes.com/lands/lion-gate-sinharagama/block-plan/lion-gate-sinharagama_block-plan-01.jpg", alt: "Block plan of the Lion Gate land project in Sinharagama", note: "The block plan on the listing: match each plot to the survey plan" },
        ],
        tone: "cream",
        body: "Check two documents: the deed and the survey plan. Ask to see both.",
        image: { src: "https://media.lankanewhomes.com/blog/before-buying-land-in-sri-lanka/land-documents-v2-t.png", alt: "Read the deed and the survey plan, then match them to the land" },
      },
      {
        heading: "How do you check the title of land in Sri Lanka?",
        tone: "gray",
        body: "Ask an attorney-at-law to trace the title at the Land Registry before you pay. It is the most important step, and worth paying for.",
        image: { src: "https://media.lankanewhomes.com/blog/before-buying-land-in-sri-lanka/land-title-t.png", alt: "What an attorney-at-law checks in a land title: registered owner, ownership history and anything attached to the land" },
        callout: "Many listings do not state the type of title, so ask in writing. Keep any reservation payment small until the title is cleared.",
      },
      {
        heading: "What can you build on the land you buy?",
        tone: "sage",
        body: "Only what the approvals allow. A plot is worth what you can legally do on it, so ask the local authority which approvals your building needs.",
        image: { src: "https://media.lankanewhomes.com/blog/before-buying-land-in-sri-lanka/land-build-t.png", alt: "What decides what you can build: land classification, approved plan, building lines and approvals" },
        callout: "If the seller cannot show an approval, ask the local authority directly before you commit.",
      },
      {
        heading: "What should you check when you visit the land?",
        examples: [
          { name: "Kahathuduwa Lush", href: "/land/kahathuduwa-lush", src: "https://media.lankanewhomes.com/lands/kahathuduwa-lush/gallery/kahathuduwa-lush_aerial-plots-with-internal-road.webp", alt: "Aerial view of plots and the internal road at Kahathuduwa Lush", note: "Plots and the internal road from above: walk the road, then check drainage" },
        ],
        tone: "cream",
        body: "Visit more than once, at different times of day, and after rain if you can.",
        image: { src: "https://media.lankanewhomes.com/blog/before-buying-land-in-sri-lanka/land-site-visit-t.png", alt: "What to check on site: road, utilities, drainage and boundaries" },
        bullets: [
          "A plot behind other plots needs a legal right of way. Ask to see it in the deed.",
          "Ask about road widening or other public projects nearby. Our [neighbourhood guides](/neighborhoods) describe many areas, and the [rural land listings](/land/rural-land-for-sale-in-sri-lanka) cover plots outside Colombo, Gampaha and Kalutara.",
        ],
      },
      {
        heading: "What are the costly mistakes when buying land?",
        tone: "gray",
        body: "Five mistakes cause most of the damage.",
        image: { src: "https://media.lankanewhomes.com/blog/before-buying-land-in-sri-lanka/land-mistakes-t.png", alt: "Five costly mistakes when buying land" },
        callout: "Ask your lawyer for the full cost: stamp duty, legal and notary fees, and registration. If someone sells for the owner under a power of attorney, check their authority. Not a Sri Lankan citizen? Special rules apply, so read [buying land with a foreign passport](/blog/buying-land-in-sri-lanka-with-a-foreign-passport) and get legal advice first. Living abroad and planning to return? Read [moving back to Sri Lanka after years abroad](/blog/moving-back-to-sri-lanka-after-years-abroad), and see the [10 mistakes Sri Lankans abroad make](/blog/mistakes-sri-lankans-abroad-make-buying-property-in-sri-lanka).",
      },
    ],
    cta: {
      heading: "Find land with the details you need.",
      body: "Browse land for sale across Sri Lanka.",
      links: [
        { label: "Browse all land", href: "/land" },
        { label: "Land in Colombo", href: "/land/best-land-for-sale-in-colombo" },
      ],
    },
  },
  "questions-to-ask-before-buying-a-home-in-sri-lanka": {
    slug: "questions-to-ask-before-buying-a-home-in-sri-lanka",
    path: "/blog/questions-to-ask-before-buying-a-home-in-sri-lanka",
    metaTitle: "Questions to Ask a Developer Before You Buy",
    metaDescription:
      "Buying a new apartment or house in Sri Lanka? Ask these questions first: when you get the deed, what you pay and when, how far the build is, and what happens if handover is late.",
    title: "Questions to Ask a Developer Before You Buy a Home in Sri Lanka",
    excerpt:
      "Deeds, payments, build quality and late handover. The questions buyers worry about most, and what a good answer sounds like.",
    category: "Buying guide",
    author: "LankaNewHomes",
    publishDate: "2026-11-02",
    readMinutes: 4,
    heroImage: "https://media.lankanewhomes.com/projects/lakefront-residencies/gallery/lakefront-residencies_exterior-gardens-lake-view.jpg",
    previewImage: "https://media.lankanewhomes.com/blog/questions-to-ask-before-buying-a-home-in-sri-lanka/preview.png",
    heroImageAlt: "A new residential building with gardens near Gregory Lake, Nuwara Eliya",
    intro:
      "Before you pay a deposit on a new home in Sri Lanka, ask the developer five things in writing: when you receive the deed, what you pay and when, how far the build has got, what the finishes are, and what happens if handover is late. These are the worries buyers raise most often when they ask each other for advice online. This is general guidance, not legal advice.",
    sections: [
      {
        heading: "Quick answer",
        tone: "cream",
        body: "Ask these five questions in writing before you pay a deposit.",
        bullets: [
          "When you get the deed, and what you pay and when.",
          "How far the build has got, and what the finishes are.",
          "What happens if handover is late. Have your own attorney read the agreement.",
        ],
      },
      {
        heading: "When will I receive the deed?",
        examples: [
          { name: "Marina Square, Uptown Colombo", href: "/projects/marina-square-uptown-colombo", src: "https://media.lankanewhomes.com/projects/marina-square-colombo-15/gallery/marina-square-colombo-15_tower-entrance-signage.jpg", alt: "Tower entrance and signage at Marina Square, Uptown Colombo", note: "Ask for the deed date in writing, whichever tower you choose" },
        ],
        tone: "gray",
        body: "Buyers most often worry about the deed arriving late or not at all. Ask for the date and put it in the sales agreement, not only in a brochure or a message.",
        image: { src: "https://media.lankanewhomes.com/blog/questions-to-ask-before-buying-a-home-in-sri-lanka/q-deed.png", alt: "Question 1: ask for the deed date in the agreement, have your own attorney read it, and ask what happens to your payments if it is delayed" },
        bullets: [
          "Ask when the deed is signed and registered, and who pays the stamp duty and legal fees.",
          "Ask your own attorney-at-law to read the sales agreement before you sign. A developer's lawyer works for the developer.",
          "Ask what happens to your payments if the deed is delayed.",
        ],
        callout: "A clear answer with a date is a good sign. \"It will be done after handover\" with no date is a reason to ask again.",
      },
      {
        heading: "What do I pay, and when?",
        examples: [
          { name: "Courtyard by Prime, Thalawathugoda", href: "/projects/courtyard-by-prime-samagi-mawatha-thalawathugoda", src: "https://media.lankanewhomes.com/projects/courtyard-by-prime-samagi-mawatha-thalawathugoda/gallery/courtyard-by-prime-samagi-mawatha-thalawathugoda_photo-4.jpg", alt: "Courtyard by Prime homes in Thalawathugoda", note: "Until 31 December 2026: LKR 15M down payment, LKR 850K a month, balance at handover" },
        ],
        tone: "sage",
        body: "A price is only the start. Ask for the deposit, each stage payment and the amount due at handover, as a schedule you can keep.",
        image: { src: "https://media.lankanewhomes.com/blog/questions-to-ask-before-buying-a-home-in-sri-lanka/q-payments.png", alt: "Question 2: ask about the deposit, whether stage payments follow the build or a date, and what is refundable" },
        bullets: [
          "Ask which payments are tied to a building stage, such as foundations or roof, and which are tied to a date.",
          "Ask whether the price can rise after you reserve, and what the reservation fee covers.",
          "Ask what is refundable if you change your mind or the project is delayed.",
        ],
        callout: "Keep the reservation payment small until your attorney has checked the documents. Our [guide to what buyers check](/blog/what-buyers-actually-look-for-in-a-new-home-in-sri-lanka) covers the payment plan too.",
      },
      {
        heading: "How far has the building got, and can I see it?",
        examples: [
          { name: "Royal Edge, Colombo 6", href: "/projects/royal-edge-colombo-06", src: "https://media.lankanewhomes.com/projects/royal-edge-colombo-06/construction/royal-edge-colombo-06_construction/2026-10-23-2.jpg", alt: "Construction at Royal Edge, Colombo 6, in October 2026", note: "Dated update, 23 October 2026: rooftop water tank, pool wall and staircase concreting done" },
        ],
        tone: "cream",
        body: "\"Under construction\" can mean a cleared site or a finished frame. Ask for dated photos, and visit the site yourself.",
        image: { src: "https://media.lankanewhomes.com/blog/questions-to-ask-before-buying-a-home-in-sri-lanka/q-build.png", alt: "Question 3: ask for dated progress photos, the approved plans and building approval, and visit the site or a finished project" },
        bullets: [
          "Ask for the approved plans and the building approval, and ask your attorney or an engineer to confirm they match what is being built.",
          "Ask to see a show unit or a finished building by the same developer. Many projects have no show unit, so a finished earlier project is the next best proof.",
          "Check the [project page](/projects) for construction updates and the date they were posted.",
        ],
      },
      {
        heading: "What exactly will the finishes be?",
        examples: [
          { name: "Marina Square, Uptown Colombo", href: "/projects/marina-square-uptown-colombo", src: "https://media.lankanewhomes.com/projects/marina-square-colombo-15/gallery/marina-square-colombo-15_kitchen.jpg", alt: "Kitchen with a built-in oven and hob at Marina Square", note: "Kitchen with built-in oven and hob: ask for the brands in writing" },
        ],
        tone: "gray",
        body: "Buyers say the brochure can look better than the finished home. Ask for a written list of finishes, brands and fittings, and ask that the agreement says the home will match it.",
        image: { src: "https://media.lankanewhomes.com/blog/questions-to-ask-before-buying-a-home-in-sri-lanka/q-finishes.png", alt: "Question 4: ask for the finishes and brands in writing, the floor areas in the agreement, and who fixes faults" },
        bullets: [
          "Ask for floor areas in the agreement, and whether they include shared walls and balconies.",
          "Ask who is responsible for fixing faults after handover, and for how long.",
          "If you can, speak to someone already living in a building by the same developer.",
        ],
      },
      {
        heading: "What happens if handover is late?",
        tone: "sage",
        body: "Delays happen. What matters is what the agreement says about them.",
        image: { src: "https://media.lankanewhomes.com/blog/questions-to-ask-before-buying-a-home-in-sri-lanka/q-late.png", alt: "Question 5: ask for the handover date in writing, a penalty or refund if it is missed, and what happens if the project stops" },
        bullets: [
          "Ask for the handover date in writing, and for any penalty or refund if it is missed.",
          "Ask what the developer will do if the project stops.",
          "Compare the answers from two developers. The clearer and faster reply is usually the safer choice.",
        ],
        callout: "Look for the \"Responds within 24 hours\" badge on a [project page](/projects), and ask the question before you pay anything.",
      },
      {
        heading: "What should you take to the meeting?",
        tone: "sage",
        body: "Screenshot this and take it with you.",
        image: { src: "https://media.lankanewhomes.com/blog/questions-to-ask-before-buying-a-home-in-sri-lanka/q-checklist.png", alt: "Checklist for the meeting: deed date, payment schedule, dated progress photos, a written list of finishes and late handover terms" },
        callout: "Ask in writing, and ask your own attorney to read the agreement before you sign. Buying a plot instead? Read [before buying land in Sri Lanka](/blog/before-buying-land-in-sri-lanka), or compare [land, an apartment and a house](/blog/land-apartment-or-house-in-sri-lanka).",
      },
    ],
    cta: {
      heading: "Compare new homes side by side.",
      body: "See prices, floor plans and construction progress for new homes across Sri Lanka.",
      links: [
        { label: "Browse new homes", href: "/projects" },
        { label: "Browse land", href: "/land" },
      ],
    },
  },
  "land-apartment-or-house-in-sri-lanka": {
    slug: "land-apartment-or-house-in-sri-lanka",
    path: "/blog/land-apartment-or-house-in-sri-lanka",
    metaTitle: "Land, Apartment or House in Sri Lanka: Which?",
    metaDescription:
      "Choosing between land, an apartment and a house in Sri Lanka? Compare cost, control, upkeep, risk and what you can do with each, with a short checklist for your budget.",
    title: "Land, Apartment or House in Sri Lanka: Which Should You Buy?",
    excerpt:
      "Same budget, three choices. What you get, what you take on, and the questions to ask before you pick one.",
    category: "Buying guide",
    author: "LankaNewHomes",
    publishDate: "2026-11-02",
    readMinutes: 4,
    heroImage: "https://media.lankanewhomes.com/lands/callisto-kadawatha/gallery/callisto-kadawatha_photo-03.jpg",
    previewImage: "https://media.lankanewhomes.com/blog/land-apartment-or-house-in-sri-lanka/preview.png",
    heroImageAlt: "Tarred road and residential plots in a land development in Kadawatha",
    intro:
      "With one budget you can often choose between buying land and building, buying a new apartment, or buying a house. Land gives you the most control and the most work. An apartment gives you a finished home with shared upkeep. A house sits between the two. This guide compares them so you can match the choice to your plans. It is general guidance, not financial or legal advice.",
    sections: [
      {
        heading: "Quick answer",
        tone: "cream",
        body: "Land gives the most control and the most work. An apartment is finished, with shared upkeep. A house sits between the two.",
        bullets: [
          "Add the costs after purchase to every price.",
          "Land needs a title check, an apartment a look at the developer.",
          "Match the choice to how you plan to live.",
        ],
      },
      {
        heading: "What do you get with each choice?",
        examples: [
          { name: "Land: Kahathuduwa Lush", href: "/land/kahathuduwa-lush", src: "https://media.lankanewhomes.com/lands/kahathuduwa-lush/gallery/kahathuduwa-lush_aerial-plots-with-internal-road.webp", alt: "Residential plots with an internal road at Kahathuduwa Lush", note: "A plot you build on yourself" },
          { name: "Apartment: Crystal Sands Sky Villas", href: "/projects/crystal-sands-sky-villas", src: "https://media.lankanewhomes.com/projects/crystal-sands-sky-villas/gallery/crystal-sands-sky-villas_building-exterior.jpg", alt: "Crystal Sands Sky Villas beachfront apartment building in Hikkaduwa", note: "A finished home with shared upkeep" },
          { name: "House: BayFonte Marina Villas", href: "/projects/bayfonte-marina-villas", src: "https://media.lankanewhomes.com/projects/bayfonte-marina-villas/gallery/bayfonte-marina-villas_exterior-villa-row.jpg", alt: "A row of villas at BayFonte Marina Villas", note: "Your own house and garden" },
        ],
        tone: "gray",
        body: "Start with what you want to own at the end.",
        image: { src: "https://media.lankanewhomes.com/blog/land-apartment-or-house-in-sri-lanka/land-get.png", alt: "Land is a plot you own, an apartment is a finished unit with shared areas, and a house is a home on its own plot" },
        bullets: [
          "Land: a plot you own outright. You decide what to build and when, within the approvals.",
          "Apartment: a finished unit in a building. You own your unit and share the common areas, such as the lift, the roof and the grounds.",
          "House: a home on its own plot, ready to live in, or a new house from a developer.",
        ],
      },
      {
        heading: "What does each one cost you?",
        tone: "sage",
        body: "The price you see is not the whole cost. On LankaNewHomes, 259 of the 349 [land listings](/land) publish a price per perch, from Rs. 65,000 to Rs. 6,950,000 (October 2026), so the same budget buys very different land depending on the area.",
        image: { src: "https://media.lankanewhomes.com/blog/land-apartment-or-house-in-sri-lanka/land-cost.png", alt: "Land adds building, approvals, a boundary wall and utilities; an apartment adds a service charge and legal fees; a house adds legal fees and repairs" },
        bullets: [
          "Land: add the cost of building, approvals, a boundary wall and utilities. Building costs come after the purchase, often over years.",
          "Apartment: add a monthly service charge for the shared areas, and legal fees at purchase.",
          "House: add legal fees, and keep a repair budget for an older house.",
        ],
        callout: "Ask your attorney for every cost at purchase: stamp duty, legal and notary fees and registration.",
      },
      {
        heading: "How much work and risk do you take on?",
        tone: "cream",
        body: "Each choice moves the work to a different person.",
        image: { src: "https://media.lankanewhomes.com/blog/land-apartment-or-house-in-sri-lanka/land-work.png", alt: "Land is the most work with title risk, an apartment is the least work with a late-build risk, and a house needs little work if it is in good repair" },
        bullets: [
          "Land: the most work. You manage the builder and the approvals. The main risk is the title, so [check it before you pay](/blog/before-buying-land-in-sri-lanka).",
          "Apartment: the least work once handed over. The main risk is a late or unfinished building, so [ask the developer the right questions](/blog/questions-to-ask-before-buying-a-home-in-sri-lanka).",
          "House: little work if it is finished and in good repair. Ask for the deed, the approved plan and the condition of the structure.",
        ],
      },
      {
        heading: "Which one suits you?",
        tone: "gray",
        body: "Match the choice to how you plan to live and how long you will stay.",
        image: { src: "https://media.lankanewhomes.com/blog/land-apartment-or-house-in-sri-lanka/land-suits.png", alt: "Land suits people who want to build and can wait, an apartment suits people who want to be close to work, a house suits people who want a garden and a finished home" },
        bullets: [
          "Choose land if you want to build your own home, can wait, and have a trusted builder and attorney.",
          "Choose an apartment if you want to be close to work and services, want shared security and want to move in without managing a build.",
          "Choose a house if you want a private garden and a finished home now.",
        ],
        callout: "Not sure? Compare real listings: [new homes](/projects), [land](/land) and the [area guides](/neighborhoods) for the places you are considering, and see [what buyers actually look for](/blog/what-buyers-actually-look-for-in-a-new-home-in-sri-lanka). Hold only a foreign passport? Read [buying land with a foreign passport](/blog/buying-land-in-sri-lanka-with-a-foreign-passport) first.",
      },
      {
        heading: "What should you do next?",
        tone: "sage",
        body: "Write down your budget including the costs after purchase, the longest commute you accept, and when you want to move in. Then look at two or three options in each category in the same area, and ask an attorney-at-law to check the documents before you pay. Moving back after years abroad? Read [what to know before you buy](/blog/moving-back-to-sri-lanka-after-years-abroad). Buying from abroad first? Read [how to buy from overseas](/blog/buy-property-in-sri-lanka-from-overseas). Want a second home to visit instead? Read [where to buy a holiday home](/blog/best-places-to-buy-a-holiday-home-in-sri-lanka). Choosing a home for retirement? Read the [retirement guide](/blog/retiring-in-sri-lanka-guide-for-sri-lankans-abroad).",
      },
    ],
    cta: {
      heading: "See what your budget buys.",
      body: "Browse new homes and land across Sri Lanka.",
      links: [
        { label: "Browse new homes", href: "/projects" },
        { label: "Browse land", href: "/land" },
      ],
    },
  },
  // Published 2026-11-26 (owner: "Make it live and push it"). Rewritten the same day as a short, visual article (owner: "boxes, keep it
  // simple... keep lower text... create some images"): one illustration card per section, made by lnh-reels/blog/make-cards.cjs in the land
  // guide style and stored on R2 (scripts/_upload-citizenship-blog-images.ts). Facts from the Department of Immigration and Emigration pages
  // and the London and Canberra High Commission pages, read 2026-11-26. Our reading, not official wording: an unfinished apartment counts only
  // once the deed is in the buyer's name.
  "sri-lanka-dual-citizenship-new-rules-2026": {
    slug: "sri-lanka-dual-citizenship-new-rules-2026",
    path: "/blog/sri-lanka-dual-citizenship-new-rules-2026",
    metaTitle: "Sri Lanka Dual Citizenship: Apply, Cost, 2026",
    metaDescription:
      "Sri Lanka dual citizenship in 2026: online applications from 29 October, the new age limit for children, the fees, the seven ways to qualify and what it means for home buyers.",
    title: "Sri Lanka Dual Citizenship: How to Apply, Cost and the 2026 Rules",
    excerpt:
      "Online applications, a new age limit for children, and how a home in Sri Lanka can be the asset behind your application.",
    category: "Buying guide",
    author: "LankaNewHomes",
    publishDate: "2026-11-26",
    readMinutes: 3,
    heroImage: "https://media.lankanewhomes.com/projects/villa-samagi/gallery/villa-samagi_image-01.webp",
    previewImage: "https://media.lankanewhomes.com/blog/sri-lanka-dual-citizenship-new-rules-2026/preview.png",
    heroImageAlt: "A new villa among palm trees on Sri Lanka's south coast",
    intro:
      "Two things changed in late 2026: you can now apply online, and children must apply before they turn 21. Everything else stays the same. This is general information, not legal advice.",
    sections: [
      {
        heading: "Quick answer",
        tone: "cream",
        body: "You can now apply online, and children must apply before they turn 21.",
        bullets: [
          "A home worth Rs. 2.5 million or more can be the asset behind your application, at any age.",
          "Government fee: USD 2,000, then USD 500 for a spouse and for each child.",
          "The fee is paid only after approval.",
        ],
      },
      {
        heading: "What is new in 2026?",
        tone: "gray",
        body: "The online system is for people applying through the head office in Battaramulla. From abroad, you still apply through your nearest Sri Lankan mission.",
        image: { src: "https://media.lankanewhomes.com/blog/sri-lanka-dual-citizenship-new-rules-2026/citizenship-changes-v2.png", alt: "Two changes in 2026: apply online through the head office from 29 October, and children must apply before they turn 21" },
      },
      {
        heading: "What does this mean for home buyers?",
        tone: "sage",
        body: "A [home in Sri Lanka](/projects) worth Rs. 2.5 million or more can be the asset behind your application, at any age.",
        image: { src: "https://media.lankanewhomes.com/blog/sri-lanka-dual-citizenship-new-rules-2026/citizenship-home-buyers-v2.png", alt: "For home buyers: a home worth Rs. 2.5 million or more can qualify, at any age, and the deed must be in your name" },
        callout: "Buying off-plan? The home counts only once the deed is in your name, so [ask when you will receive the deed](/blog/questions-to-ask-before-buying-a-home-in-sri-lanka). Buying a second home to visit? See [where to buy a holiday home](/blog/best-places-to-buy-a-holiday-home-in-sri-lanka).",
      },
      {
        heading: "Who can apply?",
        tone: "cream",
        body: "Sri Lankans who took, or are about to take, citizenship of another country.",
        image: { src: "https://media.lankanewhomes.com/blog/sri-lanka-dual-citizenship-new-rules-2026/citizenship-routes-v2.png", alt: "Two routes: resume Sri Lankan citizenship you lost, or retain it before taking another citizenship; one other country only" },
        callout: "Not Sri Lankan by origin? See [foreigners buying property](/guides/foreigners-buying-property), [buying land with a foreign passport](/blog/buying-land-in-sri-lanka-with-a-foreign-passport) and the [golden visa guide](/guides/golden-visa).",
      },
      {
        heading: "What are the seven ways to qualify?",
        tone: "gray",
        body: "You need one of these. For buyers, the property route is the simplest: most new [apartments](/guides/apartment-prices-in-colombo), [houses](/guides/house-prices-in-sri-lanka) and [land plots](/land) cost well above Rs. 2.5 million.",
        image: { src: "https://media.lankanewhomes.com/blog/sri-lanka-dual-citizenship-new-rules-2026/citizenship-seven-ways-v2.png", alt: "Seven ways to qualify: age 55, a diploma or degree, property worth Rs. 2.5 million, a rupee or dollar deposit, Treasury bonds, or being the spouse or child of an applicant" },
        callout: "Buying land? [Check the title before you pay](/blog/before-buying-land-in-sri-lanka). The same deed and title report support your application.",
      },
      {
        heading: "Which route are you?",
        tone: "cream",
        body: "Answer two questions to see your route and what to prepare.",
        widget: "citizenship-picker",
      },
      {
        heading: "What does it cost?",
        tone: "sage",
        body: "The fee is in US dollars. The day you pay is the day your dual citizenship starts.",
        image: { src: "https://media.lankanewhomes.com/blog/sri-lanka-dual-citizenship-new-rules-2026/citizenship-fees-v2.png", alt: "Fees: USD 2,000 for the main applicant, USD 500 for a spouse and USD 500 for each child, paid only after approval" },
      },
      {
        heading: "How do you apply?",
        tone: "cream",
        body: "Bring your birth certificate, passport, proof for your category and a police clearance for everyone over 16. Each family member applies separately.",
        image: { src: "https://media.lankanewhomes.com/blog/sri-lanka-dual-citizenship-new-rules-2026/citizenship-steps-v2.png", alt: "Six steps: choose your route, collect documents, apply online or at a mission, hand in originals, track online, pay and collect the certificate" },
        callout: "Rules and fees can change. Confirm them with the Department of Immigration and Emigration or your nearest Sri Lankan mission before you apply.",
      },
      {
        heading: "What should you do next?",
        tone: "gray",
        body: "If property is your route, compare [land, an apartment and a house](/blog/land-apartment-or-house-in-sri-lanka), look at the [area guides](/neighborhoods), and read about [investment property](/guides/investment-property) if you plan to rent the home out while you live abroad. Planning to live in Sri Lanka again? Read [moving back to Sri Lanka after years abroad](/blog/moving-back-to-sri-lanka-after-years-abroad). Retiring there? Read [retiring in Sri Lanka: a guide for Sri Lankans abroad](/blog/retiring-in-sri-lanka-guide-for-sri-lankans-abroad).",
      },
    ],
    cta: {
      heading: "Find the home behind your application.",
      body: "Browse new homes and land across Sri Lanka.",
      links: [
        { label: "Browse new homes", href: "/projects" },
        { label: "Browse land", href: "/land" },
      ],
    },
  },
  // PUBLISHED 2026-12-02 (owner: "push it", after previewing the draft). Written the same day (owner: "lets do 8 ... get images from unsplash, pexels"), article 8 of the "Sri Lankans abroad" list.
  // Research: Ubersuggest (moving back to sri lanka: 20 a month; sri lanka dual citizenship: 2,900, covered by the live dual citizenship article, so this
  // post links to it instead of repeating it) and AI SEO Crew; Land (Restrictions on Alienation) Act text (section 2 bars transfers to foreigners, section
  // 3(1)(b) condominium parcels paid by inward foreign remittance, 3(1)(d) inheritance or gift, 3(1)(e) dual citizens; consolidated copy with the 2017 and
  // 2018 amendments); Sri Lanka Customs travellers page (allowance by time abroad). Listing counts are from the database on 2026-12-02. The cover is a listing
  // photo (owner, 2026-11-26: covers use our own listing photos); the inline photos are free-licence Pexels and Unsplash images on R2
  // (scripts/_upload-moving-back-post-images.ts). Fees and the dual citizenship process are NOT restated here (live article is the source).
  "moving-back-to-sri-lanka-after-years-abroad": {
    slug: "moving-back-to-sri-lanka-after-years-abroad",
    path: "/blog/moving-back-to-sri-lanka-after-years-abroad",
    metaTitle: "Moving Back to Sri Lanka: What to Know First",
    metaDescription:
      "Moving back to Sri Lanka after years abroad? Citizenship, tax, bank accounts, where to live, title checks and how to buy a home or land safely.",
    title: "Moving Back to Sri Lanka After Years Abroad: What to Know Before You Buy",
    excerpt:
      "Your citizenship status decides how you can buy. Here is what to sort out, in order, before you pay a deposit on a home or land in Sri Lanka.",
    category: "Buying guide",
    author: "LankaNewHomes",
    publishDate: "2026-12-02",
    readMinutes: 7,
    heroImage: "https://media.lankanewhomes.com/projects/the-palace-gampaha/gallery/the-palace-gampaha_apartment-blocks-and-pool.jpg",
    previewImage: "https://media.lankanewhomes.com/blog/moving-back-to-sri-lanka-after-years-abroad/preview.png",
    heroImageAlt: "Apartment blocks and a swimming pool at a completed home in Gampaha",
    intro:
      "Before you buy a home in Sri Lanka after years abroad, settle three things: your citizenship status, where you will live, and who will check the paperwork. Status comes first, because Sri Lankan law bars land transfers to foreigners but exempts dual citizens. This guide takes the steps in order, from citizenship, tax and bank accounts to choosing an area, checking the title and shipping your belongings. Figures come from Sri Lankan government pages, and listing counts from LankaNewHomes in December 2026. It is general information, not legal advice.",
    sections: [
      {
        heading: "Quick answer",
        tone: "cream",
        body: "Sort out your status, rent first, then buy something you can inspect.",
        bullets: [
          "If you gave up your Sri Lankan citizenship, the law treats you as a foreigner for land, unless you hold dual citizenship.",
          "Once you live in Sri Lanka for 183 days or more in a year, you are likely to be a tax resident. Ask a tax adviser before you move.",
          "Rent for a few months before you buy, if you can.",
          "A finished home is the easier first purchase after years away.",
          "Pay by bank transfer, and have your own attorney-at-law check the documents.",
        ],
      },
      {
        heading: "Can you buy property if you left Sri Lanka years ago?",
        tone: "gray",
        body: "It depends on your citizenship today. If you still hold Sri Lankan citizenship, you buy like any other citizen. If you took another passport and your Sri Lankan citizenship ended, the Land (Restrictions on Alienation) Act bars you from receiving land, unless an exemption applies.",
        image: { src: "https://media.lankanewhomes.com/lands/velasis-homagama/gallery/velasis-homagama_photo-01.jpg", alt: "The tarred entrance road and gateposts of the Velasis land project in Homagama" },
        bullets: [
          "A dual citizen of Sri Lanka is exempt. Our [dual citizenship article](/blog/sri-lanka-dual-citizenship-new-rules-2026) covers how to apply and what it costs.",
          "A condominium unit is exempt, if the whole price is paid up front through an inward foreign remittance before the deed is signed.",
          "Land you inherit, or receive as a gift, from a close relative who owns it is exempt.",
        ],
        callout: "Not sure which group you are in? Ask an attorney-at-law before you pay a deposit. Our article on [buying land with a foreign passport](/blog/buying-land-in-sri-lanka-with-a-foreign-passport) explains the other routes, and the [golden visa guide](/guides/golden-visa) covers family members who are not Sri Lankan.",
      },
      {
        heading: "What changes on paper when you move back?",
        tone: "sage",
        body: "Buying is only part of it. Three other things change the day you start living in Sri Lanka again: your tax position, your bank accounts and your family's visas.",
        image: { src: "https://media.lankanewhomes.com/projects/bayfonte-marina-villas/gallery/bayfonte-marina-villas_exterior-villa-row.jpg", alt: "The developer's render of a row of two-storey villas with car porches at Bayfonte Marina Villas" },
        bullets: [
          "Tax: under the Inland Revenue Act you count as a tax resident if you live in Sri Lanka, or spend 183 days or more there in a 12-month period. Residents are taxed on worldwide income. The rules on income earned abroad were changed in 2025 and have been amended since, so ask a tax adviser before you move.",
          "Bank accounts: the old NRFC and RFC accounts are now Personal Foreign Currency Accounts. A Sri Lankan who works abroad can hold the non-resident kind while abroad and for 182 days after returning, then the resident kind once living in Sri Lanka. Take your passport, NIC or driving licence, and ask your bank which account you should hold.",
          "Family: a spouse or child with a foreign passport needs a visa to live in Sri Lanka. The Department of Immigration and Emigration has residence visa categories for a foreign spouse of a Sri Lankan citizen and for children of Sri Lankan parents.",
          "Passport and ID: a Sri Lankan abroad can apply for a passport through the nearest Sri Lankan mission. Keep your NIC and birth certificate safe, because the Department asks for both.",
        ],
        callout: "Do these in your first month back, before you commit to a purchase. Your tax position and your visa can decide how much home you can afford.",
      },
      {
        heading: "Should you rent first, or buy straight away?",
        tone: "cream",
        body: "Our advice is to rent for the first few months, if you can. Roads, traffic and the places people choose to live all change in a few years. Living in an area shows you what a brochure does not.",
        image: { src: "https://media.lankanewhomes.com/projects/greendale-retirement-cottages/gallery/greendale-retirement-cottages_cottage-exterior-photo.jpg", alt: "A completed single-storey cottage with a veranda and grey tiled roof at Greendale Retirement Cottages in Athurugiriya" },
        bullets: [
          "Drive the daily trip to school and work at the hours you will travel.",
          "Visit in the rainy season, and ask neighbours whether the road or the land floods.",
          "Check water pressure, power cuts and internet speed in the home you rent.",
        ],
        callout: "Short on time? Buy a finished home you can walk through, not a plan on paper. Ask for the [deed and the approved plan first](/blog/questions-to-ask-before-buying-a-home-in-sri-lanka).",
      },
      {
        heading: "Where in Sri Lanka should you live?",
        tone: "gray",
        body: "Most new homes are around Colombo. Of the 145 projects on LankaNewHomes in December 2026, 99 are in Colombo district, 18 in Gampaha, 5 in Kandy and 4 in Galle. Of the 350 land listings, 135 are in Colombo district, 64 in Gampaha, 39 in Kalutara, 27 in Galle, 26 in Kurunegala and 16 in Kandy.",
        gallery: [
          { src: "https://media.lankanewhomes.com/projects/central-park-boulevard-port-city-colombo/gallery/central-park-boulevard-port-city-colombo_aerial-dusk.jpg", alt: "The developer's render of twin towers beside a canal and park at Central Park Boulevard in Colombo", caption: "Colombo" },
          { src: "https://media.lankanewhomes.com/projects/dynasty-residence-kandy/gallery/dynasty-residence-kandy_aerial-mahaweli-river.jpg", alt: "A white apartment tower beside the Mahaweli river among green hills at Dynasty Residence in Kandy", caption: "Kandy" },
          { src: "https://media.lankanewhomes.com/lands/great-10-galle/gallery/great-10-galle_photo-01.jpg", alt: "A tarred road and cleared plots among palm trees at the Great 10 land project in Galle", caption: "Galle" },
          { src: "https://media.lankanewhomes.com/projects/glenhaven-nuwara-eliya/gallery/glenhaven-nuwara-eliya_building-exterior.jpg", alt: "A white apartment building below misty green hills and a waterfall at Glenhaven in Nuwara Eliya", caption: "Hill country" },
        ],
        galleryCredit: "Photos from our listings: Central Park Boulevard (developer's render), Dynasty Residence, Great 10 and Glenhaven",
        bullets: [
          "Colombo and its suburbs: the widest choice, close to work, schools and hospitals. See [homes in Colombo](/projects/colombo), or the areas of [Malabe](/neighborhoods/malabe), [Kottawa](/neighborhoods/kottawa), [Thalawathugoda](/neighborhoods/thalawathugoda) and [Battaramulla](/neighborhoods/battaramulla).",
          "Gampaha: towns such as [Gampaha](/neighborhoods/gampaha), [Kadawatha](/neighborhoods/kadawatha) and [Wattala](/neighborhoods/wattala), north of Colombo. See the [land in Gampaha district](/land/district/gampaha).",
          "Kandy and the hill country: a cooler climate and a quieter pace, with fewer new homes to choose from. See [houses in Kandy](/projects/houses-for-sale-in-kandy), [Digana](/neighborhoods/digana) and [Nuwara Eliya](/neighborhoods/nuwara-eliya).",
          "Galle and the south coast: a coastal setting, with fewer listings. See [Galle](/neighborhoods/galle), [Ahangama](/neighborhoods/ahangama), the [south coast](/neighborhoods/south-coast) and [land in Galle district](/land/district/galle).",
        ],
        callout: "Compare the areas first in our [area guides](/neighborhoods).",
      },
      {
        heading: "Is a ready home easier than land after years abroad?",
        tone: "sage",
        examples: [
          { name: "Barrington Towers, Dehiwala", href: "/projects/barrington-towers", src: "https://media.lankanewhomes.com/projects/barrington-towers/gallery/barrington-towers_exterior-day.jpg", alt: "Barrington Towers, a completed apartment building in Dehiwala", note: "Completed apartments in Dehiwala, from Rs. 23.1 million" },
          { name: "Canterbury Golf Villas, Piliyandala", href: "/projects/canterbury-golf-villas", src: "https://media.lankanewhomes.com/projects/canterbury-golf-villas/gallery/canterbury-golf-villas_exterior-villa-row.jpg", alt: "A row of completed villas at Canterbury Golf Villas in Piliyandala", note: "Completed villas in Piliyandala, from Rs. 55 million" },
          { name: "The Palace, Gampaha", href: "/projects/the-palace-gampaha", src: "https://media.lankanewhomes.com/projects/the-palace-gampaha/gallery/the-palace-gampaha_apartment-blocks-and-pool.jpg", alt: "Apartment blocks and a swimming pool at The Palace in Gampaha", note: "Completed apartments in Gampaha, from Rs. 25 million" },
        ],
        body: "Often, yes. A finished home lets you inspect the real building and move in without managing a build. 22 of the 145 projects on LankaNewHomes are completed. Here are three, with their starting prices.",
        callout: "See every [new home for sale](/projects), and check the status on each listing. For typical prices, read [apartment prices in Colombo](/guides/apartment-prices-in-colombo) and [house prices in Sri Lanka](/guides/house-prices-in-sri-lanka).",
      },
      {
        heading: "What if you want to build your own home?",
        tone: "cream",
        examples: [
          { name: "Maximus, Malabe", href: "/land/maximus-malabe", src: "https://media.lankanewhomes.com/lands/maximus-malabe/gallery/maximus-malabe_photo-02.jpg", alt: "A tarred road beside the plots at Maximus in Malabe", note: "Plots in Malabe, from Rs. 1.75 million a perch" },
          { name: "Urban Valley, Kottawa", href: "/land/urban-valley-kottawa", src: "https://media.lankanewhomes.com/lands/urban-valley-kottawa/gallery/urban-valley-kottawa_photo-02.jpg", alt: "Coconut palms beside a road at Urban Valley in Kottawa", note: "Plots in Kottawa, from Rs. 1.385 million a perch" },
          { name: "Premier, Kadawatha", href: "/land/premier-kadawatha", src: "https://media.lankanewhomes.com/lands/premier-kadawatha/gallery/premier-kadawatha_photo-01.jpg", alt: "A tree-lined road through the plots at Premier in Kadawatha", note: "Plots in Kadawatha, from Rs. 925,000 a perch" },
        ],
        body: "Land gives you control, and also work: approvals, a builder and many decisions, often from abroad. On LankaNewHomes, 284 of the 350 [land listings](/land) are available. Prices are quoted per perch.",
        image: { src: "https://media.lankanewhomes.com/lands/atigala-floralia/gallery/atigala-floralia_plots-marked-out.webp", alt: "Marked-out plots with boundary posts and a gravel road at the Atigala Floralia land project" },
        bullets: [
          "Ask an attorney-at-law to trace the title before you pay. Read [how to check land before you buy](/blog/before-buying-land-in-sri-lanka).",
          "Ask whether the land is under title registration (the Bim Saviya programme). There, the Registration of Title Act, No. 21 of 1998, gives the owner a state guarantee, and a court can order compensation from the Title Insurance Fund. Claims must reach court within three years. Elsewhere, ownership is traced through the registered deeds.",
          "Start with the [guide to buying land in Sri Lanka](/guides/buy-land-in-sri-lanka), then see the [best land for sale around Colombo](/land/best-land-for-sale-in-colombo).",
          "Choose a builder whose finished homes you can visit.",
          "Compare the cost and the wait with [buying a ready home](/blog/land-apartment-or-house-in-sri-lanka).",
        ],
        callout: "Do not pay a deposit for land you have not seen, or had checked by your own attorney.",
      },
      {
        heading: "How do you bring your things home?",
        tone: "gray",
        body: "Sri Lanka Customs sets a duty-free allowance by how long you were abroad. For more than 365 days it lists US$1,750 for goods bought at the duty-free shop and US$1,000 for unaccompanied baggage.",
        bullets: [
          "Under 90 days abroad: US$187.50 at the duty-free shop and US$125 unaccompanied. Between 90 and 365 days: US$625 and US$500.",
          "Customs adds a further allowance for passengers who have remitted foreign currency to Sri Lanka, from US$600 (US$2,400 to US$4,799 sent) up to US$4,800 (US$24,000 or more).",
          "Motor vehicles, other than motorcycles of 350cc or less, are outside the baggage allowance.",
        ],
        callout: "Allowances change. Check the current rules with Sri Lanka Customs before you ship anything.",
      },
      {
        heading: "How do you pay and handle the paperwork from abroad?",
        tone: "sage",
        body: "Keep every step traceable and in writing. Most of the risk in buying from abroad is in what nobody wrote down.",
        image: { src: "https://media.lankanewhomes.com/projects/green-life-homagama/gallery/green-life-homagama_photo-04.jpg", alt: "Numbered plots with red and white boundary posts and a Green Life sign at the Green Life project in Homagama" },
        bullets: [
          "Pay by bank transfer to the account named in the agreement, never in cash, and keep every transfer record.",
          "If you buy an apartment on a foreign passport, the whole price must come as an inward foreign remittance before the deed is signed.",
          "Ask your attorney whether you need a power of attorney, and where it must be signed and attested.",
          "Ask for a written list of every cost: stamp duty, legal fees and registration. Stamp duty on property transfers goes to the provincial councils, so the amount depends on the transfer, and your attorney should give you the figure in writing.",
        ],
        callout: "Choose your own attorney-at-law. Do not use one chosen by the seller.",
      },
      {
        heading: "What should you do next?",
        tone: "cream",
        body: "Work in this order, and give each step the time it needs.",
        bullets: [
          "Before you fly: confirm your citizenship status, and apply for [dual citizenship](/blog/sri-lanka-dual-citizenship-new-rules-2026) if you need it. Talk to a tax adviser, and check what Customs lets you bring.",
          "In the first month: open the right bank accounts, sort out your family's visas and rent a home.",
          "In the first three months: learn two or three areas, using our [area guides](/neighborhoods), then shortlist homes or plots from our [new homes](/projects) and [land](/land).",
          "Before you pay: have your own attorney check the documents, trace the title and list every cost.",
          "Plan to rent the home out while you are still abroad? Read our [investment property guide](/guides/investment-property).",
          "Coming back to retire? Read our [retirement guide](/blog/retiring-in-sri-lanka-guide-for-sri-lankans-abroad) for healthcare, money and what to check in a home, and the [retirement home checklist](/blog/what-to-look-for-in-a-retirement-home-in-sri-lanka).",
          "Not ready to move yet? Read [where to buy a holiday home](/blog/best-places-to-buy-a-holiday-home-in-sri-lanka).",
          "Buying before you move? Read [how to buy property in Sri Lanka from overseas](/blog/buy-property-in-sri-lanka-from-overseas) and the [10 mistakes Sri Lankans abroad make](/blog/mistakes-sri-lankans-abroad-make-buying-property-in-sri-lanka).",
        ],
      },
    ],
    sources: [
      { label: "Sri Lanka Customs: travellers and baggage allowances", href: "https://customs.gov.lk/personal/travellers" },
      { label: "Registrar General's Department: title registration (Bim Saviya) and the Title Insurance Fund", href: "https://rgd.gov.lk/web/index.php/en/services/document-land-registration/title/title-registration" },
      { label: "National Savings Bank: Personal Foreign Currency Accounts", href: "https://www.nsb.lk/?p=1306" },
      { label: "Inland Revenue Act, No. 24 of 2017", href: "https://www.documents.gov.lk/view/acts/2017/10/24-2017_E.pdf" },
      { label: "Land (Restrictions on Alienation) Act, No. 38 of 2014, as amended (consolidated copy)", href: "https://lankalaw.net/wp-content/uploads/2025/03/Land-Restrictions-on-Alienation-Consolidated-2024.pdf" },
    ],
    cta: {
      heading: "Find your home in Sri Lanka.",
      body: "Browse new homes and land, and message us from wherever you are.",
      links: [
        { label: "Browse new homes", href: "/projects" },
        { label: "Browse land", href: "/land" },
      ],
      steps: ["Check your citizenship status", "Rent first, then shortlist", "Have your attorney check before you pay"],
    },
  },
  // DRAFT 2026-12-04 (owner: "create me an article, you choose from the list"). Article 7 of the "Sri Lankans abroad" list, chosen because it pairs with the
  // Greendale retirement reels made the same day and has real search demand (Ubersuggest: "retire in sri lanka" 320 a month globally, Feb and Sep peaks of 590).
  // Research: UNFPA Sri Lanka issue brief 2024 (one in four over 60 by 2041, from 12.4% in 2012); Protection of the Rights of Elders Act, No. 9 of 2000 (section 44:
  // "elder" means over sixty; National Council for Elders, sections 2 and 12); National Council for Elders annual report 2021 (elders' identity cards); Department of
  // Immigration and Emigration pages (My Dream Home and Resident Guest Scheme are now extensions only for existing holders; a "relation of a Sri Lankan citizen"
  // category exists); WHO health system review (free medicines and investigations, government the main inpatient provider); UK Home Office country note 2024
  // (public system free for citizens, life expectancy). Listing facts from our two retirement listings (llms markdown, 2026-12-04). Retirement-visa fees, pension
  // remittance rules and deposit rates are NOT stated: CBSL pages return 403 to fetchers and the visa figures on third-party sites conflict.
  "retiring-in-sri-lanka-guide-for-sri-lankans-abroad": {
    slug: "retiring-in-sri-lanka-guide-for-sri-lankans-abroad",
    path: "/blog/retiring-in-sri-lanka-guide-for-sri-lankans-abroad",
    metaTitle: "Retiring in Sri Lanka: A Guide for Sri Lankans",
    metaDescription:
      "Retiring in Sri Lanka after living abroad? Citizenship, visas for family, healthcare, money, where to live and what to check in a retirement home.",
    title: "Retiring in Sri Lanka: A Complete Guide for Sri Lankans Living Abroad",
    excerpt:
      "Your passport decides how you can buy, and your health decides where you should. Here is what to settle, in order, before you retire in Sri Lanka.",
    category: "Buying guide",
    author: "LankaNewHomes",
    publishDate: "2026-12-04",
    readMinutes: 8,
    heroImage: "https://media.lankanewhomes.com/blog/moving-back-to-sri-lanka-after-years-abroad/coast.jpg",
    previewImage: "https://media.lankanewhomes.com/blog/retiring-in-sri-lanka-guide-for-sri-lankans-abroad/preview.png",
    heroImageAlt: "A quiet palm-lined beach on Sri Lanka's south coast near Tangalle, seen from above",
    intro:
      "Before you retire in Sri Lanka, settle four things: your citizenship status, your healthcare, how your income will reach you, and a home that suits you at 70 as well as at 60. Status comes first, because Sri Lankan law bars land transfers to foreigners but exempts dual citizens. This guide takes the four in order, then looks at where to live and what to check in a retirement home. Figures come from Sri Lankan government pages, UNFPA and the WHO, and listing details from LankaNewHomes in December 2026. It is general information, not legal advice.",
    sections: [
      {
        heading: "Quick answer",
        tone: "cream",
        body: "Fix your status, pick a home close to good care, and check the paperwork before you pay.",
        bullets: [
          "If you still hold Sri Lankan citizenship, or hold dual citizenship, you buy like any citizen. If you gave up your citizenship, the law treats you as a foreigner for land.",
          "Sri Lanka's state hospitals are free at the point of use, but private care is paid for and specialist waits can be long. Live within reach of a hospital.",
          "Ask your pension provider and a tax adviser how your income will reach Sri Lanka before you move.",
          "A ready home on one level, or with a working lift, is easier at 70 than a plan on paper.",
          "Have your own attorney-at-law check the documents, and pay by bank transfer.",
        ],
      },
      {
        heading: "Is Sri Lanka ready for older residents?",
        tone: "gray",
        body: "More of the country is growing old. UNFPA says one in four Sri Lankans will be over 60 by 2041, up from 12.4% at the 2012 census. The law has a place for older people: the Protection of the Rights of Elders Act, No. 9 of 2000, defines an elder as anyone over sixty and set up a National Council for Elders to protect their welfare and rights.",
        image: { src: "https://media.lankanewhomes.com/projects/greendale-retirement-cottages/gallery/greendale-retirement-cottages_cottage-exterior-photo.jpg", alt: "A completed blue single-storey retirement cottage with a porch and flowering trees in Athurugiriya" },
        bullets: [
          "The National Council for Elders issues identity cards for senior citizens. It issued 43,364 new cards in 2021.",
          "Banks treat people aged 60 and over as senior citizens under a Central Bank directive, and offer special deposit rates. Ask each bank for its current rate.",
        ],
        callout: "Ask the National Secretariat for Elders which benefits you can claim, and keep your Sri Lankan National Identity Card safe, because the state offices ask for it.",
      },
      {
        heading: "What does your passport decide?",
        tone: "sage",
        body: "Citizenship decides how you can buy a home and how long you can stay. Sri Lankan citizens, including dual citizens, can buy land. If your Sri Lankan citizenship ended when you took another passport, the Land (Restrictions on Alienation) Act bars you from receiving land, with a few exceptions.",
        bullets: [
          "Dual citizenship: a dual citizen can buy land and live in Sri Lanka without a visa. Our [dual citizenship article](/blog/sri-lanka-dual-citizenship-new-rules-2026) covers the process and the fees.",
          "Condominium unit: exempt if the whole price comes in as an inward foreign remittance before the deed is signed. Our [guide for foreign buyers](/guides/foreigners-buying-property) explains this route.",
          "Foreign spouse or children: they need a residence visa. The Department of Immigration and Emigration lists a category for relations of a Sri Lankan citizen.",
          "Foreign retirees: the My Dream Home and Resident Guest Scheme visas are, on the Department's pages, now extensions for existing holders only. Read our [golden visa guide](/guides/golden-visa) for the investment route, and confirm with the Department before you plan around any visa.",
        ],
        callout: "Gave up your Sri Lankan citizenship? Read [buying land with a foreign passport](/blog/buying-land-in-sri-lanka-with-a-foreign-passport) for the four routes still open. Moving back for good? Read [moving back to Sri Lanka after years abroad](/blog/moving-back-to-sri-lanka-after-years-abroad) for tax residency, bank accounts and Customs allowances.",
      },
      {
        heading: "How good is healthcare for a retiree?",
        tone: "cream",
        body: "Better than many expect, with limits. The WHO notes that Sri Lanka's government hospitals provide medicines and investigations free of charge and remain the main provider of inpatient care. The UK Home Office puts life expectancy at 77.2 years (2021). Alongside the state system there is a private, fee-for-service sector, and the state hospitals can have long waits for specialist care and advanced procedures.",
        image: { src: "https://media.lankanewhomes.com/blog/moving-back-to-sri-lanka-after-years-abroad/home.jpg", alt: "A white tropical house with a veranda and garden in Sri Lanka", credit: "Photo: Pexels" },
        bullets: [
          "Free state care is for Sri Lankan citizens. A foreign passport holder should expect to pay, so check what your health insurance covers in Sri Lanka.",
          "Our rule of thumb: pick a home within about 30 minutes of a hospital. A beautiful house two hours from a specialist is hard to live in at 75.",
          "Specialist and private care tends to be concentrated in Colombo and the other big cities. Smaller towns have clinics, but fewer specialists.",
          "Bring your records and a list of your medicines in English, and ask your doctor abroad what you will need to continue.",
        ],
        callout: "Visit the hospital you would use before you buy, and ask how long it takes by road at rush hour.",
      },
      {
        heading: "How will your income reach you?",
        tone: "gray",
        body: "Plan this before you move. Rules on remitting a foreign pension into Sri Lanka, on foreign currency accounts and on tax change, and some of the official pages are hard to reach from abroad, so we do not quote figures here.",
        bullets: [
          "Ask your pension provider whether it pays into a foreign currency account in Sri Lanka, and whether it needs proof that you are alive each year.",
          "Ask a tax adviser how your pension and savings are taxed once you live in Sri Lanka for 183 days or more in a year. We explain the residency test in our [moving back guide](/blog/moving-back-to-sri-lanka-after-years-abroad).",
          "Keep part of your savings in your old country if you will travel back for treatment or family.",
          "Plan to rent the home out while you are away? Read our [investment property guide](/guides/investment-property).",
        ],
      },
      {
        heading: "Where should you retire in Sri Lanka?",
        tone: "sage",
        gallery: [
          { src: "https://media.lankanewhomes.com/blog/moving-back-to-sri-lanka-after-years-abroad/gal-colombo.jpg", alt: "The Colombo skyline at dusk, reflected in Beira Lake", caption: "Colombo" },
          { src: "https://media.lankanewhomes.com/blog/moving-back-to-sri-lanka-after-years-abroad/gal-kandy.jpg", alt: "Kandy town around its lake, seen from the hills", caption: "Kandy" },
          { src: "https://media.lankanewhomes.com/blog/moving-back-to-sri-lanka-after-years-abroad/gal-galle.jpg", alt: "Galle Fort and its lighthouse beside the sea", caption: "Galle" },
          { src: "https://media.lankanewhomes.com/blog/moving-back-to-sri-lanka-after-years-abroad/gal-hills.jpg", alt: "Green tea country in Sri Lanka's hill country", caption: "Hill country" },
        ],
        galleryCredit: "Photos: Pexels (Colombo, Kandy, hill country) and Unsplash (Galle)",
        body: "Retirees tend to trade a busy address for a calmer one, but not for a remote one. Weigh the pace of the place against the distance to care, shops and family.",
        bullets: [
          "Colombo's suburbs: the best access to hospitals, shops and flights, with a quiet side street often a few minutes from the main road. See [Athurugiriya](/neighborhoods/athurugiriya), [Nugegoda](/neighborhoods/nugegoda), [Mount Lavinia](/neighborhoods/mount-lavinia) and [Battaramulla](/neighborhoods/battaramulla).",
          "Kandy and the hill country: a cooler climate and a slower pace, with Kandy's hospitals close. See [Kandy](/neighborhoods/kandy), [Peradeniya](/neighborhoods/peradeniya) and [Nuwara Eliya](/neighborhoods/nuwara-eliya). Cool, hilly roads can be hard on knees, so test the slopes.",
          "Galle and the south coast: a coastal setting and a slower pace. See [Galle](/neighborhoods/galle), [Ahangama](/neighborhoods/ahangama) and [Hikkaduwa](/neighborhoods/hikkaduwa). Specialist care is mostly in Colombo, a drive away.",
          "Negombo, Gampaha and Kalutara: close to Colombo and the airport. See [Negombo](/neighborhoods/negombo), [Gampaha](/neighborhoods/gampaha) and [Kalutara](/neighborhoods/kalutara).",
        ],
        callout: "Compare the areas in our [area guides](/neighborhoods). Want a coast or hill-country home to visit first? See [where to buy a holiday home](/blog/best-places-to-buy-a-holiday-home-in-sri-lanka).",
      },
      {
        heading: "Is a retirement community worth considering?",
        tone: "cream",
        examples: [
          { name: "Greendale Retirement Cottages, Athurugiriya", href: "/projects/greendale-retirement-cottages", src: "https://media.lankanewhomes.com/projects/greendale-retirement-cottages/gallery/greendale-retirement-cottages_cottage-exterior-photo.jpg", alt: "A completed blue single-storey retirement cottage with a porch at Greendale in Athurugiriya", note: "Completed cottages for ages 55 and over, from Rs. 46 million" },
          { name: "Greendale Retirement Apartments, Athurugiriya", href: "/projects/greendale-retirement-apartments", src: "https://media.lankanewhomes.com/projects/greendale-retirement-apartments/gallery/greendale-retirement-apartments_exterior-front-elevation.jpg", alt: "The front of the retirement apartment block at Greendale in Athurugiriya", note: "96 apartments at the finishing stage, from Rs. 36.1 million" },
        ],
        body: "For some people, yes. A retirement community puts care, company and security on site. On LankaNewHomes, the two Greendale listings in Athurugiriya are built for older residents. The developer lists age-friendly design (SOS buttons, grab bars, wheelchair access), a medical centre with a doctor on call, and facilities such as a pool, library and jogging track.",
        callout: "Check what you pay each month and what the fee covers, and ask who can buy the home when you sell. Get both in writing. Use our [retirement home checklist](/blog/what-to-look-for-in-a-retirement-home-in-sri-lanka) when you visit.",
      },
      {
        heading: "What should you check in a home before you retire?",
        tone: "gray",
        image: { src: "https://media.lankanewhomes.com/projects/greendale-retirement-cottages/gallery/greendale-retirement-cottages_interior-bathroom.jpg", alt: "A step-free bathroom with a grab rail and a fold-down shower seat in a Greendale retirement cottage" },
        body: "Choose for the person you will be at 80. A checklist saves expensive mistakes.",
        bullets: [
          "Access: a home on one level, or a block with a working lift and a backup generator, and no steps at the door.",
          "Bathrooms: space for a walk-in shower and grab bars, and non-slip floors.",
          "Distance: how far to a hospital, a pharmacy, shops and a bus or taxi stand.",
          "Quiet and safety: 24-hour security, street lighting and a neighbourhood you have walked at night.",
          "Costs: ask for the monthly service charge, repairs and power backup in writing.",
          "Title: have your own attorney-at-law trace it. Read [how to check a home before you buy](/blog/questions-to-ask-before-buying-a-home-in-sri-lanka) and, for land, [before buying land](/blog/before-buying-land-in-sri-lanka).",
        ],
        callout: "See every [new home for sale](/projects), and compare [land, an apartment and a house](/blog/land-apartment-or-house-in-sri-lanka).",
      },
      {
        heading: "What should you do next?",
        tone: "sage",
        body: "Work in this order, and give each step the time it needs.",
        bullets: [
          "A year before: confirm your citizenship status and, if you need it, apply for [dual citizenship](/blog/sri-lanka-dual-citizenship-new-rules-2026). Ask your pension provider and a tax adviser how your income will arrive.",
          "Six months before: visit for a few weeks. Stay in two or three areas, see the hospital you would use and look at ready homes in our [new homes](/projects).",
          "Before you pay: have your own attorney-at-law check the documents and list every cost, and pay by bank transfer to the account in the agreement.",
          "After you move: rent a home first if you are unsure, and keep a caretaker's number for your old home. Keeping a home in Sri Lanka while you still live abroad? Read [managing your home from abroad](/blog/managing-your-sri-lanka-home-from-abroad).",
        ],
      },
    ],
    sources: [
      { label: "UNFPA Sri Lanka: Population dynamics issue brief, 2024", href: "https://srilanka.unfpa.org/sites/default/files/pub-pdf/2024-08/UNFPA%20Issue%20Brief%20Population%20Dynamics%202024.pdf" },
      { label: "Protection of the Rights of Elders Act, No. 9 of 2000 (section 44, interpretation)", href: "https://lankalaw.net/wp-content/uploads/2025/02/2000Y0V0C9A.html" },
      { label: "National Council for Elders: annual report 2021 (elders' identity cards)", href: "https://www.parliament.lk/uploads/documents/paperspresented/1706003044055589.pdf" },
      { label: "Sunday Times, 19 May 2019: 60 and over designated as senior citizens for banking", href: "https://www.pressreader.com/sri-lanka/sunday-times-sri-lanka/20190519/282488595187688" },
      { label: "WHO: Sri Lanka health system review", href: "https://apo.who.int/publications/sri-lanka-health-system-review" },
      { label: "UK Home Office: country information note on healthcare in Sri Lanka, December 2024", href: "https://www.gov.uk/government/publications/sri-lanka-country-policy-and-information-notes/country-information-note-healthcare-and-medical-treatment-sri-lanka-december-2024-accessible" },
      { label: "Department of Immigration and Emigration: My Dream Home visa programme", href: "https://immigration.gov.lk/pages_e.php?id=19" },
      { label: "Department of Immigration and Emigration: residence visas", href: "https://immigration.gov.lk/pages_e.php?id=18" },
      { label: "Land (Restrictions on Alienation) Act, No. 38 of 2014, as amended (consolidated copy)", href: "https://lankalaw.net/wp-content/uploads/2025/03/Land-Restrictions-on-Alienation-Consolidated-2024.pdf" },
    ],
    cta: {
      heading: "Find a home for your next chapter.",
      body: "Browse new homes and land, and message us from wherever you are.",
      links: [
        { label: "Browse new homes", href: "/projects" },
        { label: "Browse land", href: "/land" },
      ],
      steps: ["Check your citizenship status", "Choose a home near good care", "Have your attorney check before you pay"],
    },
  },
  "best-places-to-buy-a-holiday-home-in-sri-lanka": {
    slug: "best-places-to-buy-a-holiday-home-in-sri-lanka",
    path: "/blog/best-places-to-buy-a-holiday-home-in-sri-lanka",
    metaTitle: "Holiday Home in Sri Lanka: Beach, Hills or Town?",
    metaDescription:
      "Buying a holiday home in Sri Lanka? Compare beach, hill country and hometown: travel time, rain, building rules, renting it out and what to check before you pay.",
    title: "Beach, Hills or Hometown? Best Places in Sri Lanka to Buy a Holiday Home",
    excerpt:
      "A holiday home only works if you actually go. Here is how the beach, the hill country and your hometown compare, and what to check before you buy.",
    category: "Buying guide",
    author: "LankaNewHomes",
    publishDate: "2026-12-05",
    readMinutes: 8,
    heroImage: "https://media.lankanewhomes.com/projects/mira-weligama/gallery/mira-weligama_exterior-aerial-lagoon.jpg",
    previewImage: "https://media.lankanewhomes.com/blog/best-places-to-buy-a-holiday-home-in-sri-lanka/preview.png",
    heroImageAlt: "The developer's image of a beachfront apartment building between a lagoon and the beach on Weligama Bay",
    intro:
      "The best place for a holiday home in Sri Lanka is the one you will reach often, with the people you travel with. For most families abroad that means choosing between three kinds of place: the beach, the hill country or the town your family comes from. Each has its own travel time, weather, building rules and running costs. This guide compares them, then covers renting the home out and the checks to make before you pay. Facts come from Sri Lankan law and official pages, listed under Sources. Listings are as shown on LankaNewHomes on 5 December 2026.",
    sections: [
      {
        heading: "Quick answer",
        tone: "cream",
        body: "Pick the place you will go to most often, then check the paperwork that goes with that kind of place.",
        bullets: [
          "Beach: the quickest from Colombo and the easiest to rent out, but building near the sea needs a permit, and salt air and monsoon rain are hard on an empty home.",
          "Hills: cooler, greener and quieter, but a long way from the airport, and steep land needs a landslide check.",
          "Hometown: the easiest to look after, because family are close by and can keep an eye on it.",
          "Your passport decides what you can buy. Citizens, including dual citizens, can buy land. A foreign passport holder mostly buys a condominium unit paid for from abroad.",
          "If you want to rent it to tourists, find out first whether it must be registered with Sri Lanka Tourism.",
        ],
      },
      {
        heading: "How will you use it?",
        tone: "gray",
        body: "Before you look at places, be honest about how you will use the home. A home you visit for two weeks at Christmas is a different purchase from one you use every month, or one you hope will earn rent while you are away.",
        bullets: [
          "How long is the trip? Short visits suit a place close to the airport, because a long road at each end eats into the holiday.",
          "Who comes with you? Parents and young children do better with a hospital, a pharmacy and a shop close by.",
          "Who looks after it? An empty home needs a caretaker you trust, in the same town.",
          "Will you rent it out? That changes where you buy, what you buy and which rules apply.",
        ],
        callout: "Not sure you want a second home at all? Compare [land, an apartment and a house](/blog/land-apartment-or-house-in-sri-lanka) first. Planning to live here for good? Read [moving back to Sri Lanka](/blog/moving-back-to-sri-lanka-after-years-abroad) or the [retirement guide](/blog/retiring-in-sri-lanka-guide-for-sri-lankans-abroad).",
      },
      {
        heading: "Is the beach the right choice?",
        tone: "sage",
        image: { src: "https://media.lankanewhomes.com/blog/moving-back-to-sri-lanka-after-years-abroad/coast.jpg", alt: "A quiet palm-lined beach on Sri Lanka's south coast near Tangalle, seen from above", credit: "Photo: Unsplash" },
        body: "The beach is the classic choice, and the easiest to reach from Colombo. The Asian Development Bank reports that the Southern Expressway trims the Colombo to Galle journey to about an hour, from about three. That makes the south coast practical for a short visit.",
        bullets: [
          "South coast: Galle, Hikkaduwa, Ahangama, Weligama and Tangalle are well-known holiday coasts. See [Galle](/neighborhoods/galle), [Hikkaduwa](/neighborhoods/hikkaduwa), [Ahangama](/neighborhoods/ahangama), [Weligama](/neighborhoods/weligama) and [Tangalle](/neighborhoods/tangalle).",
          "West coast: Wadduwa, Panadura and Negombo are the beaches closest to Colombo. See [Wadduwa](/neighborhoods/wadduwa), [Panadura](/neighborhoods/panadura) and [Negombo](/neighborhoods/negombo).",
          "Rain: the southwest monsoon, which starts around May, brings heavy rain to the southwest of the island and to the mountain slopes. The northeast monsoon, from about December, mainly affects the north and east. Visit in the wet season before you buy, not only in the sunny one.",
          "The coastal zone: under the Coast Conservation and Coastal Resource Management Act, the coastal zone reaches 300 metres inland from the mean high water line, and building there needs a permit issued under section 14 of the Act. Ask the seller for the permit.",
        ],
        examples: [
          { name: "ICON V, Talpe", href: "/projects/luxury-apartments-icon-v-talpe", src: "https://media.lankanewhomes.com/projects/luxury-apartments-icon-v-talpe/gallery/luxury-apartments-icon-v-talpe_beachfront-exterior.jpg", alt: "The developer's image of the ICON V twin towers behind the beach and rock pools at Talpe", note: "A 17-storey twin-tower building opposite the Talpe rock pools, from Rs. 27 million" },
          { name: "Crystal Sands Sky Villas, Hikkaduwa", href: "/projects/crystal-sands-sky-villas", src: "https://media.lankanewhomes.com/projects/crystal-sands-sky-villas/gallery/crystal-sands-sky-villas_building-exterior.jpg", alt: "The developer's image of the Crystal Sands Sky Villas building among palm trees on the beach at Hikkaduwa", note: "26 sky villas, each with a plunge pool, from Rs. 66.1 million" },
          { name: "Oceanista Residencies, Panadura", href: "/projects/oceanista-panadura", src: "https://media.lankanewhomes.com/projects/oceanista-panadura/gallery/oceanista-panadura_beachfront-exterior.jpg", alt: "The developer's image of the nine-storey Oceanista building on the beach at Panadura", note: "A nine-storey beachfront building near Wadduwa, from Rs. 36 million" },
        ],
        callout: "See more in [beachfront homes](/projects/beachfront), [houses for sale in Galle](/projects/houses-for-sale-in-galle) and [land for sale in Ahangama](/land/land-for-sale-in-ahangama).",
      },
      {
        heading: "Is the hill country the right choice?",
        tone: "cream",
        image: { src: "https://media.lankanewhomes.com/blog/moving-back-to-sri-lanka-after-years-abroad/gal-hills.jpg", alt: "Green tea country in Sri Lanka's hill country", credit: "Photo: Pexels" },
        body: "The hills trade the sea for cool air. Wikipedia describes Nuwara Eliya as the coolest area in Sri Lanka, with a mean annual temperature of 16 degrees Celsius, a real change from the coast. The cost is distance: the hill towns are a long drive from the airport on winding roads.",
        bullets: [
          "Kandy and Digana: a city with hospitals and a cooler climate than the coast. See [Kandy](/neighborhoods/kandy) and [Digana](/neighborhoods/digana).",
          "Nuwara Eliya, Ella and Bandarawela: cool, green and quiet, with fewer shops and clinics close by. See [Nuwara Eliya](/neighborhoods/nuwara-eliya), [Ella](/neighborhoods/ella) and [Bandarawela](/neighborhoods/bandarawela).",
          "Landslides: the National Building Research Organisation (NBRO) offers a landslide hazard map of your area and a landslide risk assessment report for construction. It has also been working on landslide risk and resettlement in districts such as Badulla since Cyclone Ditwah. For a steep plot, check the map and ask for the report.",
          "Roads: drive the last stretch in the rain. A road that is easy in February can be hard in the monsoon.",
        ],
        examples: [
          { name: "Vyan Villas Ella", href: "/projects/vyan-villas-ella", src: "https://media.lankanewhomes.com/projects/vyan-villas-ella/gallery/vyan-villas-ella_aerial-villas-forest.jpg", alt: "The developer's aerial image of villas among the trees on forest land in Ella", note: "Freehold villas on five acres of forest land in Ella, beside a natural stream" },
          { name: "Glenhaven, Nuwara Eliya", href: "/projects/glenhaven-nuwara-eliya", src: "https://media.lankanewhomes.com/projects/glenhaven-nuwara-eliya/gallery/glenhaven-nuwara-eliya_building-exterior.jpg", alt: "The developer's image of the Glenhaven apartment building below misty hills with a waterfall in Nuwara Eliya", note: "Apartments on Glenfall Road, price on request" },
          { name: "Scottish Island, Digana", href: "/projects/scottish-island-digana", src: "https://media.lankanewhomes.com/projects/scottish-island-digana/gallery/scottish-island-digana_photo-3.jpg", alt: "The developer's image of a pool terrace with a lake view at Scottish Island in Digana, near Kandy", note: "Houses near Kandy, from Rs. 80 million" },
        ],
        callout: "See more in [houses for sale in Nuwara Eliya](/projects/houses-for-sale-in-nuwara-eliya) and [houses for sale in Kandy](/projects/houses-for-sale-in-kandy).",
      },
      {
        heading: "Is your hometown the right choice?",
        tone: "sage",
        body: "For many Sri Lankans abroad, the best holiday home is in the town they grew up in. You know the area, family live nearby, and someone can look after the home when you are away. A visit also becomes easier to plan when the home is a few minutes from your parents.",
        bullets: [
          "Jaffna: a northern city with new apartment buildings near its historic sites. See [Jaffna](/neighborhoods/jaffna) and [houses for sale in Jaffna](/projects/houses-for-sale-in-jaffna).",
          "Inland towns: read our area guides for [Kurunegala](/neighborhoods/kurunegala), [Matale](/neighborhoods/matale) and [Dambulla](/neighborhoods/dambulla). If your town has no listing yet, message us.",
          "Let family look, not sign: a relative can visit a site for you, but should not sign or pay on your behalf. Pay by bank transfer to the account named in the agreement.",
          "Family land needs the same checks as any land. Read [before buying land in Sri Lanka](/blog/before-buying-land-in-sri-lanka) before you pay for a plot you know the story of.",
        ],
        examples: [
          { name: "Yarl Royal Palace, Jaffna", href: "/projects/yarl-royal-palace-jaffna", src: "https://media.lankanewhomes.com/projects/yarl-royal-palace-jaffna/gallery/yarl-royal-palace-jaffna_aerial-day.jpg", alt: "The developer's aerial image of the Yarl Royal Palace tower on Kandy Road in Jaffna", note: "A residential tower on Kandy Road facing the Old Park, price on request" },
          { name: "Nallur Signature, Jaffna", href: "/projects/nallur-signature-jaffna", src: "https://media.lankanewhomes.com/projects/nallur-signature-jaffna/gallery/nallur-signature-jaffna_building-exterior.jpg", alt: "The developer's image of the Nallur Signature apartment building and gate on Nallur Cross Road in Jaffna", note: "Apartments on Nallur Cross Road, price on request" },
        ],
        callout: "No listing in your town yet? Browse all [new homes](/projects) and [land](/land).",
      },
      {
        heading: "What does your passport decide?",
        tone: "gray",
        body: "Citizenship decides what you can buy, whatever place you choose. Sri Lankan citizens, including dual citizens, can buy land. If you hold only a foreign passport, the Land (Restrictions on Alienation) Act bars you from receiving land, with a few exceptions.",
        bullets: [
          "Condominium unit: exempt if the whole price comes in as an inward foreign remittance before the deed is signed. Our [guide for foreign buyers](/guides/foreigners-buying-property) explains this route.",
          "Dual citizenship: a dual citizen can buy land like any citizen. Our [dual citizenship article](/blog/sri-lanka-dual-citizenship-new-rules-2026) covers the process and the fees.",
          "Inheritance or gift: the Act has an exemption for a foreign next of kin. Ask your attorney-at-law how it applies to you.",
        ],
        callout: "Settle your status with your own attorney-at-law before you pick a place, because it decides whether a plot or only a unit is open to you. Our article on [buying land with a foreign passport](/blog/buying-land-in-sri-lanka-with-a-foreign-passport) explains every route.",
      },
      {
        heading: "Can you rent it out?",
        tone: "cream",
        body: "Many buyers hope a holiday home will pay for itself while they are away. Treat rent as a bonus until you have seen a full year of bookings. If you will rent to tourists, check the rules first.",
        bullets: [
          "Registration: Sri Lanka Tourism says on its home stay page that every owner of a home stay unit, bungalow or rented house or apartment under its scheme shall get registered with Sri Lanka Tourism.",
          "Size: its pages describe a home stay unit as at most 4 bedrooms in your own residence, and say boutique villas must have a minimum of 5 rooms. Ask Sri Lanka Tourism which category a villa you do not live in belongs to.",
          "Apartments and serviced blocks: ask whether the building runs a rental pool and what it keeps from each booking.",
          "Caretaker: someone to hand over keys, clean and call a plumber. Agree the fee in writing.",
          "Return: read our [investment property guide](/guides/investment-property) before you count on rent.",
        ],
        callout: "Ask for real booking figures, not a promised return. If a seller quotes a guaranteed return, ask for it in the contract. For caretakers, tenants and repairs while you are away, read [managing your home from abroad](/blog/managing-your-sri-lanka-home-from-abroad).",
      },
      {
        heading: "What should you check before you pay?",
        tone: "gray",
        body: "The checks differ a little by place, but the list is short.",
        bullets: [
          "Title: have your own attorney-at-law trace it. Read [how to check a home before you buy](/blog/questions-to-ask-before-buying-a-home-in-sri-lanka).",
          "Permits: on the coast, the coastal zone permit; in the hills, the NBRO landslide map; anywhere, the building approval.",
          "Access: a road you can drive all year, water, power and a mobile signal.",
          "Running costs: service charge, caretaker, insurance and repairs, in writing.",
          "Season: see the place in the wet season as well as the dry one.",
          "Payment: by bank transfer to the account named in the agreement, never in cash.",
        ],
        callout: "See every [new home for sale](/projects) and all [land for sale](/land).",
      },
      {
        heading: "What should you do next?",
        tone: "sage",
        body: "Work in this order, and give each step the time it needs.",
        bullets: [
          "Decide how you will use the home: how long, with whom, and whether it will be rented.",
          "Check your status: citizen, dual citizen or foreign passport. If you are eligible and want it, read about [dual citizenship](/blog/sri-lanka-dual-citizenship-new-rules-2026).",
          "Visit two or three places, once in the wet season, and look at the road, the nearest hospital and the neighbours.",
          "Before you pay: have your own attorney-at-law check the title and the permits, and list every cost.",
        ],
      },
    ],
    sources: [
      { label: "Asian Development Bank: expressway between Colombo and Galle improves trade", href: "https://www.adb.org/results/sri-lanka-transport-expressway-between-colombo-and-galle-improves-trade" },
      { label: "Coast Conservation and Coastal Resource Management Act (consolidated 2024): section 14 and the definition of the Coastal Zone", href: "https://lankalaw.net/wp-content/uploads/2025/03/Coast-Conservation-Consolidated-2024.pdf" },
      { label: "Wikipedia: Geography of Sri Lanka (climate and monsoons)", href: "https://en.wikipedia.org/wiki/Geography_of_Sri_Lanka" },
      { label: "Wikipedia: Nuwara Eliya (climate)", href: "https://en.wikipedia.org/wiki/Nuwara_Eliya" },
      { label: "National Building Research Organisation: landslide hazard maps and risk assessment for development", href: "https://nbri.gov.lk/" },
      { label: "Sri Lanka Tourism: home stay units, bungalows, rented houses and rented apartments", href: "https://sltda.gov.lk/home-stay" },
      { label: "Sri Lanka Tourism: register with us (home stay and boutique villa categories)", href: "https://www.sltda.gov.lk/register-with-us" },
      { label: "Land (Restrictions on Alienation) Act, No. 38 of 2014, as amended (consolidated copy)", href: "https://lankalaw.net/wp-content/uploads/2025/03/Land-Restrictions-on-Alienation-Consolidated-2024.pdf" },
    ],
    cta: {
      heading: "Find a holiday home you will actually use.",
      body: "Browse beach, hill and hometown listings, and message us from wherever you are.",
      links: [
        { label: "Browse new homes", href: "/projects" },
        { label: "Browse land", href: "/land" },
      ],
      steps: ["Decide how you will use it", "Check the permits for that place", "Have your attorney check before you pay"],
    },
  },
  "buying-land-in-sri-lanka-with-a-foreign-passport": {
    slug: "buying-land-in-sri-lanka-with-a-foreign-passport",
    path: "/blog/buying-land-in-sri-lanka-with-a-foreign-passport",
    metaTitle: "Buying Land in Sri Lanka With a Foreign Passport",
    metaDescription:
      "Can you buy land in Sri Lanka on a foreign passport? What the Act bars, the four exemptions, the 99-year lease and when dual citizenship is the answer.",
    title: "Buying Land in Sri Lanka with a Foreign Passport: Do You Need Dual Citizenship?",
    excerpt:
      "A foreign passport alone does not let you buy land in Sri Lanka. Four lawful routes do: dual citizenship, a condominium unit, a long lease or a gift from family.",
    category: "Buying guide",
    author: "LankaNewHomes",
    publishDate: "2026-12-05",
    readMinutes: 8,
    heroImage: "https://media.lankanewhomes.com/lands/prime-azure-ahangama/gallery/prime-azure-ahangama_photo-01.jpg",
    previewImage: "https://media.lankanewhomes.com/blog/buying-land-in-sri-lanka-with-a-foreign-passport/preview.png",
    heroImageAlt: "A numbered plot marker among rubber trees on a residential land project near Ahangama",
    intro:
      "You cannot buy land in Sri Lanka on a foreign passport alone. The Land (Restrictions on Alienation) Act, No. 38 of 2014 bars the transfer of land to a foreigner, and a transfer that breaks the Act is void. The Act also lists exemptions, and four of them matter to a buyer with a foreign passport: becoming a dual citizen, buying a condominium unit paid for from abroad, taking a lease of up to 99 years, and receiving land from a relative by gift or inheritance. This guide explains each one using the text of the Act (the 2024 consolidated copy). It is general information, not legal advice, and laws change, so have your own attorney-at-law confirm the current position before you pay.",
    sections: [
      {
        heading: "Quick answer",
        tone: "cream",
        body: "Land cannot be transferred to a foreigner. Four routes are open, and each has its own conditions.",
        bullets: [
          "The Act bars the transfer of land to a foreigner, to a company that is 50% or more foreign-owned, and to a foreign company. A transfer that breaks the Act is void (section 18).",
          "Dual citizenship opens land to you on the same terms as any citizen (section 3(1)(e)).",
          "A condominium unit is exempt if the whole price arrives as an inward foreign remittance before the deed is signed (section 3(1)(b)).",
          "A lease to a foreigner can run for up to 99 years (section 5). It is a lease, not ownership.",
          "Land from a relative by gift, will or inheritance is exempt (section 3(1)(d)). A sale between relatives is not on the list.",
          "Do not rely on a relative's name or a company to get around the rule. Ask your own attorney-at-law first.",
        ],
      },
      {
        heading: "What does the law actually say?",
        tone: "gray",
        body: "Section 2 of the Act prohibits the transfer of title to land in Sri Lanka to three kinds of buyer, unless an exemption in section 3 applies.",
        bullets: [
          "A foreigner.",
          "A company incorporated in Sri Lanka in which foreign shareholding, direct or indirect, is 50% or above.",
          "A foreign company.",
        ],
        callout: "The Act says a transfer that breaks its rules \"shall be void and shall have no effect in law\" (section 18), and the Registrar of Lands will not register a transfer unless satisfied that it complies (section 4).",
      },
      {
        heading: "Route 1: do you need dual citizenship?",
        tone: "sage",
        body: "Dual citizenship is the route that opens land, houses and condominium units to you on the same terms as any citizen. The Act exempts land transferred to a dual citizen of Sri Lanka within the meaning of the Citizenship Act (section 3(1)(e)), with none of the conditions that come with the other routes.",
        bullets: [
          "Our [dual citizenship article](/blog/sri-lanka-dual-citizenship-new-rules-2026) covers the 2026 online process, the fees and who qualifies.",
          "Wait until it is granted before you sign a land deed, and ask your attorney-at-law to confirm your status in writing. Until then, treat yourself as a foreigner for land.",
          "Not Sri Lankan by origin? Read our [guide for foreign buyers](/guides/foreigners-buying-property) instead.",
        ],
        examples: [
          { name: "Elysia, Karapitiya, Galle", href: "/land/elysia-karapitiya", src: "https://media.lankanewhomes.com/lands/elysia-karapitiya/gallery/elysia-karapitiya_photo-01.webp", alt: "A newly built road with retaining walls and plots at the Elysia land project in Karapitiya, Galle", note: "Residential plots on Maitipe 1st Lane, Karapitiya, Galle." },
          { name: "Great 10, Meepawala, Galle", href: "/land/great-10-galle", src: "https://media.lankanewhomes.com/lands/great-10-galle/gallery/great-10-galle_photo-01.jpg", alt: "A roadside plot among palm trees at the Great 10 land project in Meepawala, Galle", note: "Residential plots in a family-oriented neighbourhood of Galle." },
        ],
        callout: "Browse [land for sale](/land), and read [before buying land in Sri Lanka](/blog/before-buying-land-in-sri-lanka) before you pay for a plot.",
      },
      {
        heading: "Route 2: a condominium unit paid for from abroad",
        tone: "cream",
        body: "The Act exempts a condominium parcel specified under the Apartment Ownership Law, on one condition: the entire value must be paid up front through an inward foreign remittance before the deed of transfer is signed (section 3(1)(b)).",
        bullets: [
          "The condition is about how the money arrives: in full, as an inward foreign remittance, before the deed. Ask your bank and your attorney what proof they will want.",
          "The unit must be a condominium parcel. A house or villa on its own plot is land, so this exemption does not cover it unless it is sold as a condominium parcel.",
          "Payment plans: if you pay a developer in stages over several years, the Act still says the entire value must be paid before the deed. Ask the developer when the deed is signed and how its plan fits the rule.",
          "Floors: this copy of the Act sets no floor level. You may read elsewhere about a \"4th floor\" rule, so ask your attorney whether any current condition applies to the unit you want.",
          "Our [guide for foreign buyers](/guides/foreigners-buying-property) walks through the buying process.",
        ],
        examples: [
          { name: "Rush Court 5, Colombo 14", href: "/projects/rush-court-5-colombo-14", src: "https://media.lankanewhomes.com/projects/rush-court-5-colombo-14/gallery/rush-court-5-colombo-14_exterior-01.jpg", alt: "The developer's image of the Rush Court 5 apartment building on a street in Colombo 14", note: "Apartments in Colombo 14, from Rs. 30 million" },
          { name: "Vauxhall DSTRCT, Colombo 02", href: "/projects/vauxhall-dstrct", src: "https://media.lankanewhomes.com/projects/vauxhall-dstrct/gallery/vauxhall-dstrct_tower-render-hero.jpg", alt: "The developer's image of the Vauxhall DSTRCT tower beside lower buildings in Colombo 02", note: "Apartments on Vauxhall Street, Colombo 02, from Rs. 68 million" },
          { name: "The Golf, Colombo 08", href: "/projects/the-golf-colombo-08", src: "https://media.lankanewhomes.com/projects/the-golf-colombo-08/gallery/the-golf-colombo-08_royal-colombo-golf-course-view.jpg", alt: "The view over a golf course towards the Colombo skyline from The Golf apartments in Colombo 08", note: "Apartments on Lake Drive, Colombo 08, from Rs. 95.7 million" },
        ],
        callout: "Ask each developer to confirm in writing that your unit is a registered condominium parcel. See [apartments in Colombo](/projects/colombo) and [luxury apartments](/projects/luxury).",
      },
      {
        heading: "Route 3: a lease of up to 99 years",
        tone: "gray",
        body: "The Act allows land to be leased to a foreigner, a foreign company or a company that is 50% or more foreign-owned, but caps the lease at 99 years (section 5). The Land Lease Tax of 15% of the total rent that the Act first set does not apply to leases signed on or after 1 January 2016 (sections 5A and 6).",
        bullets: [
          "A lease is not ownership. When it ends, the land goes back to the owner, so ask what happens at the end, whether it can be renewed and whether you can sell the lease.",
          "Check that the lessor really owns the land and that the lease is registered. Read [before buying land in Sri Lanka](/blog/before-buying-land-in-sri-lanka).",
          "A building on leased land is worth less as the years run down, so ask how a later buyer would value yours.",
        ],
      },
      {
        heading: "Route 4: land from your family",
        tone: "sage",
        body: "The Act exempts land transferred by intestacy, gift or testamentary disposition to a foreign next of kin of the owner, under Sri Lanka's law of succession (section 3(1)(d)). If a parent leaves you land, or gives it to you, a foreign passport does not stop you receiving it.",
        bullets: [
          "The notary who attests the deed certifies that you are the owner's next of kin, and the Registrar of Lands registers it on that certificate. If the relationship is in doubt, the Registrar refers the question to the District Court (section 4(2)).",
          "A sale is not on the list. If the owner sells to you, even at a family price, this exemption does not cover it. Ask your attorney whether a gift fits what the family wants.",
          "The Act applies to every later transfer of that land too (section 3(4)), so your own buyer must be a citizen or fit an exemption.",
        ],
      },
      {
        heading: "Can a company or a relative buy it for you?",
        tone: "cream",
        body: "Many buyers ask about shortcuts. The Act closes the obvious ones.",
        bullets: [
          "Company: a Sri Lankan company that is 50% or more foreign-owned is treated like a foreigner. A company under 50% can buy, but its foreign shareholding must stay under 50% for 20 years from the transfer or the transfer becomes void (section 2(2)).",
          "Checks: the company's secretary must report to the Registrar of Lands every six months, and the Registrar notes the folio if the limit is passed (section 4(3) and (4)).",
          "A relative's name: if a citizen relative buys, the land is theirs in law, not yours. Take your attorney's written advice before any arrangement of this kind.",
        ],
        callout: "If a seller or agent offers a shortcut, ask for it in writing from your own attorney-at-law, not theirs.",
      },
      {
        heading: "Which route fits you?",
        tone: "sage",
        body: "Match the route to what you want to own.",
        bullets: [
          "A house or plot of your own: dual citizenship.",
          "An apartment: a condominium unit paid for from abroad.",
          "A place to build and use for decades, without citizenship: a lease of up to 99 years, knowing it ends.",
          "Family land: a gift or inheritance.",
        ],
        callout: "Planning to come home for good? Read [moving back to Sri Lanka after years abroad](/blog/moving-back-to-sri-lanka-after-years-abroad) and [retiring in Sri Lanka](/blog/retiring-in-sri-lanka-guide-for-sri-lankans-abroad). Buying a home for a parent? Use the [retirement home checklist](/blog/what-to-look-for-in-a-retirement-home-in-sri-lanka).",
      },
      {
        heading: "What should you check before you pay?",
        tone: "gray",
        body: "Whichever route you choose, the paperwork decides whether the purchase stands.",
        bullets: [
          "Your status in writing: citizen, dual citizen or foreign passport, from your own attorney-at-law.",
          "The exemption: which one the deed relies on, named in your attorney's letter.",
          "The money: for a condominium unit, proof that the whole price arrived as an inward foreign remittance, dated before the deed.",
          "Title: have your attorney trace it. Read [how to check a home before you buy](/blog/questions-to-ask-before-buying-a-home-in-sri-lanka).",
          "Registration: the deed or lease must be registered at the Land Registry.",
          "Payment: by bank transfer to the account named in the agreement, never in cash.",
        ],
        callout: "Compare [land, an apartment and a house](/blog/land-apartment-or-house-in-sri-lanka) before you choose. Buying while you live abroad? Read [how to buy property in Sri Lanka from overseas](/blog/buy-property-in-sri-lanka-from-overseas) and the [10 mistakes Sri Lankans abroad make](/blog/mistakes-sri-lankans-abroad-make-buying-property-in-sri-lanka).",
      },
      {
        heading: "What should you do next?",
        tone: "sage",
        body: "Work in this order, and give each step the time it needs.",
        bullets: [
          "Find out your status: citizen, dual citizen or foreign passport, and say which you hold to your attorney-at-law.",
          "Choose the route that fits what you want to own, using the list above.",
          "Browse [new homes](/projects) and [land](/land) that suit that route.",
          "Before you pay: have your attorney check the title, the exemption and the remittance, and list every cost.",
        ],
      },
    ],
    sources: [
      { label: "Land (Restrictions on Alienation) Act, No. 38 of 2014, as amended (consolidated copy): sections 2 to 5A, 6 and 18", href: "https://lankalaw.net/wp-content/uploads/2025/03/Land-Restrictions-on-Alienation-Consolidated-2024.pdf" },
    ],
    cta: {
      heading: "Find land or an apartment you can buy.",
      body: "Browse new homes and land across Sri Lanka, and message us from wherever you are.",
      links: [
        { label: "Browse new homes", href: "/projects" },
        { label: "Browse land", href: "/land" },
      ],
      steps: ["Check your status", "Choose the route", "Have your attorney check before you pay"],
    },
  },
  "buy-property-in-sri-lanka-from-overseas": {
    slug: "buy-property-in-sri-lanka-from-overseas",
    path: "/blog/buy-property-in-sri-lanka-from-overseas",
    metaTitle: "Buy Property in Sri Lanka From Overseas: 7 Steps",
    metaDescription:
      "Buying property in Sri Lanka while living abroad? Seven steps: your status, what to buy, seeing it from afar, your attorney, power of attorney, paying and the deed.",
    title: "Investing Back Home: How to Buy Property in Sri Lanka from Overseas",
    excerpt:
      "You can buy a home in Sri Lanka without flying in for every step. Here is the order to follow, what a power of attorney needs, and what to check before you pay.",
    category: "Buying guide",
    author: "LankaNewHomes",
    publishDate: "2026-12-07",
    readMinutes: 9,
    heroImage: "https://media.lankanewhomes.com/projects/cinnamon-life-apartments/gallery/cinnamon-life-apartments_aerial-exterior.jpg",
    previewImage: "https://media.lankanewhomes.com/blog/buy-property-in-sri-lanka-from-overseas/preview.png",
    heroImageAlt: "The developer's aerial image of the Cinnamon Life complex beside the lake in Colombo, with the Lotus Tower behind",
    intro:
      "You can buy property in Sri Lanka while you live abroad, and many Sri Lankans do. The work is the same as for a buyer on the island, but you do it in a different order: settle what you are allowed to buy, choose a home you can check from a distance, put a trusted attorney-at-law on the job, and pay in a way that leaves a record. This guide gives the seven steps, and the rules for a power of attorney, using the Powers of Attorney Ordinance and the official Registrar General pages listed under Sources. It is general information, not legal advice. Listings are as shown on LankaNewHomes on 7 December 2026.",
    sections: [
      {
        heading: "Quick answer",
        tone: "cream",
        body: "Follow these seven steps in order. Each one is explained below.",
        bullets: [
          "Know your status: citizen, dual citizen or foreign passport. It decides whether you can buy land.",
          "Choose what to buy: a finished home you can inspect, a home still being built, or land.",
          "See it without being there: a live video walkthrough, dated photos and a person you trust on site.",
          "Hire your own attorney-at-law, not the seller's, to trace the title.",
          "If someone signs for you, use a registered power of attorney that follows the Ordinance.",
          "Pay by bank transfer to the account in the agreement, and keep every record.",
          "Check the deed is signed, registered and in your hands, then arrange who looks after the home.",
        ],
      },
      {
        heading: "Step 1: do you know your status?",
        tone: "gray",
        body: "Land in Sri Lanka cannot be transferred to a foreigner. Citizens can buy land, and the Land (Restrictions on Alienation) Act exempts land transferred to a dual citizen. So the first question is which passport rules apply to you, before you fall for a plot.",
        bullets: [
          "Sri Lankan citizen, including a dual citizen: you can buy land, houses and apartments. Keep your proof of citizenship ready for the attorney.",
          "Born in Sri Lanka but now on a foreign passport only: treat yourself as a foreigner for land until your status is confirmed in writing. Our [dual citizenship article](/blog/sri-lanka-dual-citizenship-new-rules-2026) explains the 2026 process.",
          "Foreign passport holder: read [buying land with a foreign passport](/blog/buying-land-in-sri-lanka-with-a-foreign-passport). A condominium unit, a lease of up to 99 years and land from family are the routes.",
        ],
        callout: "Not sure whether your passport makes you a citizen or a foreigner for land? Ask an attorney-at-law for a written view before you pay a deposit.",
      },
      {
        heading: "Step 2: what should you buy from abroad?",
        tone: "sage",
        body: "The more finished the home, the easier it is to judge from a distance. Pick the type that matches how much checking you can do.",
        bullets: [
          "A finished home: you can see exactly what you are buying, and a relative or agent can walk through it for you. It is the easiest first purchase from abroad.",
          "A home still being built: you pay over time against a build plan. Ask when the deed is signed, what the payment schedule is and what happens if handover is late. Read [questions to ask a developer](/blog/questions-to-ask-before-buying-a-home-in-sri-lanka).",
          "Land: the most work, because the title, the boundaries and the building rules are yours to check. Read [before buying land in Sri Lanka](/blog/before-buying-land-in-sri-lanka) and compare [land, an apartment and a house](/blog/land-apartment-or-house-in-sri-lanka).",
        ],
        examples: [
          { name: "The Residences at Cinnamon Life, Colombo 02", href: "/projects/cinnamon-life-apartments", src: "https://media.lankanewhomes.com/projects/cinnamon-life-apartments/gallery/cinnamon-life-apartments_aerial-exterior.jpg", alt: "The developer's aerial image of the Cinnamon Life complex and tower beside the lake in Colombo", note: "A completed city residence in Colombo 02, from Rs. 125 million" },
          { name: "Canterbury Crest, Piliyandala", href: "/projects/canterbury-crest", src: "https://media.lankanewhomes.com/projects/canterbury-crest/gallery/canterbury-crest_exterior-pool-towers.jpg", alt: "The developer's image of the Canterbury Crest apartment blocks behind a swimming pool in Piliyandala", note: "Resort apartments under construction, from Rs. 37 million" },
          { name: "Surya Vimana, Aluthgama", href: "/land/surya-vimana-aluthgama", src: "https://media.lankanewhomes.com/projects/surya-vimana-aluthgama/gallery/surya-vimana-aluthgama_photo-02.jpg", alt: "A newly built road and marked red-earth plots at the Surya Vimana land project near Aluthgama", note: "Land plots of about 10.5 perches, from Rs. 145,000 a perch" },
        ],
        callout: "Browse [new homes](/projects) and [land](/land). Planning to rent the home out while you are away? Read the [investment property guide](/guides/investment-property).",
      },
      {
        heading: "Step 3: how do you see it from abroad?",
        tone: "cream",
        image: { src: "https://media.lankanewhomes.com/blog/moving-back-to-sri-lanka-after-years-abroad/market.jpg", alt: "Workers moving sacks of goods on a hand cart in a busy Colombo street market", credit: "Photo: Pexels" },
        body: "Developer images and renders show the plan, not the finished result. Before you pay, ask for proof that is hard to fake.",
        bullets: [
          "A live video call from the unit or the plot, where you choose what the camera shows. Ask to see the road, the neighbours and the meter boxes, not only the best room.",
          "Dated photos of the building as it stands this month, for a home still being built.",
          "A person you trust, such as a relative or your attorney, who visits for you. They should see the same things you would.",
          "Ask the developer to send the floor plan, the payment schedule and a sample deed in writing, so you can read them in your own time.",
          "Time zones: agree a call time that suits both sides, and confirm decisions by email afterwards.",
        ],
      },
      {
        heading: "Step 4: who checks the title for you?",
        tone: "gray",
        body: "Hire your own attorney-at-law, one the seller did not choose. They trace the title, read the deed and the survey plan, and tell you in writing what they found. In Sri Lanka, ownership is either traced through the registered deeds, or, in areas under title registration (the Bim Saviya programme), recorded on a title certificate.",
        bullets: [
          "The Registrar General's Department says the Registration of Title Act, No. 21 of 1998, registers the absolute ownership of land under a unique number, and that the Title Certificate confirms the location of the land.",
          "The department lists a request for deed and extract copies among its online services, so your attorney can ask for the registered record.",
          "Ask the attorney to confirm who owns the land, whether anything is registered against it, and that the land matches the plan you are shown.",
          "Never rely on the seller's attorney for this check. They work for the seller.",
        ],
        callout: "For how to read a title and the costly land mistakes, see [before buying land in Sri Lanka](/blog/before-buying-land-in-sri-lanka).",
      },
      {
        heading: "Step 5: can someone sign for you with a power of attorney?",
        tone: "sage",
        body: "Yes. A power of attorney lets a person you trust act for you in Sri Lanka, for example to sign the deed. Because it is powerful, the Powers of Attorney Ordinance sets strict rules, and a land or condominium purchase has extra ones.",
        bullets: [
          "Signing abroad: a power of attorney signed outside Sri Lanka must be executed before an Ambassador, High Commissioner, Diplomatic Officer or Consular Officer, or a person authorised to attest it under the law of that country (section 2). Ask the nearest Sri Lankan embassy for its current checklist and fees.",
          "Witnesses: the Registrar General's page still says a power of attorney signed abroad must be signed in the presence of two witnesses and before one of those officers, while the 2024 consolidated Ordinance does not mention witnesses for one signed abroad. Ask the embassy which it requires.",
          "For land: a power of attorney for a land sale must describe the land with its metes and bounds and extent, give the volume and folio if the land is registered, and come with a copy of your passport bio page signed by you (section 3A(3)). For a condominium unit it must describe the condominium parcel.",
          "Attorney's papers: a copy of the bio page of the passport, National Identity Card or driving licence of the person acting for you, certified by a notary public.",
          "Registration: the person holding the power of attorney must submit it to the Registrar General, with a notary-certified copy and an affidavit, within three months if it was signed outside Sri Lanka (section 3(1)(b)).",
          "How long it lasts: five years from signing, unless the document sets another period, or until it is revoked (section 3C). Only a State institution may grant an irrevocable power of attorney (section 3D).",
          "Checks: the notary who attests the deed must check the Registrar General's records and confirm in the attestation that the power of attorney has not been revoked (section 3B).",
          "Ending it: to revoke it, the grantor signs a further document in the same way, and it is registered (section 4).",
        ],
        callout: "Choose the person with care: a relative or a lawyer you know well. A power of attorney gives them real authority over your money and your property.",
      },
      {
        heading: "Step 6: how do you pay from abroad?",
        tone: "cream",
        body: "Pay in a way that leaves a clear record, because the record is your proof if there is ever a dispute.",
        bullets: [
          "Pay by bank transfer to the account named in the signed agreement, never in cash and never to a personal account that the agreement does not name.",
          "Keep the transfer slip, the bank's advice and the receipt for every payment, and match each to the agreement.",
          "For a home still being built, pay only against the schedule in the agreement, and ask what each stage payment covers.",
          "Foreign passport holders buying a condominium unit: the Act asks for the whole price as an inward foreign remittance before the deed is signed. Read [buying land with a foreign passport](/blog/buying-land-in-sri-lanka-with-a-foreign-passport).",
          "Bank accounts and moving money: our guide for people moving back covers account types. Read [moving back to Sri Lanka](/blog/moving-back-to-sri-lanka-after-years-abroad), and ask your bank which rules apply to you.",
        ],
      },
      {
        heading: "Step 7: what happens at the deed?",
        tone: "gray",
        body: "A land or home purchase ends with a deed that a notary attests and that is registered at the Land Registry. Until the deed is registered, you do not hold the title.",
        bullets: [
          "Read the draft deed before signing day, and ask your attorney to explain every clause.",
          "If you cannot attend, your registered power of attorney holder signs for you (Step 5), and the notary checks it.",
          "Ask for the registered deed or a certified copy, and keep it with your attorney and with a copy of your own.",
          "Ask for a list of every cost: stamp duty, legal fees, registration and any handover charges. Stamp duty depends on the transfer, so get the figure in writing.",
        ],
      },
      {
        heading: "What about tax and looking after the home?",
        tone: "sage",
        image: { src: "https://media.lankanewhomes.com/blog/moving-back-to-sri-lanka-after-years-abroad/home.jpg", alt: "A white tropical house with a veranda and garden in Sri Lanka", credit: "Photo: Pexels" },
        body: "Two things come after the purchase. The first is tax when you sell, and the second is who looks after the home while you are away.",
        bullets: [
          "Capital gains tax: the Inland Revenue Department says the Inland Revenue Act, No. 24 of 2017, introduced capital gains tax from 1 April 2018 on gains from selling investment assets, and that land and buildings are included. Its table shows 10% for individuals until 2 June 2026 and 15% from 3 June 2026. The page does not say how it applies to people living abroad, so ask an accountant.",
          "Someone to look after it: an empty home needs a person you trust nearby, to check the roof, the water and the gate, and to keep the garden. Agree what they do and what you pay.",
          "Building instead of buying? Read [buy new or build your own](/blog/buy-new-or-build-your-own-home-in-sri-lanka) first. Renting it out: decide who finds the tenant, who collects the rent and who pays for repairs, and write it down. Our guide to [managing your home from abroad](/blog/managing-your-sri-lanka-home-from-abroad) covers caretakers, tenants, bills and repairs.",
        ],
      },
      {
        heading: "What should you check before you pay?",
        tone: "cream",
        body: "Go through this list before you send any money.",
        bullets: [
          "Your status in writing from your attorney: citizen, dual citizen or foreign passport.",
          "Your own attorney's written report on the title and the plan.",
          "A live video walkthrough, or a visit by someone you trust.",
          "The agreement, the payment schedule and the sample deed, read in full.",
          "A registered power of attorney that follows the Ordinance, if someone signs for you.",
          "The bank account in the agreement, and a record of every payment.",
          "The list of every cost, in writing.",
        ],
        callout: "If a seller or agent asks for money before your attorney has seen the papers, stop and ask your attorney first. See the [10 mistakes Sri Lankans abroad make](/blog/mistakes-sri-lankans-abroad-make-buying-property-in-sri-lanka).",
      },
      {
        heading: "What should you do next?",
        tone: "sage",
        body: "Work in this order, and give each step the time it needs.",
        bullets: [
          "Settle your status, then choose a type of home that you can check from where you live.",
          "Browse [new homes](/projects) and [land](/land) that match, and message the developer from wherever you are.",
          "Hire your own attorney-at-law, and ask them to explain the power of attorney rules if someone will sign for you.",
          "Check everything on the list above before you pay.",
        ],
      },
    ],
    sources: [
      { label: "Powers of Attorney Ordinance (consolidated 2024): sections 2, 3, 3A to 3D and 4", href: "https://lankalaw.net/wp-content/uploads/2025/03/Powers-of-Attorney-Consolidated-2024.pdf" },
      { label: "Registrar General's Department: registration of power of attorney", href: "https://rgd.gov.lk/web/index.php/en/services/document-land-registration/power-of-attorney/registration-of-power-of-attorney" },
      { label: "Registrar General's Department: title registration (Bim Saviya)", href: "https://rgd.gov.lk/web/index.php/en/services/document-land-registration/title/title-registration" },
      { label: "Registrar General's Department: online services", href: "https://www.rgd.gov.lk/web/index.php/en/online-services" },
      { label: "Inland Revenue Department: capital gain tax", href: "https://www.ird.gov.lk/en/Type%20of%20Taxes/SitePages/Capital%20Gain%20Tax%20(CGT).aspx?menuid=1208" },
      { label: "Land (Restrictions on Alienation) Act, No. 38 of 2014, as amended (consolidated copy)", href: "https://lankalaw.net/wp-content/uploads/2025/03/Land-Restrictions-on-Alienation-Consolidated-2024.pdf" },
    ],
    cta: {
      heading: "Find a home you can buy from abroad.",
      body: "Browse new homes and land across Sri Lanka, and message us from wherever you are.",
      links: [
        { label: "Browse new homes", href: "/projects" },
        { label: "Browse land", href: "/land" },
      ],
      steps: ["Know your status", "Check it with your attorney", "Pay with a record"],
    },
  },
  "mistakes-sri-lankans-abroad-make-buying-property-in-sri-lanka": {
    slug: "mistakes-sri-lankans-abroad-make-buying-property-in-sri-lanka",
    path: "/blog/mistakes-sri-lankans-abroad-make-buying-property-in-sri-lanka",
    metaTitle: "10 Property Buying Mistakes by Sri Lankans Abroad",
    metaDescription:
      "Buying a home in Sri Lanka from abroad? Ten mistakes to avoid: land and your passport, the seller's lawyer, renders, power of attorney, payments, approvals and tax.",
    title: "10 Mistakes Sri Lankans Abroad Make When Buying Property Back Home",
    excerpt:
      "Most problems start before the money moves. Ten mistakes buyers make from a distance, why each one hurts, and what to do instead.",
    category: "Buying guide",
    author: "LankaNewHomes",
    publishDate: "2026-12-11",
    readMinutes: 8,
    heroImage: "https://media.lankanewhomes.com/projects/green-life-homagama/gallery/green-life-homagama_photo-03.jpg",
    previewImage: "https://media.lankanewhomes.com/blog/mistakes-sri-lankans-abroad-make-buying-property-in-sri-lanka/preview.png",
    heroImageAlt: "Red and white marker posts on newly cleared plots beside a rubber plantation at a land project near Homagama",
    intro:
      "Buying a home in Sri Lanka while you live abroad goes wrong in a small number of ways, and almost all of them are about order: money sent before the papers are checked, a lawyer the seller chose, a decision made from a render. This article lists ten mistakes, explains why each one hurts and says what to do instead. The rules quoted come from the Land (Restrictions on Alienation) Act, the Powers of Attorney Ordinance and the official Registrar General and Inland Revenue pages listed under Sources. It is general information, not legal advice. Listings are as shown on LankaNewHomes on 11 December 2026.",
    sections: [
      {
        heading: "Quick answer",
        tone: "cream",
        body: "These are the ten mistakes. Each one is explained below, with the fix.",
        bullets: [
          "1. Assuming a foreign passport lets you buy land.",
          "2. Guessing your status instead of getting it in writing.",
          "3. Using the seller's lawyer.",
          "4. Paying a deposit on photos and renders alone.",
          "5. Giving a power of attorney that does not follow the Ordinance.",
          "6. Buying from someone who signs under a power of attorney, without checking it.",
          "7. Paying in cash, or to an account the agreement does not name.",
          "8. Signing without reading the agreement, the payment schedule and the deed date.",
          "9. Buying land without checking what you may build on it.",
          "10. Forgetting the costs, the tax and who looks after the home.",
        ],
      },
      {
        heading: "Do you know what your passport allows you to buy?",
        tone: "gray",
        body: "The first two mistakes happen before you look at a single listing, and they are the most expensive ones to find out late.",
        bullets: [
          "Mistake 1: assuming a foreign passport lets you buy land. The Land (Restrictions on Alienation) Act bars the transfer of land to a foreigner. The Act lists exceptions, among them a condominium unit paid for by inward foreign remittance before the deed, land passed by inheritance or gift to a foreign next of kin, and land transferred to a dual citizen. Do this instead: read [buying land with a foreign passport](/blog/buying-land-in-sri-lanka-with-a-foreign-passport) and pick a route the Act allows.",
          "Mistake 2: guessing your status. Being born in Sri Lanka, or holding an old passport, does not by itself settle whether you count as a citizen today. Do this instead: ask an attorney-at-law for your status in writing before you pay a deposit, and read our [dual citizenship article](/blog/sri-lanka-dual-citizenship-new-rules-2026) if you are applying.",
        ],
        image: { src: "https://media.lankanewhomes.com/projects/green-life-homagama/gallery/green-life-homagama_photo-04.jpg", alt: "Marked-out plots with red and white boundary posts and a Green Life sign at the Green Life project in Homagama" },
        callout: "Not sure which group you are in? The [foreign buyer guide](/guides/foreigners-buying-property) lists what each passport can buy.",
      },
      {
        heading: "Who is checking the title, and what can you really see?",
        tone: "sage",
        body: "Two mistakes come from trusting someone else's checking, and from trusting a picture.",
        bullets: [
          "Mistake 3: using the seller's lawyer (see [how to avoid land fraud](/blog/how-to-avoid-land-fraud-in-sri-lanka)). They work for the seller. Do this instead: hire your own attorney-at-law, one the seller did not choose, to trace the title and report to you in writing. The Registrar General's Department explains that under the Registration of Title Act, No. 21 of 1998, ownership is registered under a unique number and the title certificate confirms the location of the land.",
          "Mistake 4: paying a deposit because of photos and renders. A render shows the plan, not what is built. Do this instead: ask for a live video call from the unit or plot, dated photos of the building as it stands this month, and a visit by someone you trust. Read [how to see it from abroad](/blog/buy-property-in-sri-lanka-from-overseas).",
        ],
        examples: [
          { name: "The Palace, Gampaha", href: "/projects/the-palace-gampaha", src: "https://media.lankanewhomes.com/projects/the-palace-gampaha/gallery/the-palace-gampaha_apartment-blocks-and-pool.jpg", alt: "Apartment blocks behind a swimming pool and large trees at The Palace in Gampaha", note: "A completed apartment complex, from Rs. 25 million: easy to check on a video call" },
          { name: "Ocean Breeze Negombo, Phase 2", href: "/projects/ocean-breeze-negombo-phase-two", src: "https://media.lankanewhomes.com/projects/ocean-breeze-negombo-phase-two/gallery/ocean-breeze-negombo-phase-two_tower-beachfront-render.jpg", alt: "The developer's render of the Ocean Breeze tower on the Negombo beachfront", note: "Under construction, from Rs. 39.4 million: this image is a render, so ask for dated site photos" },
          { name: "Velasis, Homagama", href: "/land/velasis-homagama", src: "https://media.lankanewhomes.com/lands/velasis-homagama/gallery/velasis-homagama_photo-03.jpg", alt: "A newly tarred internal road with marker posts between palm trees at the Velasis land project in Homagama", note: "Land from Rs. 495,000 a perch: have your attorney trace the title first" },
        ],
      },
      {
        heading: "Is the power of attorney valid, and is it yours?",
        tone: "cream",
        body: "A power of attorney is the usual way to act from abroad. It is also where the biggest errors happen, on both sides of a sale.",
        bullets: [
          "Mistake 5: giving a power of attorney that does not follow the Ordinance. One signed abroad must be executed before an Ambassador, High Commissioner, Diplomatic or Consular Officer, or a person authorised to attest it under the law of that country (section 2). For land, it must describe the land by its metes and bounds and extent, and come with a copy of your passport bio page signed by you (section 3A(3)). It must be registered with the Registrar General, within three months if it was signed outside Sri Lanka (section 3(1)(b)). Unless it says otherwise, it lasts five years (section 3C). Do this instead: ask the nearest Sri Lankan embassy for its checklist, and choose the person with care, because they get real authority over your money and property.",
          "Mistake 6: buying from someone who signs for the owner under a power of attorney, without checking it. Do this instead: ask your attorney to see the registered power of attorney and confirm it covers this land. The notary who attests the deed must check the Registrar General's records and confirm in the attestation that it has not been revoked (section 3B). Do not accept a promise that the owner will confirm later.",
        ],
        callout: "The Registrar General's page says a power of attorney signed abroad needs two witnesses, while the 2024 consolidated Ordinance does not mention witnesses for one signed abroad. Ask the embassy which it requires.",
      },
      {
        heading: "How and when do you pay?",
        tone: "gray",
        body: "Money sent from abroad is hard to bring back, so the record you keep matters as much as the transfer.",
        bullets: [
          "Mistake 7: paying in cash, or to an account the agreement does not name. Do this instead: pay by bank transfer to the account named in the signed agreement, and keep the transfer slip, the bank advice and the receipt for every payment, matched to the agreement.",
          "Mistake 8: signing without reading. For a home still being built, the questions are when the deed is signed, what each stage payment covers and what happens if handover is late. Do this instead: ask for the agreement, the payment schedule and a sample deed in writing, read them in your own time and have your own attorney read them. See [questions to ask a developer](/blog/questions-to-ask-before-buying-a-home-in-sri-lanka).",
        ],
        image: { src: "https://media.lankanewhomes.com/lands/velasis-homagama/gallery/velasis-homagama_photo-01.jpg", alt: "The tarred entrance road and gateposts of the Velasis land project in Homagama" },
      },
      {
        heading: "What can you build, and what does it all really cost?",
        tone: "sage",
        body: "The last two mistakes show up after the purchase, when it is harder to fix them.",
        bullets: [
          "Mistake 9: buying land without checking what you may build on it. A plot is worth what you can legally do on it. Do this instead: ask the local authority which approvals your building needs, ask for a right of way in the deed for any plot behind other plots, and walk the boundaries against the survey plan. Read [before buying land in Sri Lanka](/blog/before-buying-land-in-sri-lanka).",
          "Mistake 10: forgetting the costs, the tax and who looks after the home. Do this instead: ask for every cost in writing, including stamp duty, legal fees, registration and handover charges, and agree who checks the home while you are away. On selling later, the Inland Revenue Department shows capital gains tax of 10% for individuals until 2 June 2026 and 15% from 3 June 2026, and does not say how it applies to people living abroad, so ask an accountant.",
        ],
        image: { src: "https://media.lankanewhomes.com/projects/green-life-homagama/gallery/green-life-homagama_photo-02.jpg", alt: "A tarred road with a kerb and marker posts beside cleared plots at the Green Life project in Homagama" },
        callout: "Planning to rent the home out while you are away? Read the [investment property guide](/guides/investment-property) and our guide to [managing your home from abroad](/blog/managing-your-sri-lanka-home-from-abroad). Choosing between a plot, an apartment and a house? Read [land, apartment or house](/blog/land-apartment-or-house-in-sri-lanka).",
      },
      {
        heading: "What should you do before you send any money?",
        tone: "cream",
        body: "Go through this list in order. If any line is missing, wait.",
        bullets: [
          "Your status in writing from your own attorney.",
          "A route the Land Act allows, if you hold a foreign passport.",
          "Your own attorney's written report on the title and the plan.",
          "A live video walkthrough, or a visit by someone you trust.",
          "A registered power of attorney that follows the Ordinance, held by someone you chose.",
          "The agreement, payment schedule and sample deed, read in full.",
          "The bank account named in the agreement, and a record of every payment.",
          "A written list of every cost, and an answer on the tax.",
        ],
        callout: "If anyone asks for money before your attorney has seen the papers, stop and ask your attorney first.",
      },
      {
        heading: "What should you do next?",
        tone: "gray",
        body: "Start with the step that costs nothing.",
        bullets: [
          "Settle your status, then read the [seven steps for buying from overseas](/blog/buy-property-in-sri-lanka-from-overseas).",
          "Browse [new homes](/projects) and [land](/land), and message the developer from wherever you are.",
          "Thinking of a second home for family visits? Read [the best places for a holiday home](/blog/best-places-to-buy-a-holiday-home-in-sri-lanka).",
          "Planning to come back for good? Read [moving back to Sri Lanka](/blog/moving-back-to-sri-lanka-after-years-abroad).",
        ],
      },
    ],
    sources: [
      { label: "Land (Restrictions on Alienation) Act, No. 38 of 2014, as amended (consolidated copy)", href: "https://lankalaw.net/wp-content/uploads/2025/03/Land-Restrictions-on-Alienation-Consolidated-2024.pdf" },
      { label: "Powers of Attorney Ordinance (consolidated 2024): sections 2, 3, 3A to 3D and 4", href: "https://lankalaw.net/wp-content/uploads/2025/03/Powers-of-Attorney-Consolidated-2024.pdf" },
      { label: "Registrar General's Department: registration of power of attorney", href: "https://rgd.gov.lk/web/index.php/en/services/document-land-registration/power-of-attorney/registration-of-power-of-attorney" },
      { label: "Registrar General's Department: title registration (Bim Saviya)", href: "https://rgd.gov.lk/web/index.php/en/services/document-land-registration/title/title-registration" },
      { label: "Inland Revenue Department: capital gain tax", href: "https://www.ird.gov.lk/en/Type%20of%20Taxes/SitePages/Capital%20Gain%20Tax%20(CGT).aspx?menuid=1208" },
    ],
    cta: {
      heading: "Find a home you can check from abroad.",
      body: "Browse new homes and land across Sri Lanka, and message us from wherever you are.",
      links: [
        { label: "Browse new homes", href: "/projects" },
        { label: "Browse land", href: "/land" },
      ],
      steps: ["Check your status", "Use your own attorney", "Pay with a record"],
    },
  },
  "what-to-look-for-in-a-retirement-home-in-sri-lanka": {
    slug: "what-to-look-for-in-a-retirement-home-in-sri-lanka",
    path: "/blog/what-to-look-for-in-a-retirement-home-in-sri-lanka",
    metaTitle: "Retirement Home in Sri Lanka: What to Check (Checklist)",
    metaDescription:
      "Choosing a retirement home in Sri Lanka? A checklist for falls and access, help in an emergency, power cuts, monthly costs, care-home registration and the paperwork.",
    title: "What to Look for in a Retirement Home in Sri Lanka: A Checklist",
    excerpt:
      "Choose the home for the person you will be at 80. A checklist for access, bathrooms, emergency help, power cuts, monthly costs and the paperwork.",
    category: "Buying guide",
    author: "LankaNewHomes",
    publishDate: "2026-12-15",
    readMinutes: 7,
    heroImage: "https://media.lankanewhomes.com/projects/greendale-retirement-apartments/gallery/greendale-retirement-apartments_exterior-lawn.jpg",
    previewImage: "https://media.lankanewhomes.com/blog/what-to-look-for-in-a-retirement-home-in-sri-lanka/preview.png",
    heroImageAlt: "The developer's render of the Greendale retirement apartment blocks behind a wide lawn in Athurugiriya",
    intro:
      "A retirement home has to work for the person you will be at 80, not the person you are at 60. That means a safe way in, a bathroom you can use, help that arrives quickly, a plan for power cuts, monthly costs you understand and papers your own attorney has checked. This checklist covers each one. It uses the World Health Organization on falls, the Protection of the Rights of Elders Act and a June 2026 news report on elders' homes, plus the details developers list on LankaNewHomes in December 2026. It is general information, not legal or medical advice.",
    sections: [
      {
        heading: "Quick answer",
        tone: "cream",
        body: "Check these before you pay for a home to retire in.",
        bullets: [
          "Step-free entrance, and either one level or a lift with a backup generator.",
          "A bathroom with a walk-in shower, grab bars and a non-slip floor.",
          "A hospital within about 30 minutes by road, and a way to call for help from every room.",
          "A plan for power cuts and water cuts.",
          "The monthly charge, what it covers and what happens when you sell, all in writing.",
          "A registration certificate, if the place provides care.",
          "Your own attorney-at-law's report on the title.",
        ],
      },
      {
        heading: "Which kind of retirement home do you mean?",
        tone: "gray",
        body: "The word covers three different things, and the checks differ. Decide which one you want first.",
        bullets: [
          "An ordinary home you buy: a house or apartment you choose for its layout and its location. You arrange your own care. Read [land, apartment or house](/blog/land-apartment-or-house-in-sri-lanka).",
          "A retirement community: a village or block built for older residents, with shared facilities and sometimes a medical centre. The developer lists the age limit, the design features and the services, so you check them one by one.",
          "A care home: an elders' home that looks after residents. This is a service, not only a building, so the checks are different, and registration matters.",
        ],
        callout: "Still deciding whether to retire in Sri Lanka at all? Start with our [retirement guide for Sri Lankans abroad](/blog/retiring-in-sri-lanka-guide-for-sri-lankans-abroad).",
      },
      {
        heading: "Will you be safe on your feet?",
        tone: "sage",
        image: { src: "https://media.lankanewhomes.com/projects/greendale-retirement-cottages/gallery/greendale-retirement-cottages_interior-bathroom.jpg", alt: "A step-free bathroom with a grab rail and a fold-down shower seat in a Greendale retirement cottage" },
        body: "Falls are the first risk to design out. The World Health Organization estimates about 842,000 deaths from falls worldwide in 2023, the second-leading cause of unintentional injury deaths after road injuries, and about 71% of them were among adults aged 60 and older. It lists unsafe stairs, lighting and walking surfaces among the risk factors. It also advises offering a home fall-hazard assessment and changes to people already at higher risk, and cites a 2023 review that found a 38% lower fall rate in those groups.",
        bullets: [
          "The entrance: no step at the door, or a ramp with a handrail. Check the path from the car or the gate, too.",
          "Levels: a home on one level is simplest. If there are stairs, check for a rail on both sides and good light. In a block, check that the lift works and that a generator keeps it running in a power cut.",
          "Floors: non-slip tiles in the bathroom, the kitchen and any covered veranda, because tiles get slippery when wet.",
          "The bathroom: a walk-in shower with no lip, grab bars, a seat, and room for a helper. A tub with a high side is harder to get in and out of.",
          "Doors and passages: wide enough for a walker or a wheelchair. Take a tape measure and check.",
          "Light: switches at the door of every room and a night light on the way from the bed to the bathroom.",
        ],
        callout: "Ask a physiotherapist or a family doctor to walk through the home with you. They notice things buyers miss.",
      },
      {
        heading: "How quickly can help reach you?",
        tone: "cream",
        image: { src: "https://media.lankanewhomes.com/projects/greendale-retirement-cottages/gallery/greendale-retirement-cottages_interior-bedroom.jpg", alt: "The developer's image of a Greendale cottage bedroom with a call cord and button on the wall beside the bed" },
        body: "In an emergency, minutes matter, so check how help gets to you, and how you get to help.",
        bullets: [
          "Distance to a hospital: our rule of thumb is about 30 minutes by road at the busiest time of day. Drive it yourself, at rush hour.",
          "Calling for help: a call button or pull cord in the bedroom and the bathroom, and someone who answers it at night. Ask who that is and what they can do.",
          "On-site medical help: if a developer lists a medical centre or an on-call doctor, ask for the hours, who staffs it and what it costs.",
          "The road: can an ambulance reach your door, including from the gate to the unit, and at night?",
          "Phone signal and internet: check them inside the unit, not only at the gate.",
        ],
        examples: [
          { name: "Greendale Retirement Cottages, Athurugiriya", href: "/projects/greendale-retirement-cottages", src: "https://media.lankanewhomes.com/projects/greendale-retirement-cottages/gallery/greendale-retirement-cottages_cottage-exterior-photo.jpg", alt: "A completed blue single-storey retirement cottage with a porch and flowering trees at Greendale in Athurugiriya", note: "Completed, for ages 55 and over. The developer lists SOS buttons, grab bars and a medical centre. From Rs. 46 million" },
          { name: "Greendale Retirement Apartments, Athurugiriya", href: "/projects/greendale-retirement-apartments", src: "https://media.lankanewhomes.com/projects/greendale-retirement-apartments/gallery/greendale-retirement-apartments_clubhouse-dining-terrace.jpg", alt: "The developer's render of the clubhouse dining terrace beside the Greendale apartment blocks", note: "96 apartments at the finishing stage, with a backup generator and a doctor service listed. From Rs. 36.1 million" },
        ],
      },
      {
        heading: "Will the home work when the power or water stops?",
        tone: "gray",
        body: "Power cuts and water cuts happen, and a retirement home has to cope with them without a fall in the dark or a lift stuck between floors.",
        bullets: [
          "Backup power: ask what a generator runs. It should include the lift, the water pump, the lights on the stairs and the call system.",
          "Water: a storage tank and a pump, and who maintains them. Ask how long the supply lasts if the mains stops.",
          "Hot water at the taps, not only in the shower, if you have stiff hands or joints.",
          "Heat and air: shade, cross-breezes and fans, or air conditioning with a plan for what happens in an outage. Mosquito screens on the windows.",
        ],
        callout: "Ask to see the generator and the tank. A promise in a brochure is not the same as a machine in a room.",
      },
      {
        heading: "What will it cost every month, and what happens when you sell?",
        tone: "sage",
        body: "The price is only the first cost. Most surprises come later, so ask for these in writing before you pay.",
        bullets: [
          "The monthly service charge, what it covers and how it can change. Ask for the figure and what is included, such as security, cleaning, the generator and any shared medical service.",
          "Costs of the shared facilities: some are free to residents and some are paid for each use.",
          "Repairs and the sinking fund: who pays for a new roof, lift or generator, and how much you contribute.",
          "Selling later: who can buy the home when you sell. If the community is for ages 55 and over, ask whether the age limit applies to the next buyer and whether that limits who you can sell to.",
          "Your heirs: ask what happens to the home, and to any membership, when you die.",
        ],
        callout: "Ask for the figures in a signed paper, not a message. Have your own attorney read it. See [questions to ask a developer](/blog/questions-to-ask-before-buying-a-home-in-sri-lanka).",
      },
      {
        heading: "If the place provides care, is it registered?",
        tone: "cream",
        body: "A care home is not only a building. If you or a relative will move into an elders' home, check that it is registered before anything else.",
        bullets: [
          "The Protection of the Rights of Elders Act, No. 9 of 2000, lets the National Council for Elders register a person or organisation that provides services to elders after inquiries, and issue a certificate of registration (sections 16 to 18). The Council can refuse if the services are not of the required standard.",
          "On 5 June 2026, the Minister of Rural Development, Social Security and Community Empowerment said Sri Lanka had 455 elders' homes and only 148 were registered with the National Secretariat for Elders, and that a home accommodating more than five elders must be registered (Newswire report). The text of the 2000 Act that we read does not state the five-elder figure, which may come from a later amendment.",
          "So ask to see the registration certificate, and ask the National Secretariat for Elders to confirm it.",
          "Ask who the staff are, what training they have, what the nurse-to-resident ratio is and who is on duty at night.",
          "Visit without warning, at a meal time, and talk to residents and their families.",
        ],
        callout: "A registered home is not automatically a good one, but an unregistered home gives you no official standard to hold it to.",
      },
      {
        heading: "Is the paper right?",
        tone: "gray",
        body: "A comfortable home is worth little if the title is not clean, so the legal check is part of the checklist.",
        bullets: [
          "Hire your own attorney-at-law, not the seller's, to trace the title and read the deed. Read [before buying land in Sri Lanka](/blog/before-buying-land-in-sri-lanka).",
          "Know your status: a citizen, a dual citizen or a foreign passport holder. It decides whether you can buy land. Read [buying land with a foreign passport](/blog/buying-land-in-sri-lanka-with-a-foreign-passport) and our [dual citizenship article](/blog/sri-lanka-dual-citizenship-new-rules-2026).",
          "Buying while you live abroad? Read the [seven steps for buying from overseas](/blog/buy-property-in-sri-lanka-from-overseas) and the [10 mistakes buyers abroad make](/blog/mistakes-sri-lankans-abroad-make-buying-property-in-sri-lanka).",
          "A home still being built: ask when the deed is signed, what the payment schedule is and what happens if handover is late.",
        ],
      },
      {
        heading: "How do you test a home before you buy it?",
        tone: "sage",
        image: { src: "https://media.lankanewhomes.com/projects/greendale-retirement-cottages/gallery/greendale-retirement-cottages_interior-living-dining.jpg", alt: "The developer's render of a Greendale cottage living and dining room with level floors and wide doors" },
        body: "Photos and renders show the best side. Test the home in ordinary conditions.",
        bullets: [
          "Visit twice, once in the morning and once in the evening, and after rain if you can.",
          "Walk the route from the car to the bed, to the bathroom and to the kitchen, slowly, as you would at 80.",
          "Stay a night or a week, if the developer or owner allows it.",
          "Talk to the neighbours or other residents: ask what they wish they had known.",
          "Ask a family member who is older than you to try the stairs, the shower and the doors.",
          "From abroad: ask for a live video walk through, and have someone you trust visit for you.",
        ],
        callout: "Compare areas in our [area guides](/neighborhoods), such as [Athurugiriya](/neighborhoods/athurugiriya). Planning to rent the home out until you move? Read the [investment property guide](/guides/investment-property).",
      },
      {
        heading: "What should you check before you commit?",
        tone: "gray",
        body: "Print this list and take it on every visit.",
        bullets: [
          "No step at the entrance, and a safe path from the car.",
          "One level, or a working lift with a generator.",
          "A walk-in shower, grab bars, a seat and non-slip floors.",
          "Doors and passages wide enough for a walker or wheelchair.",
          "A hospital within about 30 minutes, and ambulance access to the door.",
          "A call button in the bedroom and bathroom, and someone who answers at night.",
          "A generator for the lift, pump and lights, and a water tank.",
          "The monthly charge, what it covers and the rules for selling, in writing.",
          "A registration certificate, if care is provided.",
          "Your own attorney's report on the title.",
        ],
        callout: "If any line is missing, ask for it in writing before you send money.",
      },
      {
        heading: "What should you do next?",
        tone: "cream",
        body: "Work in this order.",
        bullets: [
          "Decide which kind of retirement home you mean: an ordinary home, a retirement community or a care home.",
          "Browse [new homes](/projects) near a hospital, and compare [land, an apartment and a house](/blog/land-apartment-or-house-in-sri-lanka).",
          "Visit your shortlist with this checklist, and ask for the charges in writing.",
          "Hire your own attorney-at-law before you pay a deposit.",
        ],
      },
    ],
    sources: [
      { label: "WHO: Falls fact sheet (21 October 2026)", href: "https://www.who.int/news-room/fact-sheets/detail/falls" },
      { label: "Protection of the Rights of Elders Act, No. 9 of 2000: sections 16 to 18 (registration) and 44", href: "https://lankalaw.net/wp-content/uploads/2025/02/2000Y0V0C9A.html" },
      { label: "Newswire, 5 June 2026: Only 148 of Sri Lanka's 455 elders' homes registered", href: "https://www.newswire.lk/kr4m" },
    ],
    cta: {
      heading: "Find a home you can grow old in.",
      body: "Browse new homes and land across Sri Lanka, and message us from wherever you are.",
      links: [
        { label: "Browse new homes", href: "/projects" },
        { label: "Browse land", href: "/land" },
      ],
      steps: ["Choose the kind of home", "Test it with the checklist", "Have your attorney check"],
    },
  },
  // PUBLISHED 2026-12-17 (owner: "push it now", after the draft "do number 6"). Article 6 of the "Sri Lankans abroad" list.
  // Facts read in the law texts: Prescription Ordinance ss 3-4, Apartment Ownership Law ss 20B, 20C, 20H, 20J (srilankalaw.lk consolidations),
  // Powers of Attorney Ordinance ss 2, 3, 3C (as in article 1), Sri Lanka Tourism home stay page (as in article 5), LST Law Tracker Jan 2026 (Rent (Repeal) Bill).
  // Not stated on purpose: withholding tax rates on rent (IRD circular not read in full), minimum wage or EPF rules for caretakers, management fees.
  "managing-your-sri-lanka-home-from-abroad": {
    slug: "managing-your-sri-lanka-home-from-abroad",
    path: "/blog/managing-your-sri-lanka-home-from-abroad",
    metaTitle: "Managing Your Sri Lanka Home from Abroad: Caretakers, Rentals, Repairs",
    metaDescription:
      "Own a home in Sri Lanka but live abroad? How to choose a caretaker, protect your land, handle apartment charges, rent it out, pay the bills and keep up with repairs.",
    title: "Managing Your Sri Lanka Home from Abroad: Caretakers, Rentals and Repairs",
    excerpt:
      "Who looks after the house, who pays the bills, and how do you know it is all being done? A plain guide for owners who live overseas.",
    category: "Buying guide",
    author: "LankaNewHomes",
    publishDate: "2026-12-17",
    readMinutes: 8,
    heroImage: "https://media.lankanewhomes.com/projects/canterbury-golf-villas/gallery/canterbury-golf-villas_villa-private-pool.jpg",
    previewImage: "https://media.lankanewhomes.com/blog/managing-your-sri-lanka-home-from-abroad/preview.png",
    heroImageAlt: "The developer's render of a completed villa with a private pool and a walled garden at Canterbury Golf Villas in Piliyandala",
    intro:
      "You can own a home in Sri Lanka and live abroad, but the home will not look after itself. Someone has to open it, air it, pay the bills, deal with a leak and keep strangers off the land. This guide covers who that person should be, how to protect your ownership while you are away, what an apartment owner must pay, the rules if you rent it out, and how to check the work from overseas. It uses the Prescription Ordinance, the Apartment Ownership Law, the Powers of Attorney Ordinance and Sri Lanka Tourism's own pages, listed under Sources. It is general information, not legal or tax advice.",
    sections: [
      {
        heading: "Quick answer",
        tone: "cream",
        body: "Set these up before you fly back.",
        bullets: [
          "One person in charge: a relative, a caretaker or a management company, with their duties in writing.",
          "A written agreement that says the home is yours and they look after it for you.",
          "For an apartment: the monthly contribution paid on time, every time.",
          "A registered power of attorney if someone has to sign papers for you.",
          "Bills and council rates paid from a Sri Lankan account you can see online.",
          "A repair fund, and checks before the big rains.",
          "Dated photos or a video call every month, and a visit when you can.",
        ],
      },
      {
        heading: "Five dates that matter while you are away",
        tone: "sage",
        body: "Sri Lankan law puts a clock on several things an owner abroad can miss. Here they are on one line, from 14 days to 10 years. Each one is explained further down.",
        widget: "abroad-clock",
      },
      {
        heading: "Who will look after the home?",
        tone: "gray",
        body: "Owners abroad usually choose one of four options. Pick one person or company to be in charge, even if others help.",
        bullets: [
          "A relative or friend: cheapest and most trusted, but favours run out. Agree what they do, how often they visit and what you pay for their time and travel.",
          "A live-in or visiting caretaker: keeps the house lived in and the garden under control. Best for a house or villa on its own land.",
          "A property management company: finds tenants, collects rent and arranges repairs for a fee. Ask for a written contract, a sample monthly report and references from other owners abroad.",
          "The building's own management: in an apartment, the Management Corporation looks after the common areas. You still need someone for the inside of your own unit.",
        ],
        widget: "care-picker",
        callout: "Still choosing what to buy? A [house, an apartment and land](/blog/land-apartment-or-house-in-sri-lanka) need very different care. An apartment in a managed building is usually the easiest to own from abroad. Thinking of building instead? Read [buy new or build your own](/blog/buy-new-or-build-your-own-home-in-sri-lanka).",
      },
      {
        heading: "How do you hire a caretaker and keep your land safe?",
        tone: "sage",
        image: { src: "https://media.lankanewhomes.com/projects/canterbury-golf-villas/gallery/canterbury-golf-villas_exterior-villas-street.jpg", alt: "The developer's render of a row of two-storey villas with gardens and parked cars along an internal road at Canterbury Golf Villas" },
        body: "An empty house attracts damp, termites and sometimes people. A caretaker solves that, but put the arrangement on paper, because Sri Lankan law can reward someone who holds land for long enough.",
        bullets: [
          "The ten-year rule: under section 3 of the Prescription Ordinance, a person who proves undisturbed and uninterrupted possession of land for ten years, by a title adverse to or independent of yours, can win a court case over it.",
          "Why paper helps: the same section says possession that comes with paying rent, or any other act that acknowledges someone else's right, does not count as that kind of possession. A signed caretaker agreement or lease that names you as the owner is that acknowledgment.",
          "Act quickly if pushed out: section 4 lets a person ousted from land bring a possessory action within one year of the ouster. If someone takes over your land, call your attorney at once.",
          "In the agreement: name, NIC number, duties, visits, pay, who pays the bills, that they hold the keys for you, and that they leave when you ask.",
          "Never let a caretaker hold the original deed. Keep it in a bank locker or with your attorney.",
          "Bare land needs care too: a fence, a board with your name and a regular visit, so no one can say it was abandoned.",
        ],
        callout: "Ask your attorney-at-law to draft or read the caretaker agreement. Read [before buying land in Sri Lanka](/blog/before-buying-land-in-sri-lanka) for how title is checked.",
      },
      {
        heading: "Own an apartment? Know what the Management Corporation does",
        tone: "cream",
        image: { src: "https://media.lankanewhomes.com/projects/canterbury-lexus/gallery/canterbury-lexus_exterior-palms.jpg", alt: "The developer's render of the Canterbury Lexus apartment blocks among palm trees beside the golf course in Piliyandala" },
        body: "When a condominium plan is registered, the owners of the units become a body called the Management Corporation (Apartment Ownership Law, section 20B). It runs the building for all owners, and you pay your share.",
        bullets: [
          "What it does: it must maintain the common areas and keep them in good repair, and, unless all owners resolve otherwise, insure the building to its replacement value against fire (section 20C).",
          "What you pay: it can levy a monthly contribution on every owner, in proportion to each unit's share (section 20C(2)(bb)). At a general meeting it decides the amounts and the interest on late payments (section 20H).",
          "If you do not pay: an unpaid contribution, 14 days after a written demand, becomes a first charge on your unit, and the Management Corporation has a power of sale as if it were a registered mortgagee (section 20J).",
          "So set up a standing payment from a Sri Lankan account, and give the Management Corporation an email address you read.",
          "Insure the inside yourself: the building policy covers the building. Ask an insurer about your contents and fittings.",
          "Ask for the minutes of the general meetings, so you know about big repairs and new charges early.",
        ],
        callout: "Before you buy, ask the developer what the monthly charge is and when the Management Corporation takes over. See [questions to ask a developer](/blog/questions-to-ask-before-buying-a-home-in-sri-lanka).",
      },
      {
        heading: "Should you rent it out?",
        tone: "gray",
        body: "Rent can cover the costs of owning, and a lived-in home suffers less from damp and damage. But a tenant is harder to move out than a caretaker, so decide carefully.",
        bullets: [
          "Long-term let: one tenant, a written lease, a deposit and a signed list of furniture and fittings with photos. Ask your attorney to draft it.",
          "The old Rent Act: the Rent Act, No. 7 of 1972 controls some lettings. A Rent (Repeal) Bill to end it was introduced in Parliament on 20 January 2026. Ask your attorney which rules apply on the day you sign.",
          "Short stays and holiday lets: Sri Lanka Tourism says every owner of a home stay unit, bungalow or rented house or apartment under its scheme shall get registered with it. Register before you list the home on a booking site.",
          "In an apartment, read the building's by-laws first: some limit short stays.",
          "Tax: rent from Sri Lanka is income. Ask a tax adviser in Sri Lanka and one where you live, because both countries may want to know about it.",
          "Who handles tenants: a management company or a relative must collect rent, answer calls and inspect the home. Agree this before the tenant moves in.",
        ],
        callout: "Thinking of a holiday home you can rent out between visits? Read [the best places to buy a holiday home](/blog/best-places-to-buy-a-holiday-home-in-sri-lanka) and our [investment property guide](/guides/investment-property).",
      },
      {
        heading: "Who pays the bills and signs the papers?",
        tone: "sage",
        body: "Electricity, water, council rates, the apartment contribution and the caretaker's pay all come due while you are away. Make them easy to pay and easy to check.",
        bullets: [
          "Keep a Sri Lankan bank account with online banking, and pay from it so every payment leaves a record.",
          "Pay the local council's rates on time, and keep the receipts with your deed copies. Unpaid rates cause trouble when you sell.",
          "Use standing orders or online payment for electricity and water, and keep the account numbers in one list.",
          "A power of attorney lets someone sign for you. One signed abroad must be executed before an Ambassador, High Commissioner, Diplomatic or Consular Officer, or a person authorised to attest it under that country's law (Powers of Attorney Ordinance, section 2).",
          "It must be registered with the Registrar General, within three months if signed outside Sri Lanka (section 3(1)(b)), and it lasts five years unless it says otherwise or is revoked (section 3C).",
          "Give the narrowest power that does the job. Managing a home does not need a power to sell it.",
        ],
        callout: "The full power of attorney rules are in our [guide to buying property from overseas](/blog/buy-property-in-sri-lanka-from-overseas).",
      },
      {
        heading: "How do you stay ahead of repairs?",
        tone: "cream",
        body: "Heat, humidity and heavy rain are hard on a closed house. Small jobs done on time are much cheaper than repairs found a year later.",
        bullets: [
          "Before the big rains (the south-west monsoon from May, and the October to November rains that run into the north-east monsoon): clear gutters and drains, check the roof and the flashing, and trim trees near the house. For the island as a whole, October to November is the rainiest period of the year.",
          "Damp and mould: ask for the windows to be opened, the fans run and the cupboards aired every week.",
          "Termites: ask for a check of doors, frames and roof timbers twice a year, and treat early.",
          "Water: run every tap, flush every toilet and check the tank and pump on each visit, so seals do not dry out.",
          "Power: switch off the main supply if no one is staying, or leave only what must run, such as the fridge and lights on a timer.",
          "Keep a repair fund in the Sri Lankan account, and agree a limit the caretaker can spend without asking you.",
        ],
        widget: "care-calendar",
        callout: "Buying new helps: ask about the defects period and the developer's warranty before you sign. A new home has fewer surprises in its first years.",
      },
      {
        heading: "How do you check it is all being done?",
        tone: "gray",
        body: "Trust, but check. Owners abroad who lose money usually stopped looking.",
        bullets: [
          "Ask for dated photos of every room, the roof and the garden each month, or a live video walk through.",
          "Ask for receipts for every bill and repair, and match them to your bank statement.",
          "Keep a second contact nearby, such as a neighbour or another relative, who can look in without warning.",
          "Visit at least once a year, and check the deed, the rates receipts and the meters yourself.",
          "Check the Land Registry folio for your land every few years with your attorney, so you see any deed you did not sign.",
        ],
        callout: "Planning to come home for good one day? Read [moving back to Sri Lanka after years abroad](/blog/moving-back-to-sri-lanka-after-years-abroad).",
      },
      {
        heading: "Homes that are ready to manage now",
        tone: "sage",
        body: "These completed developments are listed on LankaNewHomes in December 2026. A gated community or a managed building takes much of the day-to-day work off an owner abroad. The photos are the developers' images.",
        examples: [
          { name: "Canterbury Golf Villas, Piliyandala", href: "/projects/canterbury-golf-villas", src: "https://media.lankanewhomes.com/projects/canterbury-golf-villas/gallery/canterbury-golf-villas_exterior-villa-row.jpg", alt: "The developer's render of a row of villas at Canterbury Golf Villas in Piliyandala", note: "Completed gated villa community with a clubhouse and pool. From Rs. 55 million" },
          { name: "Canterbury Lexus, Piliyandala", href: "/projects/canterbury-lexus", src: "https://media.lankanewhomes.com/projects/canterbury-lexus/gallery/canterbury-lexus_exterior-golf-view.jpg", alt: "The developer's render of the Canterbury Lexus apartment blocks overlooking the golf course", note: "Completed apartments beside a golf course, with 24-hour security listed. From Rs. 47 million" },
          { name: "Barrington Towers, Dehiwala", href: "/projects/barrington-towers", src: "https://media.lankanewhomes.com/projects/barrington-towers/gallery/barrington-towers_exterior-day.jpg", alt: "The developer's render of the Barrington Towers apartment block near the sea in Dehiwala", note: "Completed apartments, 1 to 4 bedrooms, near the coast. From Rs. 23.1 million" },
        ],
        callout: "Compare areas in our [area guides](/neighborhoods), such as [Piliyandala](/neighborhoods/piliyandala) and [Dehiwala](/neighborhoods/dehiwala).",
      },
      {
        heading: "Your checklist before you fly back",
        tone: "cream",
        body: "Tick these off on your last visit. Your ticks are saved on this device.",
        widget: "flyback-checklist",
        callout: "Buying from abroad for the first time? Avoid the [10 mistakes Sri Lankans abroad make](/blog/mistakes-sri-lankans-abroad-make-buying-property-in-sri-lanka).",
      },
      {
        heading: "What should you do next?",
        tone: "gray",
        body: "Work in this order.",
        bullets: [
          "Decide who will be in charge of the home, and what they will be paid.",
          "Ask your attorney-at-law to draft the caretaker agreement or lease, and the power of attorney if you need one.",
          "Set up the bank account, the standing payments and the repair fund.",
          "Browse [new homes](/projects) and [land](/land) that are easy to own from abroad.",
        ],
      },
    ],
    sources: [
      { label: "Prescription Ordinance: sections 3 and 4 (consolidated text)", href: "https://www.srilankalaw.lk/prescription-ordinance/" },
      { label: "Apartment Ownership Law, No. 11 of 1973, as amended: sections 20B, 20C, 20H and 20J (consolidated text)", href: "https://www.srilankalaw.lk/apartment-ownership-law/" },
      { label: "Powers of Attorney Ordinance (consolidated 2024): sections 2, 3 and 3C", href: "https://lankalaw.net/wp-content/uploads/2025/03/Powers-of-Attorney-Consolidated-2024.pdf" },
      { label: "Registrar General's Department: registration of power of attorney", href: "https://rgd.gov.lk/web/index.php/en/services/document-land-registration/power-of-attorney/registration-of-power-of-attorney" },
      { label: "Sri Lanka Tourism: home stay units, bungalows, rented houses and rented apartments", href: "https://sltda.gov.lk/home-stay" },
      { label: "Law & Society Trust, Law Tracker January 2026: Rent (Repeal) Bill No. 6 of 2026", href: "https://lst.lk/wp-content/uploads/2026/03/Law-Tracker-Jan-english.pdf" },
      { label: "Department of Census and Statistics: Statistical Abstract 2024, chapter 1 (climate and rainfall seasons)", href: "https://www.statistics.gov.lk/abstract2024/chapter1" },
    ],
    cta: {
      heading: "Find a home that is easy to own from abroad.",
      body: "Browse new homes and land across Sri Lanka, and message us from wherever you are.",
      links: [
        { label: "Browse new homes", href: "/projects" },
        { label: "Browse land", href: "/land" },
      ],
      steps: ["Choose one person in charge", "Put it in writing", "Check every month"],
    },
  },
  // PUBLISHED 2026-12-22 (owner: "post it everywhere and groups", after the draft "do number 2"). Article 2 of the "Sri Lankans abroad" list.
  // Facts: UDA Law s 8J (srilankalaw.lk consolidation: permit valid one year, extensions up to two years if started), UDA Planning and Development
  // Regulations text on uda.gov.lk (regs 28(1), 82(1), 84), Coast Conservation Act s 14 and NBRO (as in article 5), Land Act and PoA Ordinance
  // (as in articles 1 and 9). Land and house prices: LankaNewHomes listings read 22 Dec 2026 (see buy-or-build-widgets.tsx).
  // Not stated on purpose: construction cost per square foot (no official 2026 figure found; the estimator asks for the reader's quote), stamp duty.
  "buy-new-or-build-your-own-home-in-sri-lanka": {
    slug: "buy-new-or-build-your-own-home-in-sri-lanka",
    path: "/blog/buy-new-or-build-your-own-home-in-sri-lanka",
    metaTitle: "Buy New or Build Your Own Home in Sri Lanka? (From Abroad)",
    metaDescription:
      "Living abroad and want a home in Sri Lanka? Compare buying a new home with building your own: time, approvals, land prices by district and a cost estimator.",
    title: "Buy New or Build Your Own in Sri Lanka? What Works Best When You Live Abroad",
    excerpt:
      "Building gives you the home you drew. Buying new gives you a home you can see. Here is how to choose from abroad, with land prices and a cost estimator.",
    category: "Buying guide",
    author: "LankaNewHomes",
    publishDate: "2026-12-22",
    readMinutes: 8,
    heroImage: "https://media.lankanewhomes.com/lands/lakefront-bolgoda/gallery/lakefront-bolgoda_photo-01.jpg",
    previewImage: "https://media.lankanewhomes.com/blog/buy-new-or-build-your-own-home-in-sri-lanka/preview.png",
    heroImageAlt: "Aerial photo of a green lakefront land plot beside Bolgoda Lake, with houses on the hill behind",
    intro:
      "Many Sri Lankans abroad dream of building the family home on their own land. Others want a new home that is ready, or nearly ready, without running a building site from another time zone. Both can work. The right choice depends on how soon you need the home, who you have on the ground, and how much your own design matters. This guide compares the three routes, sets out the approvals a self-build needs under the Urban Development Authority's rules, shows what land costs by district on LankaNewHomes, and lets you work out your own budget. It is general information, not legal advice.",
    sections: [
      {
        heading: "Quick answer",
        tone: "cream",
        body: "In short:",
        bullets: [
          "Need the home within a year, or nobody to watch a site? Buy a completed new home.",
          "Have a year or two? A new home bought before it is finished gives you choice without running the build.",
          "Have time, a trusted person on the ground and a design you love? Build your own.",
          "Building needs approval before any work starts, and a Certificate of Conformity before anyone moves in.",
          "Land alone, at the typical asking price, ranges from about Rs. 187,500 a perch in Kandy to Rs. 620,000 in Colombo on our listings.",
        ],
      },
      {
        heading: "Which route suits you?",
        tone: "sage",
        body: "Answer four questions to see your best fit. Nothing is saved or sent.",
        widget: "buy-build-picker",
      },
      {
        heading: "The three routes, step by step",
        tone: "gray",
        body: "Every route ends in the same place, a home with a clean title in your name. The difference is how many steps happen in Sri Lanka while you are abroad.",
        widget: "routes-compare",
      },
      {
        heading: "What buying new gets you",
        tone: "cream",
        image: { src: "https://media.lankanewhomes.com/projects/elemint-suites-gampaha/gallery/elemint-suites-gampaha_photo-2.jpg", alt: "The developer's render of a single-storey new house with a garden and a car porch at Elemint Suites in Gampaha" },
        body: "A developer has already bought the land, drawn the plans, got the approvals and hired the builders. You choose the finished product, or a unit on the plan.",
        bullets: [
          "A completed home: you see the real thing, so ask for the Certificate of Conformity. Under the UDA regulations, nobody may occupy a new development until the local authority issues one (regulation 82(1)).",
          "A home before it is finished: you choose early and pay by stages. Get the handover date, the stage payments and what happens if handover is late in the agreement, and pay only as you see progress.",
          "An apartment: check that the condominium plan is registered, because the owners become the Management Corporation only once it is (Apartment Ownership Law, section 20B).",
          "From abroad: a developer's sales office, video walk-throughs and a registered power of attorney make most of this possible without flying in for every step.",
        ],
        callout: "Read the [seven steps for buying from overseas](/blog/buy-property-in-sri-lanka-from-overseas) and the [questions to ask a developer](/blog/questions-to-ask-before-buying-a-home-in-sri-lanka).",
      },
      {
        heading: "What building your own involves",
        tone: "sage",
        image: { src: "https://media.lankanewhomes.com/lands/velasis-homagama/gallery/velasis-homagama_photo-01.jpg", alt: "A tarred entrance road lined with coconut palms leading into the Velasis land project in Homagama" },
        body: "Building puts you in charge of every step, and the law sets some fixed gates along the way.",
        bullets: [
          "The land first: your own attorney traces the title. With a foreign passport you cannot take a transfer of land, so read [buying land with a foreign passport](/blog/buying-land-in-sri-lanka-with-a-foreign-passport) before you start.",
          "Approval before work: the UDA regulations require prior approval from the relevant authority for any construction, alteration or renovation of a building (regulation 28(1)).",
          "The permit clock: under the Urban Development Authority Law, a permit is valid for one year. The Authority may extend it for up to two more years if the work has started but not finished for unforeseen reasons (section 8J(6)).",
          "Moving in: when the building is finished, you ask the relevant authority for a Certificate of Conformity in order to occupy it (regulation 84(1)). A certificate for part of the building does not remove the need for a full one later (regulation 84(2)).",
          "On the coast, building within 300 metres of the mean high water line needs a Coast Conservation permit (section 14 of the Act). On a slope, check the NBRO landslide hazard map and ask for its risk assessment.",
          "On site: someone you trust visits every week, checks the work against the drawings and sends dated photos. Pay the builder by stages against finished work, never far ahead.",
        ],
        callout: "Choosing a plot? Read [before buying land in Sri Lanka](/blog/before-buying-land-in-sri-lanka) and [how to avoid land fraud](/blog/how-to-avoid-land-fraud-in-sri-lanka), and compare [land, an apartment and a house](/blog/land-apartment-or-house-in-sri-lanka).",
      },
      {
        heading: "What does land cost?",
        tone: "gray",
        body: "If you build, the land comes first. Here is the typical asking price per perch in the six districts with the most land projects on LankaNewHomes.",
        widget: "land-price-chart",
        callout: "Prices within a district vary widely. In Colombo district our listings run from Rs. 65,000 to Rs. 6,950,000 a perch. Browse [all land for sale](/land).",
      },
      {
        heading: "Work out your own number",
        tone: "cream",
        body: "Pick a district, set the plot and house size, and add your builder's quote. The estimate adds a buffer you choose, and shows it next to a typical new house on LankaNewHomes.",
        widget: "build-cost-estimator",
      },
      {
        heading: "New homes and land to compare",
        tone: "sage",
        body: "Listed on LankaNewHomes in December 2026. The house images are the developers' renders.",
        examples: [
          { name: "Prime Villas, Dalugama", href: "/projects/prime-villas-dalugama", src: "https://media.lankanewhomes.com/projects/prime-villas-dalugama/gallery/prime-villas-dalugama_photo-3.jpg", alt: "The developer's render of the gated entrance and houses at Prime Villas in Dalugama", note: "New houses, now selling. From Rs. 65 million" },
          { name: "Elemint Suites, Gampaha", href: "/projects/elemint-suites-gampaha", src: "https://media.lankanewhomes.com/projects/elemint-suites-gampaha/gallery/elemint-suites-gampaha_photo-2.jpg", alt: "The developer's render of a single-storey house at Elemint Suites in Gampaha", note: "New houses, now selling. From Rs. 45 million" },
          { name: "Velasis, Homagama", href: "/land/velasis-homagama", src: "https://media.lankanewhomes.com/lands/velasis-homagama/gallery/velasis-homagama_photo-01.jpg", alt: "The palm-lined entrance road of the Velasis land project in Homagama", note: "Land to build on. From Rs. 495,000 a perch" },
          { name: "Lakefront Bolgoda", href: "/land/lakefront-bolgoda", src: "https://media.lankanewhomes.com/lands/lakefront-bolgoda/gallery/lakefront-bolgoda_photo-01.jpg", alt: "Aerial photo of the Lakefront Bolgoda land beside the lake", note: "Lakefront land. From Rs. 1,250,000 a perch" },
        ],
        callout: "Compare areas in our [area guides](/neighborhoods), such as [Homagama](/neighborhoods/homagama) and [Gampaha](/neighborhoods/gampaha).",
      },
      {
        heading: "Before you decide",
        tone: "gray",
        body: "Whichever route you take, check these.",
        bullets: [
          "Your status: citizen, dual citizen or foreign passport. It decides whether you can own land. See our [dual citizenship article](/blog/sri-lanka-dual-citizenship-new-rules-2026).",
          "Your own attorney-at-law, not the seller's or the builder's.",
          "A registered power of attorney, if someone signs for you.",
          "The Certificate of Conformity before anyone moves in.",
          "Payments by stages, from an account that leaves a record.",
          "Who will look after the home once it is done: read [managing your home from abroad](/blog/managing-your-sri-lanka-home-from-abroad).",
        ],
        callout: "Avoid the [10 mistakes Sri Lankans abroad make](/blog/mistakes-sri-lankans-abroad-make-buying-property-in-sri-lanka) when buying back home.",
      },
      {
        heading: "What should you do next?",
        tone: "cream",
        body: "Work in this order.",
        bullets: [
          "Use the picker above to choose your route.",
          "Buying: browse [new homes](/projects) and shortlist three. Building: browse [land](/land) and ask your attorney to check the title first.",
          "Get written quotes from at least two builders, or the full price list from the developer.",
          "Hire your own attorney before you pay a deposit.",
        ],
      },
    ],
    sources: [
      { label: "Urban Development Authority Law, No. 41 of 1978, as amended: section 8J (consolidated text)", href: "https://www.srilankalaw.lk/urban-development-authority-law/" },
      { label: "Urban Development Authority: Planning and Development Regulations (text on the UDA website): regulations 28, 82 and 84", href: "https://www.uda.gov.lk/attachments/act/mcK3c2YfvS.pdf" },
      { label: "Apartment Ownership Law, No. 11 of 1973, as amended: section 20B (consolidated text)", href: "https://www.srilankalaw.lk/apartment-ownership-law/" },
      { label: "Coast Conservation and Coastal Resource Management Act (consolidated 2024): section 14 and the definition of the Coastal Zone", href: "https://lankalaw.net/wp-content/uploads/2025/03/Coast-Conservation-Consolidated-2024.pdf" },
      { label: "National Building Research Organisation: landslide hazard maps and risk assessment for development", href: "https://nbri.gov.lk/" },
      { label: "Land (Restrictions on Alienation) Act, No. 38 of 2014, as amended (consolidated copy)", href: "https://lankalaw.net/wp-content/uploads/2025/03/Land-Restrictions-on-Alienation-Consolidated-2024.pdf" },
      { label: "LankaNewHomes land and new home listings, read 22 December 2026", href: "https://www.lankanewhomes.com/land" },
    ],
    cta: {
      heading: "Buy it ready, or build it your way.",
      body: "Browse new homes and land across Sri Lanka, and message us from wherever you are.",
      links: [
        { label: "Browse new homes", href: "/projects" },
        { label: "Browse land", href: "/land" },
      ],
      steps: ["Pick your route", "Check the title", "Pay by stages"],
    },
  },
  // PUBLISHED 2026-12-28 (owner: "How to buy land safely and avoid fraud post it social network and groups"). From the owner's keyword list.
  // Facts: News 1st 17 Mar 2019 (Registrar General: 40-50% of land deeds forged); RGD pages (online deed and extract copies, 5 working days, online.land.rgd.gov.lk;
  // title registration, offices list); Registration of Documents Ordinance s 7 (priority, fraud defeats it) and s 32 (caveats, affidavit + attorney certificate);
  // Registration of Title Act ss 37-39; Prevention of Frauds Ordinance s 2 (notarial deed). Not stated on purpose: fees, how long a caveat lasts, how many years to trace.
  "how-to-avoid-land-fraud-in-sri-lanka": {
    slug: "how-to-avoid-land-fraud-in-sri-lanka",
    path: "/blog/how-to-avoid-land-fraud-in-sri-lanka",
    metaTitle: "How to Avoid Land Fraud in Sri Lanka: Checks Before You Buy",
    metaDescription:
      "Forged deeds are common in Sri Lanka. Learn the warning signs, the title checks to do before you pay, and how owners abroad can protect their land.",
    title: "How to Buy Land in Sri Lanka Safely and Avoid Fraud",
    excerpt:
      "The Registrar General once said up to half of land deeds were forged. Here are the warning signs, the checks to do in order, and how to protect land you already own.",
    category: "Buying guide",
    author: "LankaNewHomes",
    publishDate: "2026-12-28",
    readMinutes: 7,
    previewImage: "https://media.lankanewhomes.com/blog/how-to-avoid-land-fraud-in-sri-lanka/preview.png",
    heroImage: "https://media.lankanewhomes.com/lands/greenova-berukatiya/gallery/greenova-berukatiya_photo-01.webp",
    heroImageAlt: "Land plots marked out with boundary posts at the Greenova land project in Berukatiya",
    intro:
      "Land is the biggest purchase many families ever make, and in Sri Lanka it is also a target for fraud. Forged deeds, fake sellers and sales of land the seller does not own all happen. The good news is that most fraud can be caught with checks you can do before you pay a single rupee, even from abroad. This guide shows the warning signs, the checks in the order to do them, the two land registration systems, and how to protect land you already own. It is general information, not legal advice.",
    sections: [
      {
        heading: "Quick answer",
        tone: "cream",
        body: "In short:",
        bullets: [
          "Hire your own attorney-at-law, never the seller's.",
          "Get certified extracts from the Land Registry and check every deed in the chain.",
          "Walk the boundaries with a licensed surveyor and the survey plan.",
          "Pay nothing in cash, and nothing before the checks are done.",
          "Register your deed quickly. If you own land and live abroad, ask your attorney about a caveat.",
        ],
      },
      {
        heading: "How common is land fraud?",
        tone: "gray",
        body: "In 2019 the Registrar General's Department said that almost 40 to 50 per cent of land deeds in Sri Lanka were forged documents. That figure is a few years old, but the message still holds: never trust a deed just because it looks official.",
        widget: "forged-deeds-stat",
      },
      {
        heading: "How land fraud usually works",
        tone: "sage",
        body: "The common tricks are simple, which is why they work.",
        bullets: [
          "A forged deed: someone makes a deed in the real owner's name, signs it, and sells the land to themselves or to a buyer.",
          "A fake seller: a person pretends to be the owner, often with a copied ID, and takes your deposit.",
          "A false power of attorney: someone claims to act for an owner who lives abroad.",
          "Selling twice: the same land is sold to two buyers, and the one who registers first usually wins.",
          "The wrong land: the deed is genuine, but the plot you are shown is not the one in the deed.",
        ],
        callout: "Owners who live abroad are a common target, because nobody is watching the land. See [managing your home from abroad](/blog/managing-your-sri-lanka-home-from-abroad).",
      },
      {
        heading: "Warning signs to watch for",
        tone: "cream",
        body: "Tick any that apply to the land you are looking at. Nothing is saved or sent.",
        widget: "red-flag-checker",
      },
      {
        heading: "The checks, in the right order",
        tone: "gray",
        body: "Do these before you pay any deposit. Your attorney can do most of them for you while you are abroad.",
        widget: "check-steps",
        callout: "The Registrar General's Department lets you request copies of deeds and extracts online, from the Land Registry office where the land is registered. It says the process takes 5 working days.",
      },
      {
        heading: "Deeds or title: which system is your land in?",
        tone: "sage",
        body: "Sri Lanka has two ways of recording who owns land. Most land is still in the older deeds system. Some is now in the title system, known as Bim Saviya, which is much harder to defraud.",
        widget: "deed-or-title",
      },
      {
        heading: "Signing and paying safely",
        tone: "cream",
        image: { src: "https://media.lankanewhomes.com/lands/viona-attidiya/gallery/viona-attidiya_photo-01.webp", alt: "A new tarred road running past marked land plots at the Viona land project in Attidiya" },
        body: "Once the checks are clean, the last steps matter just as much.",
        bullets: [
          "A sale of land is only valid in law if the deed is in writing, signed by every party and attested by a notary public (Prevention of Frauds Ordinance, section 2).",
          "Pay from a bank account, to the owner named on the deed, in stages your attorney agrees. Keep every receipt.",
          "Register the deed at the Land Registry quickly. Under the Registration of Documents Ordinance, an unregistered deed is void against a later buyer who registers first, unless that buyer used fraud (section 7).",
          "If someone signs for you, use a registered power of attorney, and give it only to a person you trust.",
        ],
      },
      {
        heading: "Already own land? Protect it",
        tone: "gray",
        body: "Fraud does not only happen to buyers. Owners, especially those abroad, can lose land to a forged sale.",
        bullets: [
          "Keep your original deeds in a safe place, and keep scanned copies abroad.",
          "Every year or two, ask your attorney for a fresh extract and check that no new deed has been registered against your land.",
          "Ask about a caveat. Under section 32 of the Registration of Documents Ordinance, a person with a right or interest in land can register a caveat, so they are notified when someone presents a deed affecting that land. It needs an affidavit and a certificate from an attorney-at-law.",
          "Keep the boundaries visible and visit, or send someone, regularly. Land that looks cared for is a harder target.",
          "Never hand over original deeds or a general power of attorney to anyone you would not trust with the land itself.",
        ],
        callout: "Read [before buying land in Sri Lanka](/blog/before-buying-land-in-sri-lanka) for zoning, access and drainage checks, and [buying land with a foreign passport](/blog/buying-land-in-sri-lanka-with-a-foreign-passport) if you are no longer a citizen.",
      },
      {
        heading: "Land listed on LankaNewHomes",
        tone: "sage",
        body: "Land projects listed in December 2026. Do every check in this guide, whoever the seller is.",
        examples: [
          { name: "Greenova, Berukatiya", href: "/land/greenova-berukatiya", src: "https://media.lankanewhomes.com/lands/greenova-berukatiya/gallery/greenova-berukatiya_photo-01.webp", alt: "Marked plots with boundary posts at Greenova in Berukatiya", note: "Plots marked out. From Rs. 585,000 a perch" },
          { name: "Viona, Attidiya", href: "/land/viona-attidiya", src: "https://media.lankanewhomes.com/lands/viona-attidiya/gallery/viona-attidiya_photo-01.webp", alt: "Tarred road and marked plots at Viona in Attidiya", note: "Road and plots ready. From Rs. 3,850,000 a perch" },
          { name: "The Few, Nawala", href: "/land/the-few-nawala", src: "https://media.lankanewhomes.com/lands/the-few-nawala/gallery/the-few-nawala_photo-01.webp", alt: "Numbered plot signs along a new road at The Few in Nawala", note: "Numbered plots. From Rs. 6,950,000 a perch" },
        ],
        callout: "Browse [all land for sale](/land), or read our [guide to buying land in Sri Lanka](/guides/buy-land-in-sri-lanka).",
      },
      {
        heading: "What should you do next?",
        tone: "cream",
        body: "Work in this order.",
        bullets: [
          "Choose your own attorney-at-law before you look at land seriously.",
          "Shortlist land, and ask each seller for the deed, the survey plan and their ID.",
          "Let your attorney get the extracts and check the chain, and a surveyor check the boundaries.",
          "Pay and sign only when both say it is clean, then register the deed straight away.",
        ],
      },
    ],
    sources: [
      { label: "News 1st, 17 March 2019: 50% of land deeds in Sri Lanka forged, Registrar General", href: "https://www.newsfirst.lk/2019/03/17/50-of-land-deeds-in-sri-lanka-forged-registrar-general/" },
      { label: "Registrar General's Department: request deed and extract copies online", href: "https://rgd.gov.lk/web/index.php/en/e-services/e-bmd/request-deed-and-extract-copies-via-online-platform" },
      { label: "Registrar General's Department: title registration (Bim Saviya)", href: "https://rgd.gov.lk/web/index.php/en/services/document-land-registration/title/title-registration" },
      { label: "Registration of Documents Ordinance: sections 7 and 32 (consolidated text)", href: "https://www.srilankalaw.lk/registration-of-documents-ordinance/" },
      { label: "Registration of Title Act, No. 21 of 1998: sections 37 to 39 (consolidated text)", href: "https://www.srilankalaw.lk/registration-of-title-act/" },
      { label: "Prevention of Frauds Ordinance: section 2 (consolidated text)", href: "https://www.srilankalaw.lk/prevention-of-frauds-ordinance/" },
    ],
    cta: {
      heading: "Find land, then check it properly.",
      body: "Browse land across Sri Lanka and message the seller from wherever you are.",
      links: [
        { label: "Browse land", href: "/land" },
        { label: "Land buying guide", href: "/guides/buy-land-in-sri-lanka" },
      ],
      steps: ["Own attorney", "Check the extracts", "Register fast"],
    },
  },
  // DRAFT 2026-12-28 (owner: "create some"; article 4 of the "Sri Lankans abroad" list, the last one unwritten). Hidden draft until the owner says publish.
  // Facts: Statistical Abstract 2024 ch.1 seasons (as articles 5 and 6); Sri Lanka Tourism home stay registration (as articles 5 and 6);
  // Land (Restrictions on Alienation) Act s 3(1)(b) condominium exemption by inward remittance (as article 9). Prices: our listings 28 Dec 2026
  // (see second-home-widgets.tsx). Not stated on purpose: running costs, hotel rates, rental yields, tax on rent (no checked source).
  "is-a-second-home-in-sri-lanka-worth-it": {
    slug: "is-a-second-home-in-sri-lanka-worth-it",
    path: "/blog/is-a-second-home-in-sri-lanka-worth-it",
    metaTitle: "Is a Second Home in Sri Lanka Worth It? (For Sri Lankans Abroad)",
    metaDescription:
      "Spend every summer in Sri Lanka? Work out whether owning a second home beats renting, which coast suits your visiting month, and what new holiday homes cost.",
    title: "Spend Every Summer in Sri Lanka: Is Owning a Second Home Worth It?",
    excerpt:
      "If you come back every year, a home of your own is tempting. Here is how to tell whether it is worth it, with a season picker, real prices and an own-or-stay calculator.",
    category: "Buying guide",
    author: "LankaNewHomes",
    publishDate: "2026-12-28",
    readMinutes: 7,
    draft: true,
    heroImage: "https://media.lankanewhomes.com/projects/mira-weligama/gallery/mira-weligama_exterior-beach-lagoon.jpg",
    heroImageAlt: "The developer's image of the MIRA Weligama building beside the beach and lagoon in Weligama",
    intro:
      "Many Sri Lankans abroad come back every year: for the school holidays, for a family wedding, or simply to be home for a few weeks. After a few years of hotels, rented villas and spare rooms, a home of your own starts to look sensible. Sometimes it is. Sometimes it is a house that sits empty for 46 weeks a year. This guide helps you decide, with the questions to ask, which side of the island suits the month you visit, what new holiday homes cost on LankaNewHomes, and a calculator for your own numbers.",
    sections: [
      {
        heading: "Quick answer",
        tone: "cream",
        body: "A second home is usually worth it when:",
        bullets: [
          "You come every year, for several weeks, and expect to keep coming.",
          "Someone you trust can look after it for the rest of the year, or a managed building does.",
          "You buy where the weather is good in the month you visit.",
          "You would also enjoy it, or rent it out legally, while you are away.",
          "It is not worth it if you visit for one week, in different places each time, or nobody can look after it.",
        ],
      },
      {
        heading: "Is it worth it for you?",
        tone: "sage",
        body: "Be honest about five things before you look at a single listing.",
        bullets: [
          "How often you really come: count the last five years, not the plan.",
          "Where you stay: if you always stay with family in your hometown, a beach flat may sit empty.",
          "Who looks after it: an empty home needs someone to air it, pay the bills and check the roof. See [managing your home from abroad](/blog/managing-your-sri-lanka-home-from-abroad).",
          "Whether you will rent it out: a holiday let earns money, but needs a manager and registration.",
          "Your status: with a foreign passport, you usually cannot buy land, but you can buy an apartment in a registered condominium if the whole price is sent from abroad before the deed is signed. See [buying land with a foreign passport](/blog/buying-land-in-sri-lanka-with-a-foreign-passport).",
        ],
      },
      {
        heading: "Which coast suits the month you visit?",
        tone: "gray",
        body: "Sri Lanka has two monsoons, so one side of the island is usually drier while the other is wet. If you always visit in July or August, a home on the south-west coast will often see rain on your holiday. Pick your month.",
        widget: "visit-season-picker",
        callout: "Compare beach, hills and hometown in [the best places to buy a holiday home](/blog/best-places-to-buy-a-holiday-home-in-sri-lanka).",
      },
      {
        heading: "What does a new holiday home cost?",
        tone: "cream",
        body: "Here is the typical starting price of new homes still selling in three popular areas on LankaNewHomes, with Colombo for comparison.",
        widget: "holiday-price-chart",
      },
      {
        heading: "Own or stay? Run your numbers",
        tone: "sage",
        body: "Owning means paying to run the home all year. Staying elsewhere means paying only for the weeks you are there. Type in your own numbers to compare. Nothing is saved or sent.",
        widget: "own-or-stay-calculator",
      },
      {
        heading: "Renting it out while you are away",
        tone: "gray",
        image: { src: "https://media.lankanewhomes.com/projects/crystal-sands-sky-villas/gallery/crystal-sands-sky-villas_suite-living-room-ocean-view.jpg", alt: "The developer's image of a living room with an ocean view at Crystal Sands Sky Villas in Hikkaduwa" },
        body: "Rent can cover some or all of the running cost, but plan it before you buy.",
        bullets: [
          "Registration: Sri Lanka Tourism says every owner of a home stay unit, bungalow or rented house or apartment under its scheme shall get registered with it. Register before you list the home on a booking site.",
          "A manager: someone must check guests in, clean and fix things. Many serviced apartments and hotel residencies offer this. Ask what they charge and how they report to you.",
          "Your own weeks: agree the weeks you keep for yourself, usually the busy season, so you are not renting it out exactly when you want it.",
          "Tax: ask an accountant about tax on rent, in Sri Lanka and where you live.",
        ],
      },
      {
        heading: "Easier ways to own a holiday home",
        tone: "cream",
        body: "If a whole house feels like too much to look after, these options make ownership from abroad simpler.",
        bullets: [
          "An apartment in a managed building: security, a pool and maintenance are handled, and you lock the door when you leave.",
          "A serviced apartment or hotel residency: the operator can rent it out for you when you are away.",
          "A home near your family: someone you trust is already nearby, and you will use it more.",
          "Buy before it is finished: you pay by stages. Read [buy new or build your own](/blog/buy-new-or-build-your-own-home-in-sri-lanka).",
        ],
      },
      {
        heading: "Holiday homes to compare",
        tone: "sage",
        body: "Listed on LankaNewHomes in December 2026. The images are the developers' own.",
        examples: [
          { name: "ICON X, Hikkaduwa", href: "/projects/icon-x-hikkaduwa", src: "https://media.lankanewhomes.com/projects/icon-x-hikkaduwa/gallery/icon-x-hikkaduwa_aerial-view-of-icon-x-on-the-hikkaduwa-coast.jpg", alt: "Aerial view of the ICON X building on the Hikkaduwa coast", note: "Apartments on the south coast. From Rs. 33 million" },
          { name: "Crystal Sands Sky Villas, Hikkaduwa", href: "/projects/crystal-sands-sky-villas", src: "https://media.lankanewhomes.com/projects/crystal-sands-sky-villas/gallery/crystal-sands-sky-villas_building-facade-rooftop-above-beach.jpg", alt: "The Crystal Sands Sky Villas building and rooftop above the beach in Hikkaduwa", note: "Serviced apartments by the beach. From Rs. 66.1 million" },
          { name: "Bayfonte Marina, Negombo", href: "/projects/bayfonte-marina", src: "https://media.lankanewhomes.com/projects/bayfonte-marina/gallery/bayfonte-marina_exterior-lagoon-dusk.jpg", alt: "The Bayfonte Marina buildings beside the lagoon in Negombo at dusk", note: "Near the airport, under construction. From Rs. 54 million" },
        ],
        callout: "Browse [all new homes](/projects), or the area guides for [Hikkaduwa](/neighborhoods/hikkaduwa) and [Negombo](/neighborhoods/negombo).",
      },
      {
        heading: "What should you do next?",
        tone: "cream",
        body: "Work in this order.",
        bullets: [
          "Count your visits for the last five years, and note the months.",
          "Use the season picker to choose the coast, then shortlist three homes.",
          "Ask each seller for the yearly running cost, in writing, and run the calculator.",
          "Decide who will look after it, then hire your own attorney before any deposit. Read [the seven steps to buy from overseas](/blog/buy-property-in-sri-lanka-from-overseas).",
        ],
      },
    ],
    sources: [
      { label: "Department of Census and Statistics: Statistical Abstract 2024, chapter 1 (climate and rainfall seasons)", href: "https://www.statistics.gov.lk/abstract2024/chapter1" },
      { label: "Sri Lanka Tourism: home stay units, bungalows, rented houses and rented apartments", href: "https://sltda.gov.lk/home-stay" },
      { label: "Land (Restrictions on Alienation) Act, No. 38 of 2014, as amended (consolidated copy)", href: "https://lankalaw.net/wp-content/uploads/2025/03/Land-Restrictions-on-Alienation-Consolidated-2024.pdf" },
      { label: "LankaNewHomes new home listings, read 28 December 2026", href: "https://www.lankanewhomes.com/projects" },
    ],
    cta: {
      heading: "Your own place for every visit home.",
      body: "Browse new holiday homes across Sri Lanka and message us from wherever you are.",
      links: [
        { label: "Browse new homes", href: "/projects" },
        { label: "Holiday home areas", href: "/blog/best-places-to-buy-a-holiday-home-in-sri-lanka" },
      ],
      steps: ["Count your visits", "Pick the coast", "Run the numbers"],
    },
  },
  // DRAFT 2026-12-28 (owner keyword list: "Why is Wattala so Popular?"; "create some"). Hidden draft until the owner says publish.
  // Facts: Wikipedia (9 km north-east of Colombo on the A3; 2012 census religion of the DS division), Department of Census and Statistics
  // census 2001/2012/2024 by DS division (via citypopulation.de), our Wattala area page (expressway interchanges, St. Anne's 1872, Hamilton Canal),
  // our postal code data (11300 and 11104), our listings (Dec 2026). Not stated on purpose: travel times, flood history, school rankings.
  "why-is-wattala-so-popular": {
    slug: "why-is-wattala-so-popular",
    path: "/blog/why-is-wattala-so-popular",
    metaTitle: "Why Is Wattala So Popular? Living and Buying in Wattala",
    metaDescription:
      "Wattala sits between Colombo and the airport, with the expressway on its doorstep. See its census growth, land prices and new homes, and whether it suits you.",
    title: "Why Is Wattala So Popular? What Buyers Should Know",
    excerpt:
      "Between Colombo and the airport, with two expressway interchanges close by, Wattala has long been a favourite. Here is why, with census figures and land prices.",
    category: "Area guide",
    author: "LankaNewHomes",
    publishDate: "2026-12-28",
    readMinutes: 6,
    draft: true,
    heroImage: "https://media.lankanewhomes.com/lands/cazelle-wattala/gallery/cazelle-wattala_photo-02.jpg",
    heroImageAlt: "Aerial view of the Cazelle land plots in Wattala beside a main road, with houses all around",
    intro:
      "Ask a family in Colombo where they would buy if the city were too expensive, and Wattala often comes up. It sits just north of the Kelani River, on the main road to Negombo, between Colombo and the international airport. This guide explains why it is popular, what has happened to its population over three censuses, what land costs, and who it suits best.",
    sections: [
      {
        heading: "Quick answer",
        tone: "cream",
        body: "Wattala is popular because:",
        bullets: [
          "It is close to Colombo: about 9 km north-east, on the A3 road to Negombo.",
          "It sits between the city and the airport, with expressway interchanges at Peliyagoda and Kerawalapitiya.",
          "Its population kept growing: 160,127 people in 2001, 175,525 in 2012 and 182,505 in 2024.",
          "It is a mixed, long-settled community with churches, temples, mosques and established schools.",
          "Land is usually cheaper than in Colombo itself, though plots close to main roads can cost much more.",
        ],
      },
      {
        heading: "Between Colombo and the airport",
        tone: "sage",
        body: "Location is the biggest reason. Wattala is on the A3, the old main road from Colombo to Negombo. The Colombo to Katunayake Expressway starts at the New Kelani Bridge, has an interchange at Peliyagoda, and another at Kerawalapitiya, in a suburb of Wattala. For families who fly often, or work in Colombo but want more space, that is a strong mix.",
        widget: "wattala-route",
        callout: "See the [Wattala area guide](/neighborhoods/wattala) for schools, hospitals and landmarks, and the [Wattala postal codes](/postal-codes/gampaha/wattala), 11300 and 11104.",
      },
      {
        heading: "A growing, mixed community",
        tone: "gray",
        image: { src: "https://media.lankanewhomes.com/neighborhoods/wattala/wattala_hero_hamilton-bridge-hendala.jpg", alt: "Sunset over the Hamilton Canal from the bridge at Hendala, in the Wattala area", credit: "Photo: Imaz Hameed, CC BY-SA 4.0 via Wikimedia Commons" },
        body: "Wattala is in Gampaha District, in the Western Province. The Wattala Divisional Secretariat division has grown at every census. It is also a mixed community. In the 2012 census, Roman Catholics were the largest group in the division at about 45 per cent, followed by Buddhists at about 30 per cent, Hindus at about 13 per cent and Muslims at about 6.5 per cent.",
        bullets: [
          "St. Anne's Church, Wattala, founded in 1872, is one of the best-known landmarks.",
          "Long-established schools include St. Anthony's College, Wattala.",
          "The Hamilton Canal runs through the area, from Hekitta.",
          "Hemas Hospital, Wattala, is in the town.",
        ],
      },
      {
        heading: "How Wattala's population has changed",
        tone: "cream",
        body: "Here are the census figures for the Wattala division, and how its growth since 2012 compares with its neighbours.",
        widget: "wattala-population",
      },
      {
        heading: "What does land cost in Wattala?",
        tone: "sage",
        body: "Land prices in Wattala vary a lot with the road and the plot. Here are the two Wattala land projects on LankaNewHomes, next to the typical price in Gampaha and Colombo districts.",
        widget: "wattala-land-prices",
        callout: "Low-lying land near rivers and canals needs extra checks for drainage and flooding. Read [before buying land in Sri Lanka](/blog/before-buying-land-in-sri-lanka) and [how to avoid land fraud](/blog/how-to-avoid-land-fraud-in-sri-lanka).",
      },
      {
        heading: "Who is Wattala best for?",
        tone: "gray",
        body: "Wattala suits some buyers better than others.",
        bullets: [
          "Families who work in Colombo but want more space for the money.",
          "People who fly often, or who live abroad and visit: the airport is on the same side of the city.",
          "Buyers who want a long-settled area with schools, churches and temples already in place.",
          "Less suited to: buyers who want quiet countryside, or a beach on the doorstep. For those, look further north towards Negombo, or inland.",
        ],
      },
      {
        heading: "New homes and land in Wattala",
        tone: "cream",
        body: "Listed on LankaNewHomes in December 2026.",
        examples: [
          { name: "Blue Meridian Villa, Wattala", href: "/projects/blue-meridian-villa-wattala", src: "https://media.lankanewhomes.com/projects/blue-meridian-villa-wattala/gallery/blue-meridian-villa-wattala_villa-exterior.jpg", alt: "A single-storey villa with a pale green front and a garden at Blue Meridian Villa in Wattala", note: "New villas, now selling. From Rs. 26 million" },
          { name: "Cazelle, Wattala", href: "/land/cazelle-wattala", src: "https://media.lankanewhomes.com/lands/cazelle-wattala/gallery/cazelle-wattala_photo-01.jpg", alt: "The paved entrance road of the Cazelle land project in Wattala", note: "Land plots. From Rs. 1,850,000 a perch" },
        ],
        callout: "Compare nearby areas: [Ja-Ela](/neighborhoods/ja-ela), [Kelaniya](/neighborhoods/kelaniya), [Negombo](/neighborhoods/negombo) and [Gampaha](/neighborhoods/gampaha).",
      },
      {
        heading: "What should you do next?",
        tone: "sage",
        body: "Work in this order.",
        bullets: [
          "Decide what matters most: the drive to Colombo, the airport, schools, or land size.",
          "Visit in the rainy season and drive the roads at rush hour.",
          "Shortlist homes or land in [Wattala](/neighborhoods/wattala) and nearby, and compare prices per perch.",
          "Hire your own attorney to check the title before you pay anything.",
        ],
      },
    ],
    sources: [
      { label: "Department of Census and Statistics: censuses of 2001, 2012 and 2024 by Divisional Secretariat division, Gampaha District (tabulated by City Population)", href: "https://citypopulation.de/en/srilanka/admin/12__gampaha/" },
      { label: "Wikipedia: Wattala (location and 2012 census religion figures)", href: "https://en.wikipedia.org/wiki/Wattala" },
      { label: "LankaNewHomes: Wattala area guide", href: "https://www.lankanewhomes.com/neighborhoods/wattala" },
      { label: "LankaNewHomes land and new home listings, December 2026", href: "https://www.lankanewhomes.com/land" },
    ],
    cta: {
      heading: "Close to the city, close to the airport.",
      body: "Browse new homes and land in Wattala and nearby, and message the seller from wherever you are.",
      links: [
        { label: "Wattala area guide", href: "/neighborhoods/wattala" },
        { label: "Browse land", href: "/land" },
      ],
      steps: ["Pick what matters", "Visit in the rain", "Check the title"],
    },
  },
};

export function buildBlogMetadata(post: BlogPost): Metadata {
  return withSocial(
    {
      title: post.metaTitle,
      description: clipDescription(post.metaDescription), // about 155 characters (site audit 2026-12-15)
      alternates: { canonical: post.path },
      ...(post.draft ? { robots: { index: false, follow: false } } : {}),
    },
    { type: "article", image: post.previewImage ?? post.heroImage, imageAlt: post.metaTitle },
  );
}

export function formatBlogDate(iso: string): string {
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" });
}
