# Featured placements (paid) — branch `feature/featured-placements`

PREVIEW ONLY until launch. Nothing here is live, nothing in the database has been changed.

## What it is
A paid package belongs to the **developer** (tier, start, end, number of project slots). The developer picks which of their projects fill the slots and may swap them until the end date. Add-ons (hero slide, announcement bar, Developer of the Month, new launch, city tile, sponsored article, social post, reel, newsletter) are separate bookings with a creative (image, headline, CTA link).

## Where things live
| Thing | File |
|---|---|
| All prices, tier perks, discounts, contact details (edit here) | `src/lib/featured/config.ts` |
| Selection rules (tier order, fair rotation, same place/type, max 3 pinned, competitor-free) + tests | `src/lib/featured/engine.ts`, `engine.test.ts` |
| Reading packages/bookings (demo or database) | `src/lib/featured/store.ts` |
| **DEMO flag + demo data** (remove before launch) | `src/lib/featured/demo.ts` (`FEATURED_DEMO`) |
| The slot component `<FeaturedSlot placement="…" context={…} />` | `src/components/featured/featured-slot.tsx` |
| Featured card, GA4 tracking (`featured_impression`, `featured_click`) | `featured-card.tsx`, `featured-track.tsx` |
| Hero slides (max 3; reuses `hero_ads` outside the demo) | `src/lib/featured/hero.ts` |
| Dashboard (assign package, pick projects, add-ons, creative upload, report) | `/dashboard/featured`, `/dashboard/featured/addons`, `/dashboard/featured/report` |
| Pricing page (noindex, not in the nav) | `/advertise` |
| Migration (WRITTEN, NOT RUN) | `supabase/migrations/20261121120000_featured_placements.sql` |

## Placements wired in
Homepage: hero (3), Featured Projects carousel, New Launches, Developer of the Month, logo bar, city tiles. Results pages (every `ProjectListingShell` page): pinned top 3, sponsored card after every 6th result, premium map pin, banner, "no results" fallback. Project pages: Similar and Nearby. Thank-you page `/thank-you?project=<slug>` and the enquiry/brochure dialog. `/developers`, `/construction-companies`, `/land`. Guides: cards inside and at the end, `/guides/developer-spotlight/<developer>` article template. Site-wide: announcement bar, Projects menu card, search autocomplete, "Recommended for you" on `/account/saved`.

## Before launch
1. Set `FEATURED_DEMO = false` in `src/lib/featured/demo.ts` (this also lifts the site-wide noindex: header, robots.txt, meta tag).
2. Review and run the migration by hand. Until then every slot renders nothing.
3. Book real packages in `/dashboard/featured`.
4. Decide whether `/advertise` should be indexed and linked.

## Rules implemented
Only projects matching the page's place/type; order elite → premium → featured, fair rotation inside a tier (hourly); max 3 pinned per page; organic order untouched; "Featured" label on project cards, "Sponsored" on banners/articles; empty slot renders nothing; server-rendered with fixed sizes.

## Switches (LIVE since 2026-11-21, owner: "make it live")

The migration is applied and real paid placements are ON by default (`src/lib/featured/demo.ts`). A slot with no booking renders
nothing, and the homepage hero is unchanged until a hero slide or Elite package is booked.

| Variable (build time) | Effect |
|---|---|
| none (live today) | Featured ON: slots read `featured_packages` / `featured_addons`, events go to `featured_events`, dashboard menu item shown. `/advertise` is 404 (preview only). |
| `NEXT_PUBLIC_FEATURED_ENABLED=0` | Kill switch: every slot off again, no reads of the `featured_*` tables. |
| `NEXT_PUBLIC_ADVERTISE_PUBLIC=1` | Publishes the `/advertise` pricing page (owner, 2026-11-21: keep it preview-only for now). |
| `NEXT_PUBLIC_FEATURED_DEMO=1` | Preview only: demo data in every slot, whole site noindex, saving disabled, `/advertise` visible. Build with this, then `wrangler versions upload --preview-alias featured-placements`. Never set it on the live build. |

First live package: Maison Ceylon, Elite (upgraded from Premium on 2026-11-22), all 4 projects, free test 2026-11-21 to 2026-12-21 (`scripts/featured-assign-maison-ceylon.ts`).
Results: `/dashboard/featured/report`.

The header mega menu shows at most 2 paid Featured project tiles (orange Featured badge), then tops up with the normal tiles.

## /advertise layout (redesign 2026-11-22)

Dark split hero, then contained boxes in this order: packages (months switch 1/3/6/12 and a Founding Partner tick box that re-price the
three cards; `src/components/featured/advertise-packages.tsx`), compare table "Where your project appears" (built from
`PLACEMENT_MIN_TIER`), add-ons as two price lists ("On the site", "Content and social"), pay per lead, three numbered steps, FAQ, dark
closing contact box. All numbers still come from `src/lib/featured/config.ts`. Styles: `.adv-*` in `featured.css`.

## Featured cards in the phone search pop-up (2026-11-26)

Placement `search-autocomplete` (Premium and Elite, unchanged tier). `/api/search/suggest` now also returns `featured`: up to 4 paid
projects whose name, place, type or developer matches what was typed, best tier first with the usual fair rotation. On phones the
search pop-up (header search icon: `mobile-search-overlay.tsx`; home hero: `home-client.tsx`) shows them as one swipeable row of photo
cards above the suggestions (`SearchFeaturedStrip` in `src/components/featured/search-featured.tsx`, styles `.fp-search*`): cream box,
heading "Featured projects", photo, orange Featured badge, name, place. One match fills the width. Nothing typed or no match: no box.
The plain "Sponsored" row is dropped from the phone list when cards show; desktop keeps the single Sponsored row. Each card counts one
view (half on screen) and its clicks under `search-autocomplete`; the phone pop-up did not count either before this date.

## Featured cards before typing, and on desktop (2026-11-26)

Owner: "before even I type something, the featured listing should be there", on click, pointer or touch. As soon as a search opens
(phone pop-up, header search box, home page search box) the "Featured projects" box shows with nothing typed: `/api/search/suggest?q=`
returns the default cards (every `search-autocomplete` project, best tier first, hourly fair rotation, up to 4), loaded once per page
by `useDefaultFeatured` and kept five minutes. From the second letter on, only the matching ones show (no match: no box). Desktop
drop-downs use `layout="grid"`: the first two cards side by side above the quick links or the suggestions (`.fp-search--grid`), and
the plain "Sponsored" row is dropped whenever cards show. The phone keeps the swipeable row of up to 4.

## Getting Featured noticed and clicked (2026-11-29)

Numbers for 23 to 29 Nov: top of results 114 views / 9 clicks; homepage hero 99 / 0; homepage row 34 / 0; inline card 33 / 0.
Owner: "do all 1-6" of the list that followed.

- **Selling line on Featured cards.** `sellingLine(project)` in `engine.ts` = the listing's own first highlight, cut at a word; a
  listing with no highlights gets no line (nothing is invented). Shown under the price on Featured listing cards
  (`featured.line` on `ListingGridCard`, `.listing-grid-card-hook`: 2 lines, thin orange bar on the left) for the pinned, inline and
  slot cards, and on the search bar cards together with the price ("From Rs. …", same wording as listing cards).
  To give a listing a line, add a highlight to the project; the first one is used.
- **Homepage hero slide.** A paid project slide now carries a caption over a dark fade at the bottom of the photo: project name,
  place, price and the selling line (`place` / `price` / `line` on `HeroSlide`, `.fp-hero-caption`), and the "View project" pill is
  solid orange (`.fp-hero-button`). Unpaid slides are unchanged.
- **Pinned on pages that list the project.** `SlotContext.includeSlugs`: a featured project the page lists itself is always eligible
  for the top spots there, even when the page's main place or type differs (`listing-shell.tsx` passes the page's own slugs). Fixes
  `/projects/luxury`, which listed three Maison Ceylon villas but pinned none. Villas, Beachfront, Galle and Luxury houses already pinned.
- **Homepage row.** Already the first section under the hero (`featuredSlots.afterStats`); not moved.
- **Enquiry credit.** `recordFeaturedLead({ projectSlug, developerSlug })`: WhatsApp enquiries now count (they never did; the first
  Maison Ceylon enquiry, Villa Senehasa on 27 Nov by WhatsApp two minutes after a pinned click, was not credited). The click is
  remembered in the tab and, for 24 hours, in the browser. An enquiry is credited only when it is for the clicked project or the same
  developer (before, any later enquiry on any listing was). Past enquiries are not back-filled.
- **Social and newsletter (Elite perks).** Reels for Villa Samagi and Villa Sahana went out on Instagram, TikTok and Facebook on
  26 Nov (`scripts/featured-social-check.ts` lists a developer's logged posts). The weekly newsletter has no Featured slot yet and
  the owner skipped the 23 Nov issue, so no newsletter feature has been sent.
- Known oddity, left alone: pages with no clear main place or type (for example houses in Kandy, apartments in Rajagiriya) pin any
  Premium or Elite project, so the south coast villas show there too.

## Website link add-on (2026-11-26)

Owner: a developer who wants their own website on the Featured search cards pays extra, as an add-on. Add-on type `website-link`
("Website link in search", Rs 10,000 per month in `config.ts`, price confirmed by the owner 2026-11-26). Booked by an admin in
`/dashboard/featured/addons`: developer, dates, the website (https://…) in the CTA link box; Project on (none) covers all the
developer's Featured projects, a chosen project covers that one only (`websiteLinkFor` in `engine.ts`, tested). The card then shows a
thin "Visit <domain>" row under the photo (new tab, `rel="sponsored noopener"`); it only appears on cards the developer already has
through a Premium or Elite package. A tap counts as a click of `search-autocomplete` plus the GA4 event `featured_website_click`.
Database: `featured_addons.type` accepts `website-link` (migration `20261126120000_featured_addons_website_link.sql`, applied
2026-11-26; `scripts/featured-addons-type-check.ts` reads the rule back). Phone search cards only; the desktop row has no website link.

## Internal traffic is not counted (2026-11-22)

Featured views, clicks and leads from the owner's own devices are never recorded: `featured-track.tsx` skips the beacon when
`isInternalBrowser()` is true, and `/api/featured/track` checks `isInternalRequest()` again on the server (opt-out cookie
`lnh_internal=1`, CMS login cookie, `INTERNAL_IPS`, bots). GA4 `featured_*` events were already skipped by `trackEvent`. Rows recorded
before this date may include internal visits; they cannot be told apart afterwards.

## Social icons are an Elite perk (owner, 2026-12-09: "social media icons can be in for the most expensive featured package only. whatsapp button and request info button can be there for free")
Owner: "if someone pays they are allowed to have social media links in their listings", then "make it hidden"; goal: buyers stay on the site and become leads. A listing's contact card (project, land, plot, floor-plan pages) shows the developer's Facebook / Instagram / TikTok / YouTube icons only while the developer has an active Elite package. Everyone gets the WhatsApp and Request info buttons free (developer pages too). The saved links are not deleted. Code: `withPaidSocialLinks` in `src/lib/featured/store.ts`, `hasSocialIconsPerk` / `onlyWhatsApp` in `engine.ts`. Developer profile pages are unchanged. Listed in the Elite tier in `config.ts`; developer profile pages follow the same rule.

## Sold-out listings stay out of emails (owner, 2026-12-17: "if it's sold out ... it shouldn't be in the emails")
A listing counts as sold out when its status or its Availability Badge says "Sold Out" (`isSoldOutProject`, `src/lib/status-badge.ts`; Aquaria is marked by the badge). Such listings are left out of the weekly newsletter (new list, fallback list and the Elite feature), of saved-search alerts, and of every Featured slot on the site (`activeItems` in `engine.ts`). Commit d3fcf567.

## Featured OFF on the public site (owner, 2026-12-23: "We don't need to have featured anymore ... all the featured, wherever it featured, needs to go")
`FEATURED_ON_SITE = false` in `src/lib/featured/demo.ts`. The public site reads `getFeaturedData()`, which now returns no packages or bookings, so every slot, label, pinned spot, hero slide, the homepage "Featured projects" section, the newsletter Elite feature and the paid social icons are gone, even if a package is booked. The backend (`/dashboard/featured`, add-ons, monthly report) reads `getFeaturedAdminData()` and keeps working with the past view numbers. Menu photo tiles are titled "Top listings" / "Top land". The /advertise pricing page was left as it is. Maison Ceylon's free Elite test (villa-sahana, villa-samagi, bungalow-ithiri, villa-senehasa) ended 2026-12-21. Set the switch to true to bring Featured back. Commit c9ca493c.

## Paid spots back ON, smaller package sizes (owner, 2027-01-02)
- `FEATURED_ON_SITE = true` again (card pick "Go live and turn plans on"). No package or add-on was running that day (checked with `scripts/featured-active-check.ts`), so nothing shows until one is booked. The homepage "Featured projects" section stays off through its own switch `HOME_FEATURED_SECTION = false`.
- Priced per project (owner card pick 2027-01-02 "Yes, put them live"): Featured Rs. 25,000 for 1. Premium Rs. 40,000 for 1 project plus Rs. 15,000 for each extra. Elite Rs. 75,000 for 1 plus Rs. 25,000 for each extra (extras raised the same day from 10,000 / 15,000). Drop-down 1 to 10 on the cards (`SPOT_PRICING`, `tierPrice` in config.ts). Same pay-ahead and Founding Partner discounts. The dashboard Assign form takes the number of projects. The database still limits a package to 6 spots until migration 20270102120000_featured_land_slugs.sql is run.
- WhatsApp Live Chat is listed as a paid extra with "Price coming soon". The popup itself (`whatsapp-live-chat.tsx` and its preview page) is not on the live site.
- `/advertise/how-it-looks` shows real pictures (public/advertise/how-it-looks/*.webp). Rule (owner: "always update when we change something"): any change to a package, price, extra or paid spot also updates this page and its pictures.
- Lands cannot be in a package yet: packages hold project slugs only, and the /land page slot shows projects.
