# Design Reference — LankaNewHomes

Living reference for UI conventions established across the site. Check here
before building a new page or component so new work matches existing
patterns without the user having to repeat instructions. Update this file
whenever a new convention is set or an existing one changes.

## Brand / logo

Site brand is "LankaNewHomes" (contact: lankanewhomes@gmail.com, canonical
domain: lankanewhomes.com — set as `FALLBACK_SITE_URL` in `src/lib/seo.ts`).
The brand mark is the **lowercase two-line logo** ("**lanka**" bold over "newhomes" light, one colour, no icon), supplied by
the owner 2026-10-15 as `lankanewhomes-09-transparent.png`. The site header and footer show it as an image:
`public/brand/lankanewhomes-logo.png` (black, header, `.site-logo-mark`, 38px tall) and
`public/brand/lankanewhomes-logo-white.png` (white, footer, `.footer-logo-mark`, 64px tall), both 640px wide for sharp
display on retina screens. (Before this the mark was the live-text wordmark "Lanka / NewHomes" set in Archivo 700, set
2026-09-07; the old `public/logo-wordmark*.svg` files and the dashboard, login cards and emails still use it until they are
updated. As of 2026-11-01 the /press brand kit and the Organization / blog-publisher schema logo use the new PNGs; the CMS sidebar and login still use the old SVGs.) `public/logo.svg` (the old orange house badge) is not used in the site chrome; OG/social images still reference it.

**Press page brand basics (2026-12-06):** /press has a "Brand at a glance." box (name written as one word, tagline, colours Ink #1C1C20 / Orange #F47B36 / Stone #F1F0EC / White, Archivo, official links). Keep it to what press needs; badges and social post layouts stay off the public page.

Footer (`Footer` in `components.tsx`, `.site-footer` / `.footer-inner` in
globals.css): dark `#1c1c20`, content in the sitewide 1290px container so it
shares the header's left edge; brand block (wordmark, tagline, "List your
project" pill CTA — no contact email, removed on request) left, four link
columns (Explore / For
developers / Company / Legal) right, thin legal bar below. Columns collapse
to 2 under 980px and the brand block goes full-width.

## Section navigation bar (project / floor plan pages)

Used on the project detail page and the floor plan detail page, via the
shared `ProjectHero` component (`src/components/marketplace/components.tsx`).

- Optional **back link** on the far left (`backHref` + `backLabel` props):
  chevron-left icon + label, **regular weight** (never bold), separated from
  the section tabs by a vertical divider (`border-right`).
- **Section tabs** (Overview / Pricing / Plans & homes / Amenities /
  Neighborhood): regular weight when inactive, **bold + orange underline**
  (`#f47b36`) when active. Active section is tracked via the URL hash.
- Tabs are conditionally shown — pass `showAmenitiesAndNeighborhoodNav={false}`
  on pages where those sections don't exist (e.g. the floor plan page).
- `titleOverride` / `heroImageOverride` swap the H1 and hero photo without
  touching the rest of the hero (stats row, tags, developer byline).

**Convention going forward:** any new page nested under a project or floor
plan (or anything with a similar "detail page with sub-sections" shape)
should reuse this same nav pattern — back link unbold, active tab bold — via
`ProjectHero`'s props rather than a new bespoke nav.

## Plans & homes section (project detail page)

`PlansAndHomesSection` (`src/components/marketplace/components.tsx`) renders
the floor-plan tabs/filter toolbar plus a list of plans. The toolbar (tabs,
filter drawer, sort) is unchanged; only the plan list markup/styling has a
documented alternate.

- **Currently rendered (checked 2026-09-26): the vertical-card grid**
  (`.plans-homes-grid` / `.plans-home-card` / `.plans-home-image` /
  `.plans-status-pill` / `.plans-home-body`) — 3 columns on desktop, one
  column at 980px and below, sharp corners, image on top, details stacked
  below. On phones (760px and below) the row gap between cards is 44px, the
  same as the Similar listings cards; the tighter 12px stack made the cards
  run together.
- **Alternate variant, kept in CSS but NOT in the JSX right now:** a row list
  (`.plans-home-list` / `.plans-home-row`) — small rounded thumbnail on the
  left, name + status pill + type + facts in the middle, price + "View plan"
  on the right, 14px rounded corners, soft hover shadow. (This doc used to
  call the row list the current default; `components.tsx` maps
  `visiblePlans` into `plans-home-card`s, so the grid is what visitors see.)
  Only the CSS survives — no `.tsx` uses these classes any more, so
  switching means rewriting the row markup, not just swapping a block.
- **Card text styling is shared with `ListingGridCard`'s** (see "Homepage"
  below): title `16px` / `400` weight / `20px` line-height / `#1a1a1a`,
  price `13px` / `400` / `18px` line-height / `#303030`, secondary line
  (`.plans-home-type` / `.listing-grid-card-agency`) `12px` / `#303030`.
  Keep any new project/plan card's name+price text at these same values.

## Construction updates timeline (project detail page)

`ConstructionTimelineSection` (`src/components/marketplace/components.tsx`)
renders a dated photo-and-note timeline from `Project.constructionUpdates`
(`{ date, image, note }[]`, edited on the Timeline tab in `/cms`, right after
Construction Started). This is a deliberately separate, clean field from the
older `statusHistory`/`availabilityHistory`/`completionDateHistory` arrays —
those are unused/ambiguous leftovers, never repurposed for this.

- Renders nothing when the array is empty — a project with no updates yet
  shows no section at all.
- Always sorted newest-first by `date` (`sortConstructionUpdates` in
  `src/lib/construction-updates.ts`), never by array/entry order — an admin
  can add an update out of sequence and it still lands in the right place.
  The follower-digest cron (see "Lead alerts, pipeline and response time"
  below) reuses the same sort helper so "the newest update" means the same
  thing in the email as it does on the page.
- Visual: `.construction-timeline-shell` box (same model as
  `.key-features-shell` — bordered, `#f7f7f6`, `32px` padding), a vertical
  rail (`border-left` on `.construction-timeline-item`) with a dot per entry,
  photo + date + note per row. Stacks to one column under 640px.
- Rendered identically on the real page (`/projects/[slug]/page.tsx`, right
  after `PlansAndHomesSection`) and on `/listing-preview/[slug]` — keep both
  in sync if this section ever moves, since the preview link's whole point is
  to match production exactly.

## Hero media (project detail page)

The top media area of `ProjectHero` (`src/components/marketplace/components.tsx`)
defaults to a photo grid: one large photo left (`.listing-hero-grid-main`) +
two stacked photos right (`.listing-hero-grid-side`), with pill shortcuts
overlaid bottom-left (`.listing-hero-grid-pills`). A pill only renders for a
media type that actually has content for that project — Photos always shows
(count), Videos/Virtual tours only if the project has any, Map/Road Map only
if coordinates exist, Block Plan only if a block-plan image exists,
Interactive map only if `interactiveMapUrl` is set. Nothing is shown as
disabled/greyed-out — a field with no content just doesn't get a pill.
Clicking Photos or Map opens the lightbox gallery; the rest switch the hero
media area the same way the tab bar below it always has.

**Pill order (owner-set, 2026-09-11)** — one canonical order drives both
the hero pill row and the floating/mobile bar (`HERO_PILL_ORDER` in
`ProjectHero`): Photos, Floor Plans (or "Plots" on land), Videos, Brochure,
Road Map, Block Plan, Map, Street View; anything else (360° View,
Interactive map, Virtual tours) sorts after in definition order. Every
pill is rendered into the bar; the desktop floating pill shows only the
first 6 (`:nth-child(n + 7)` hidden in CSS), so on a fully populated
listing Map and Street View are what drop off it — not Floor Plans, which
an earlier positional `slice(0, 6)` used to lose. The mobile bottom tab
bar re-shows all of them and, whenever they don't fit (`.is-overflowing`,
measured in `ProjectHero` — five or six tabs already overflow a 390px phone,
so it is NOT tied to a pill count; `.is-scrollable` at 7+ is only the
pre-measurement fallback), keeps each tab at natural width and slides
horizontally rather than squeezing every label onto one screen (the old
`is-compact` mode, removed 2026-09-11). **Scroll cue** (owner, 2026-09-26):
an orange chevron in a **square-cornered, full-height block** (not a round
button — reshaped the same day: "a square touching the top and bottom, a
little transparent so the menu shows through") on whichever edge still has
tabs hidden (`.listing-hero-quickjump-more-left/-right`, shown via
`.has-more-left/-right`, tap to slide the bar, chevron gently nudging). The
block is 56px wide and runs from the bar's top border to the bottom edge
(negative vertical margins cancel the bar's 21px/14px padding + the iPhone
safe area), white at 75% with no blur so the tab label underneath still
shows through, a 1px inner edge line, and the chevron is centred top-to-
bottom. **The whole bar is vertically centred too** (owner, 2026-09-26):
the tab is 40px tall but its icon + label fill only ~33px, so the bar's
padding is 21px top / 14px bottom (+ safe area) — measured ≈21px above the
icon and ≈21px below the label at 390px, and the chevron sits on that same
middle line. Plus a
one-time "peek" ~1.2s after load where the bar slides out ~56px and back
(skipped if the visitor touches the bar or prefers reduced motion). The
arrows come after the pills in the DOM so the desktop `:nth-child(n + 7)` cap
still counts pills only. Desktop never needs them: its pill shows at most 6
tabs and doesn't scroll (it fits the viewport from ~770px up). Don't
reintroduce per-pill "essential"/"always last" special cases; change the
order in one place.

**Lightbox top bar carries Brochure too** (2026-09-11): the photo lightbox's
tab row (Photos / Videos / Map / Road Map / Block Plan / 360° / Street View)
ends with a Brochure button that opens the same brochure-request dialog as
the hero pill — it isn't a viewer tab, it's `.listing-photo-lightbox-
brochure`. For that to work `.request-info-overlay` sits at z-index 250,
above the lightbox's 200 and below the auth modal's 300.

**Desktop floating bar is scroll-gated.** It gets `.is-visible` from the
same `titlePanelRef` IntersectionObserver flag as `.listing-hero-mobile-
ctas`, and the base rule keeps it `opacity: 0; visibility: hidden` until
then. At the top of the page the hero already renders this exact pill row,
and the always-on floating copy sat directly on top of it and the title
line beneath (two rows of pills visibly touching). The ≤760px override
forces it visible again — on mobile it's the page's bottom tab nav, not a
duplicate of anything.

The single wide-photo view (`.listing-hero-image-trigger` / `.listing-hero-image`)
is no longer the default but is still used by the explicit "Photos" tab
browse mode (clicking that tab in the toolbar below the hero) — that markup
wasn't removed, just no longer shown first.

This only changes the *default* view (`activeMedia === null`, before the
visitor picks a tab). The tab bar below the media area — Photos / Videos /
Map / Block Plan / Road Map / Interactive map / Virtual tours — and the full
lightbox gallery are unchanged either way.

**Floor plan / plot pages (2D + 3D):** a floor plan's hero is its 2D
drawing (`heroImageOverride`), shown `object-fit: contain` (`.is-floor-plan`)
so edge labels like "TOTAL FLOOR AREA" aren't cropped. If the plan also has
an `image3d` (optional, e.g. Imaarat Unit A's 3D render), `ProjectHero`
builds a two-item `photoItems` — "{plan} — 2D Floor Plan" and "{plan} — 3D
View" — so the 2D/3D pair flips via the lightbox arrows/swipe and both show
in the hero grid. `.listing-hero-grid.two-photo` collapses the side column
to one row so the lone 3D thumbnail fills it (`.single-photo` handles the
no-3D case by dropping the side column entirely).

### Photo lightbox

`.listing-photo-lightbox` (full-screen, `position: fixed; inset: 0;`) is the
containing block for its absolutely-positioned children:
- `.listing-photo-lightbox-close` sits in the fixed top-right corner
  (`position: absolute; top: 14px; right: 16px;`), not inline with the
  action buttons.
- `.listing-photo-lightbox-arrow` (prev/next) uses a solid white background
  with a dark icon (`#212834`) — matches the homepage hero carousel's arrow
  style — rather than a transparent/outlined button.
- On mobile (`max-width: 640px`) the title/address block
  (`.listing-photo-lightbox-meta`) and the action row
  (`.listing-photo-lightbox-actions`: Get updates / Save / Share) stack onto
  their own full-width rows. The meta block keeps `padding-right: 46px` so
  its text doesn't run under the absolutely-positioned close button, and the
  action row's own `padding-right: 46px` (used on desktop to clear the close
  button when everything shares one row) is reset to `0` so the three
  buttons center correctly.
- Swiping left/right on the photo/road-map/block-plan media area on touch
  devices navigates prev/next (`useSwipeNavigation` hook in
  `components.tsx`, `SWIPE_THRESHOLD_PX = 50`) — same navigation the arrow
  buttons trigger, just gesture-driven.

## Status / badge pills

**Brand-sheet badges (owner, 2026-12-06).** Every badge now follows the "Badges" section of the brand sheet (design canvas
"LankaNewHomes Logo"): Archivo 11 px bold uppercase, 0.05em tracking, 6 px 9 px padding, 3 px corners, no border except the
two outlined ones, ink text #1C1C20 unless the badge is dark. The rules are the "Brand-sheet badges" block at the end of
`src/app/(frontend)/globals.css`; status colours come from `statusBadgeClass()` in `src/lib/status-badge.ts`. These win over
the older colours described further down this file (green status, blue move-in, red sold out, purple payment plan, white-text Featured).

| Badge | Class | Colour |
|---|---|---|
| Featured / Premium | `.badge-featured`, `.fp-badge`, `.fp-tag-badge`, `.fp-sponsored`, `.badge-premium` | Orange #F47B36, ink text |
| Now Selling | `.badge-st-selling` | Green #2E7D4F, white text (2026-12-08) |
| Available (land listings) | `.badge-st-available` | Deep teal #0F766E, white text (owner 2026-12-08); Reserved and Sold on land use the Nearly sold out / Sold out styles |
| Nearly Sold Out / Limited | `.badge-st-nearly` | White, 1.5 px ink border |
| Coming Soon / Launching Soon / Preconstruction | `.badge-st-pre` | Lilac #F1ECF3 |
| Under Construction / Nearly Complete | `.badge-st-building` | Sand #F4EFCF |
| Completed | `.badge-st-done` | White, 1.5 px #B9B6AE border |
| Sold Out / Sold | `.badge-st-sold` (+ the old `-sold-out` classes) | Slate #5F6876, white text |
| Move in now / Move in {year} / Quick Move-In | `.badge-st-move-in`, `.badge-move-in-now`, `.badge-quick-move-in` | Mint #DFEAE8 |
| Payment plans | `.badge-payment-plan` | Sand #F4EFCF |
| Ownership & use (the five marketing badges) | `.badge-marketing` (cards too) | Blush #F5E8E0 |
| Land use, location, ADD ON, other plain badges | `.badge-extra`, `.badge-location`, `.badge-availability` | Sage #E8EDE2 |
| Contact for pricing | `.badge-contact-pricing` | Lilac #F1ECF3 |
| Video (Featured listing cards) | `.listing-grid-card-builder b` | Ink #1C1C20, white text, play triangle |
| Verified Developer | `.badge-verified` | Blue #42A5F5, white text and white check; same blue in the emails (owner 2026-12-08) |
| Responds within 24 hours (not on the sheet) | `.badge-responder` | Stone #F1F0EC |
| Floor-plan photo pill | `.plans-status-pill` (Available green, Limited outlined, Sold Out slate) | as above |

Older notes (colours superseded by the table above):

Each pill type has its own dedicated CSS class — never relying on sibling
order (e.g. `:last-child`) to pick a color, since pills get added/removed
per project and order isn't stable.

| Pill | Class | Color |
|---|---|---|
| Listing status ("Coming Soon", "Now Selling"...) | `.listing-hero-tag-status` | Green |
| Listing status "Sold Out" | `.listing-hero-tag-status.listing-hero-tag-sold-out` (hero) / `.listing-grid-card-status-sold-out` (listing cards) / `.project-popup-status-sold-out` (map popup) | Solid red `#c0392b`, white text — same red as the floor-plan `.plans-status-pill-sold`. On cards and the map popup "Sold Out" wins over "Move In …" labels (owner, 2026-11-14) |
| "Move in {year}" | `.listing-hero-tag-move-in` | Blue |
| Hot deal | `.listing-hero-tag-hot-deal` | Red |
| Move-In Now / Quick Move-In / Featured | `.listing-badge-pill` (hero) / `.home-card-badge-row span` (cards) / `.plans-home-badge-row span` (floor plan cards) | Purple (Move-In Now) / Gold (`.badge-featured`) |
| Availability badge ("Limited Units"…) | `.listing-badge-pill.badge-availability` | Orange |
| Marketing badges (Premium, BOI Approved Project…) | `.listing-badge-pill.badge-marketing` | Rose |
| Location badges (Ocean View, Beachfront…) | `.listing-badge-pill.badge-location` | Teal |
| Untyped extra badges (e.g. `land.badges` strings) | `.listing-badge-pill.badge-extra` | Teal (same as location) |

The availability pill ("Limited Units" / "Last Few Units", kind
`availability` in `ProjectHero`'s `extraBadges`) is the one pill that is a
link, not a `<span>`: it jumps to `#plans-homes`, where per-plan
Available / Limited / Sold Out is already shown. `.listing-hero-tags a`
shares the `span` pill rules so it looks identical.

Badges are driven by `Project.isFeatured`, `Project.isMoveInNow`, and
per-floor-plan `FloorPlan.quickMoveIn` — set in the project editor's
"Badges" box.

**Badge categories (Status & Badges tab)**: Status (Coming Soon/Now Selling/
etc.) and property features (Freehold, Pool, Gym, Security, EV Charging,
Gated Community...) already had dedicated fields before badges existed —
Status and Ownership/Amenities respectively — so they aren't duplicated as
badges. Three genuinely new categories were added instead:
`availabilityBadge` (+ Other) — Limited Units / Last Few Units;
`marketingBadges` (multi-select) — Premium, Luxury, Exclusive, Popular, Best
Seller, Special Offer, Price Reduced, Early Bird, Investor Friendly, High
Rental Potential, BOI Approved Project, Hospitality (added 2026-09-20 for
hospitality-use projects such as a wellness retreat or coastal retreat),
Profit-Share Model (2026-10-04, ICON V), Rent Out or Hotel-Managed (2026-10-24,
Ocean Breeze Hikkaduwa: units can be rented out individually or put into the developer's hotel management). Hotel Management Option (2026-10-24: the developer offers hotel
management but does not say owners can let the unit themselves). Fractional Ownership (2026-11-22: the developer sells the property in shares; Maison Ceylon's Villa Senehasa). Resort Apartments (2026-11-26: the developer sells the project as resort apartments with resort facilities on site; a fact about the product, no rental or return promise; Bayfonte Marina). The project page AND the listing cards show only those five
marketing badges (`src/lib/marketing-badges.ts`); every other marketing badge stays hidden on the front end;
`locationBadges` (multi-select) —
Beachfront, Ocean View, City View, Mountain View, Nature View, Prime
Location, Gated Community, Waterfront (2026-11-26: on a lagoon, lake or
river, not the sea; Bayfonte Marina on the Negombo Lagoon). All three feed into `ProjectHero`'s existing `extraBadges` prop
(`src/app/projects/[slug]/page.tsx`) rather than new rendering — they render
identically to Featured/Move-In Now, just with different label text.

## Category listing pages (`/projects/*`, and the pattern for future
directory-style pages like `/construction-companies/*`)

Reference: a "Pre Construction & New Homes" listing-page layout.
Built from `src/lib/listing-categories.ts` (config) +
`src/components/marketplace/listing-shell.tsx` (server: breadcrumb JSON-LD,
ItemList JSON-LD, related links) + `listing-page.tsx` (client: filter bar,
sort, list/map toggle) + `map-pane.tsx` (lazy-loaded map visual).

- **Search + filter bar**: sits below the breadcrumb bar, above the H1/sort
  row, on a light cream panel (`#faf7f2`, `1px #ece6d8` border, `16px` padding;
  `12px` on mobile) with the white inputs inside it (owner, 2026-10-31). One row — the address search input (icon on the right) first, then
  the region picker ("All of Sri Lanka", a real `<select>` of every distinct
  `project.city` in the current list — picking one filters the grid), then
  filter pills (For sale / Home type / Any price / 0+ beds / Construction
  status) centered in the middle, a "More filters" icon button, List/Map
  toggle pinned right. Region picker, search input, filter pills, and the
  List/Map toggle all share the same `52px` control height. Filter pills,
  the search input, and the sort pill are square (`border-radius: 0`) — the
  List/Map toggle is the one exception and stays a rounded pill. The
  "More filters" button (`SlidersHorizontal` icon,
  `.listing-filter-more-wrap`) opens a real dropdown panel
  (`.listing-filter-more-panel`) — same radio-button pattern as the
  floor-plan filter drawer (`.plans-filter-panel` in components.tsx) —
  restating the same filter groups; it isn't just a mobile-only CSS toggle.
  deliberate exception and stays a rounded pill (`border-radius: 999px`).
- **Sort control**: `.listing-sort-pill` — a small rounded pill
  (`↕ Recommended`, `ArrowUpDown` icon) sitting above the H1, not a
  right-aligned "Sort:" dropdown. In full map view (`viewMode === "map"`)
  the sort pill and the H1 are hidden (`.listing-content-shade[data-view="map"]`
  in globals.css) — there's no list to sort or label, so the map fills that
  space instead. The mobile Map/Filters icon buttons live in the same row
  and stay visible in map view; only the sort pill and H1 are dropped.
- **Phone search bar** (owner 2026-12-11, from a reference screenshot): one
  row of three plain labelled buttons, no borders, Archivo 15px / weight 600 in Ink `#1C1C20`, 22px icons (brand guide: buttons and labels 14-15px / 600, no 700):
  `Map` (left), `Filters` (centre), `Sort` (right, `ArrowUpDown` icon, the
  current sort value is hidden). The List button is hidden on phones (tapping
  Map again returns to the list; the active Map label is underlined). CSS is
  the last block in globals.css (`.listing-filter-sticky-top` grid, max-width
  760px); `Filters` opens the same panel (bottom sheet up to 520px, centred
  dropdown 521-760px). The bar has a very light grey background, brand Stone `#F1F0EC`, flat (owner 2026-12-12). Desktop is unchanged. Above the bar sits a short
  results line, `.listing-mobile-results` ("136 results for: <search or page
  title>", Archivo Regular 20px / weight 400, -0.03em tracking, Ink `#1C1C20` like the brand-guide headlines, thin `#D8D8D8` divider underneath; owner 2026-12-11). On
  phones the real H1 and the "1-136 of 136" count are visually hidden (clip,
  not `display:none`) so SEO and screen readers keep them.
  On phones the site header stays pinned (`body:has(.listing-filter-sticky)
  .site-header { position: sticky }`, 76px) with the Map / Filters / Sort bar
  pinned under it (`top: 76px`) (owner 2026-12-11). A floating dark button (Ink `#1C1C20`, square corners, 14px / 600,
  like the brand-guide primary button; the saved state is brand green
  `#2E7D4F`)
  `.listing-save-search` ("Save search", bell icon) sits at the bottom centre
  on phones: logged out it opens the login window, logged in it inserts a
  `saved_searches` row (name + `propertyType`, `bedrooms`, `city`,
  `maxPriceLkr` from the current filters, the shape the weekly alert email
  reads) and turns into a green "Search saved. View alerts" link to
  `/account/alerts`. Hidden while the compare bar is up. `/land` has the same
  bar, results line, pinned header and Save search (owner 2026-12-12); there
  the row is saved with `kind: "land"` plus land use and city only (no price
  cap, a land's price is per perch or per plot), and the weekly alert
  (`saved-search-alerts.ts`) then matches land plots only and links to
  `/land/<slug>`. A home search never matches land.
  After a search is done (the `/search` page, or any listing page opened with
  `?q=` / `?city=`) the phone view drops the search box, city picker and
  search button at the top: `.listing-page.is-search-done .listing-search-bar
  { display: none }` at 760px and under. `/search` sets it from the server
  (`searchPage` prop, no flash); `?q=` / `?city=` set it on load. Only the
  "N results for: ..." line and the Map / Filters / Sort bar remain; to search
  again use the header search icon. The "Home / Search" breadcrumb strip is hidden too (`body:has(.listing-page.is-search-done) .site-breadcrumb`); its structured data stays (owner 2026-12-12).
  The "N results for: ..." line (`.listing-mobile-results`) collapses once the
  visitor scrolls down to the second listing (`.is-results-hidden` on
  `.listing-page`), leaving only the Map / Filters / Sort bar, and returns on
  any scroll back up (owner 2026-12-12).
- **Header**: H1 uses `var(--font-ref-sans)` (Archivo) — not serif. Default
  page H1 (e.g. "New projects in Sri Lanka") is `32px` / `400` weight /
  `40px` line-height / `#202022`. When a map cluster or the search box
  narrows results, the H1 swaps to a dynamic sentence
  (`.listing-header-h1-dynamic`, "There are N communities for sale in
  {place}") — **on desktop (`761px` up) this now matches the same
  `32px`/`400`/`40px` styling as the plain H1** (owner, 2026-09-21: it used
  to drop to `20px`/`28px` there, which looked like a different page style
  next to a curated page like `/projects/beachfront`); on phones it stays
  smaller, `19px`/`26px` line-height, since the fuller sentence needs it at
  that width. No eyebrow line, no intro
  paragraph under the H1 on this page type. **The H1 + result count sit
  inside `.listing-filter-sticky`**, which is the phone-only sticky filter
  block (`display: none` by default). From `761px` up a media query shows it
  as a plain title block between the filter bar and the grid (its
  filter/sort row stays hidden — desktop has its own filter bar above).
  Until 2026-09-20 that block was hidden on desktop, so desktop visitors saw
  no page title at all (e.g. `/projects/beachfront` had no "Beachfront Condo
  Developments in Sri Lanka" heading) even though it was in the HTML — never
  hide the H1 on desktop again.
- **Page background**: `.listing-content-shade` — everything from the
  sort pill down through the card grid and map sits on a light grey panel
  (`#f5f5f4`), giving white cards visible contrast. No padding on the right
  edge of this panel (the map bleeds past it — see below); no padding on
  the bottom either, so the panel's bottom edge lands exactly on the map's
  bottom edge instead of leaving a grey strip under it.
- **Cards**: `.listing-grid-card` — vertical card, white background,
  status pill top-left on the image (dark translucent), save heart in the
  bottom row (not absolutely positioned over the image), "Featured" tag
  top-right of the image, then name / facts line / address / "Listed by
  {developer}" / price + save button below.
- **Layout**: list/map split via `grid-template-columns: 11fr 9fr` (not raw
  `55% 45%` — percentage columns plus a `gap` overflow the grid container by
  the gap width; `fr` units divide space left over *after* the gap).
  `align-items: start`. A List/Map toggle button pair swaps to full-width
  list or full-width map (CSS-driven, both panes stay mounted so content is
  always in the server HTML — never remove the list from the DOM for a "map
  view").
- **Page container width**: this page type uses a wider container
  (`--shell-width: min(1760px, calc(100vw - 48px))`, set on
  `.listing-page-shell`) than the sitewide header/breadcrumb bar
  (`min(1290px, calc(100% - 48px))`). Since the breadcrumb bar is a global
  component shared by every route, it gets a route-scoped
  `.site-breadcrumb-inner-wide` modifier (applied in `breadcrumb-bar.tsx`)
  so it still lines up with the wider content below instead of the sitewide
  width — matched by **exact** pathname against `mapSidebarRoutes`
  (`/projects`, `/land`, `/search`, and each category page), not a
  `.startsWith()` prefix check. A project/land *detail* page
  (`/projects/[slug]`, `/land/[slug]`, and their sub-routes) is a different
  page type — it reuses `ProjectHero`, whose `.listing-hero-panel` has its
  *own* width formula — so it gets a third breadcrumb modifier,
  `.site-breadcrumb-inner-detail`, matching *that* width instead. A
  `.startsWith("/projects")` prefix check would incorrectly give detail
  pages the listing pages' capped width and misalign the breadcrumb's edge
  against the panel below it on wide screens — this happened once already,
  worth remembering if this logic gets touched again.
  `.listing-hero-panel`'s own rule reads `width: calc(100% - 80px)`, but
  that `100%` is relative to its *parent* `.listing-hero`, which is itself
  capped at `min(1290px, calc(100% - 48px))` — not the raw viewport. Its
  true rendered width relative to the viewport is therefore the compound
  `min(1210px, calc(100% - 128px))` (1290-80 and 48+80 respectively), and
  that's what `.site-breadcrumb-inner-detail` needs to replicate. Copying
  just the panel's own `calc(100% - 80px)` in isolation — ignoring its
  parent's cap — looks identical at very wide viewports but drifts out of
  alignment by 48px below ~1338px wide; this happened once already too.
  A fourth instance of the same root cause: `.listing-hero-panel` swaps to a
  *completely different* mobile formula below 980px (`.listing-hero` itself
  becomes `calc(100% - 24px)`, then the panel is `calc(100% - 14px)` inside
  that — collapsing to `calc(100% - 38px)`, which `.project-page-content`
  already mirrors at that breakpoint). `.site-breadcrumb-inner-detail` had no
  mobile override at all, so it kept using the desktop `min(1210px,
  calc(100% - 128px))` formula on phones too — 64px of margin per side
  instead of 19px, clearly too indented next to the hero image below it. Any
  width formula copied from a desktop rule needs its own mobile breakpoint
  checked too, not just its desktop derivation.
- **Recurring bug pattern — breadcrumb vs. content-container width mismatch**:
  this has now happened three times (the two above, plus a third: the
  Developer/Architect/Construction Company/Marketing Company/Sales
  Company/Interior Designer profile pages). Every profile page shares
  `.developer-page` for its width — but `.developer-page` used to be
  `max-width: 1160px; padding: 36px 22px 90px` (a *different* formula from
  the breadcrumb's `width: min(1290px, calc(100% - 48px))`), so its content
  didn't line up with the breadcrumb above it. Worse, the non-Developer
  profile routes (Architects, Construction/Marketing/Sales Companies,
  Interior Designers) didn't even apply `.developer-page` to their page at
  all — `CompanyProfileDetailView` returns `.developer-profile` directly
  with no width wrapper around it, so it rendered edge-to-edge (full
  viewport width, no cap at all) until each of those 5 route files was
  fixed to wrap it in `<div className="developer-page">`, matching how
  `/developers/[slug]/page.tsx` already did it. `.developer-page` itself was
  also changed to the exact same `width: min(1290px, calc(100% - 48px));
  margin: 0 auto` formula as the breadcrumb (dropping the mismatched
  max-width+padding combo) so the two are now byte-for-byte identical, not
  just visually close. **Lesson, worth repeating:** when a bug report says
  two elements should "line up," don't eyeball a screenshot — measure both
  elements' `boundingBox()` via Playwright and diff the numbers. A visual
  pass has missed this exact bug at least twice this project.
- **Map**: real map — MapLibre GL (`maplibre-gl` + `react-map-gl/maplibre`)
  against OpenFreeMap vector tiles (`https://tiles.openfreemap.org/styles/liberty`),
  not a decorative visual layer. Always `next/dynamic(..., { ssr: false })`
  so it never blocks LCP. The map pane bleeds past the page container to the
  actual viewport's right edge (`margin-right` computed from a
  `--shell-width` custom property in length units, not a bare `%` — CSS
  Grid resolves percentage margins on a grid item against that item's own
  grid-area, not the grid container, so a plain `calc(50% - 50vw)` silently
  computes against the map's own ~45%-wide track instead of the full page).
  maplibre-gl's worker needs to be self-hosted (`setWorkerUrl` in
  `map-pane.tsx` pointing at `public/maplibre-gl-worker.mjs` +
  `public/maplibre-gl-shared.mjs`, re-copied from `node_modules/maplibre-gl/dist/`
  on any version bump) — Next's webpack config breaks the worker's default
  bundler-relative URL. Custom marker pins (`#f47b36` / active `#c85f24`),
  and a dark popup card (`ProjectPopup.tsx`, its own file) on click —
  `maplibregl.Popup` with `closeButton:false, maxWidth:'none'`, MapLibre's
  own tip/tail hidden via CSS.

**Convention going forward:** a new directory/listing-style page (more
project categories, more construction-company categories, anything with a
"filterable list of cards + intro copy" shape) should reuse this same shell
— add a config entry to the relevant `*-categories.ts` file and a thin
`page.tsx`, not a new one-off layout.

## Map sidebar (list+map pages)

A Google-Maps-style fixed left icon rail, `MapSidebar`
(`src/components/marketplace/map-sidebar.tsx`), mounted directly inside
`ListingPageBody` (`listing-page.tsx`) — so it appears on all 11 routes
that share that component (`/projects`, `/land`, `/search`, and the 8
`/projects/*` category pages), not just `/projects`. Desktop-only
(`@media (min-width: 900px)`, the same breakpoint `.listing-columns`
already collapses at); mobile gets `display: none` and is otherwise
untouched. Both states stay always-mounted — same "CSS-driven visibility,
never remove from the DOM" philosophy as the List/Map toggle above.

- **Rail** (`.map-sidebar-rail`, 72px wide, `#f5f5f4` background,
  `#d8d8d8` right border): quick-filter shortcuts (New Listings, Pre-Con,
  Residences, Villas, Waterfront, Apartments, Lands — fixed global
  shortcuts on every one of the 11 pages, not contextual to the current
  page) → Saved / Recents / Alerts / Compare icon buttons (icon + small
  label, active state inverts to a dark pill like
  `.listing-mobile-icon-btn`). No hamburger/nav-drawer or in-rail search —
  those were removed; site nav and search live only in the top header.
- **Panels** (`.map-sidebar-panel`, 320px, slides out to the right of the
  rail): mirror image of the existing right-anchored
  `.request-info-dialog`/`.plans-filter-panel` treatment — shadow cast
  right (`box-shadow: 12px 0 40px rgba(10,15,23,0.2)`) and
  `translateX(-100%) → 0` instead of those panels' `-12px`/`100% → 0`.
  Rounded-square `border-radius: 8px` thumbnails for these compact rows —
  a new convention distinct from the 14px plan-row / 0px filter-pill /
  999px pill radii already in use elsewhere.
- **Saved** and **Alerts** are gated by `useCurrentUser()`; signed-out
  state prompts via `useAuthModal()` (the same in-page modal the header's
  Log in/Sign up buttons use), never a `/login` route redirect.
- **Alerts** is real CRUD against `saved_searches` (added owner-scoped RLS
  in `supabase/migrations/20260831120000_saved_searches_rls.sql` — that
  table previously had zero policies). `is_active` is repurposed as the
  "email notifications" flag; no email actually sends (no provider/cron
  infra exists in this repo) — the toggle just persists for a future task.
- **Recents** reads `project_views` (anonymous, session-scoped, no direct
  client access) via a new `/api/recent-views` route using the
  service-role client, joined by the same `newhomessrilanka-session-id`
  localStorage key `view-tracker.tsx` already writes.
- **Compare** is entirely new and client-only: `useCompare()`
  (`src/lib/use-compare.ts`) stores up to 4 `{slug, basePath}` pairs in
  localStorage (a custom `window` event keeps every mounted instance —
  rail badge, panel, every card's toggle button — in sync within the same
  tab, since the native `storage` event only fires in *other* tabs). The
  "add to compare" button lives on the shared `ListingGridCard`, which
  also renders on `/land` — land parcels live in a separate `lands` table,
  so a new `/api/compare` route resolves slugs against both `projects` and
  `lands` (via `landToProjectShape`) and tags each result with its origin.
- **Floating compare bar + `/compare` on phones (owner, 2026-09-25):** the
  site-wide `CompareBar` (`useCompareListings`) stores each pick's
  display `name` and shows names, never slugs. Older name-less entries go
  through `compareEntryLabel()`, which title-cases the slug.
  - Under 760px the bar is two compact rows: count + Clear + Compare on
    top, then one swipeable line of chips (shortened with "…").
  - While the bar is showing, `body` gets bottom padding so it never hides
    the end of a page.
  - On `/compare`, the label column stays pinned on the left while the
    listings swipe sideways.
- **z-index 60** for the rail/panel — below `.auth-modal-backdrop`'s 300
  (the highest in the app), and nothing else on these 11 routes uses
  `position: fixed`.
- **Vertical position**: the rail starts below the header, not behind it —
  `top: 82px` (site-header's fixed height) / `height: calc(100vh - 82px)`,
  rather than `top: 0` / `100vh`. It still overlaps `.site-breadcrumb`
  below the header (see offset below), just not the header itself.
- **Layout offset**: reserving 72px on the left required two separate
  fixes, because `.listing-page-shell`/`.listing-map-pane` compute their
  width off raw `100vw` (not a parent-relative `%`), while
  `.site-breadcrumb-inner` is `%`-relative:
  - `.listing-page-shell`'s `--shell-width` and `.listing-map-pane`'s
    bleed margin both get the 72px subtracted directly in their `calc()`
    (a parent padding wouldn't reach a `100vw`-based formula).
  - `.site-breadcrumb` gets `padding-left: 72px` (gated by
    `mapSidebarRoutes` from `listing-categories.ts` — an exact path match,
    not the broader `.startsWith()` prefix check `site-breadcrumb-inner-wide`
    uses, since that would incorrectly also match detail pages like
    `/projects/[slug]` where the rail never renders) — its inner bar is
    already `%`-relative, so parent padding alone re-centers it correctly.
    `.site-header` no longer needs this offset since the rail now starts
    below it instead of alongside it.

## Homepage (`src/components/marketplace/home-client.tsx`)

Every project card on the homepage (the Featured Listings grid and the
carousel "shelves" like Trending) renders the same `ListingGridCard`
component used on `/projects` category pages (exported from
`listing-page.tsx`, imported into `home-client.tsx`) — status pill, save
heart, developer byline, address, and bed/sqft facts, instead of a
homepage-only card. `home-shelf`'s carousel arrows and `featured-listings`'s
grid wrapper are unchanged; only the card markup inside them was swapped.

The hero panel's headline/subheading come from the `copy[language]`
translation object (`t.heroTitle`/`t.heroSubtitle`) — don't hardcode English
text directly in the JSX, or non-English locales silently show English. A
row of quick category-link pills (`.hero-quick-links`, styled with the same
`.listing-filter-pill` class as the listing page's filter bar) sits below
the hero search box, linking to the real filtered category pages in
`listing-categories.ts` (`allProjectCategories`) — not the freeform
`/search?q=` page, which currently ignores its query string entirely and
just lists every project unfiltered, so any "filter" UI wired to it would be
non-functional. `/search`'s own filtering is a separate, not-yet-done piece
of work — see `FilterBar`/`SearchBar` in `components.tsx`.

**Convention going forward:** any new project card anywhere on the public
site should render `ListingGridCard`, not a new bespoke card — one card
component, one visual language, styled once in `globals.css`
(`.listing-grid-card*`).

**"List your project for free" band (owner, 2026-09-24):** a
`.free-listing-band` sits right after New listings. It pitches free listing
to developers, with a button to `/for-developers`. The owner decided against
putting it in the hero, so the hero ad slideshow keeps its full size.
Styling: site black `#1f1f1f`, 8px orange top bar and orange tick circles.
Three columns on desktop, stacked under 980px. Updated 2026-09-25:
- The heading uses the same regular-weight style as the other homepage
  headings (32px, or 26px on phones).
- The button reads "List your project" in the footer's `.footer-cta` outline
  pill style (no uppercase), at a bigger 16px.

**Hero category chips on phones (owner, 2026-09-25):** the last chip,
"Lands" (`.hero-quick-link-pill-land`), takes a full-width row of its own.

**Footer follow buttons (owner, 2026-11-02):** three outline pill buttons (Instagram, TikTok, Facebook; `.footer-follow-button`, same look as
`.footer-cta`) sit directly under the tagline ("Find new homes, apartments and land for sale…"), with no heading line. They replace the three round
icon-only buttons that used to sit above the wordmark.

**Listing-page header on phones (owner, 2026-09-25):** the white sticky
box (`.listing-filter-sticky`: title, count, Filter/Sort) runs edge to edge
of the screen; its content keeps the normal gutter.

**Section bands on mobile (owner, 2026-09-23):** under 760px the coloured
backgrounds of New listings, Land for sale, Explore by city and Popular
searches run edge to edge of the screen, while their content keeps the normal
gutter (negative `calc(50% - 50vw)` margin, matched by extra padding). On
desktop they stay boxed at `max-width: 1280px`. Any new homepage band should
join that mobile rule in `globals.css`.

### "New listings" shelf is time-boxed: 30 days after going live (2026-09-26)

Owner's placement spec: a Free listing appears in the homepage "New listings"
shelf for 30 days after it goes live, then only organic placement remains. The
shelf used to sort by creation date with no cutoff. Now (`src/lib/new-listings.ts`):
- **When a listing "went live"** = `publishedAt`, else `createdAt`.
  `publishedAt` is stamped by `syncProjectToSupabase` the first time a project
  syncs as published and kept forever (a republish or later edit never resets
  it; a listing that was already live before this existed is stamped with its
  creation time, so editing an old listing doesn't make it "new" again). It
  lives in the Supabase row's `data` JSON — no Payload schema change.
- **Window**: `NEW_LISTINGS_WINDOW_DAYS = 30`. The cutoff is computed on the
  server (`page.tsx`, `newListingsCutoff()`) and passed to `HomeClient` as
  `newListingsSince`, so the cached HTML and the client hydration pass agree
  (computing `Date.now()` in the client could disagree for a listing on the
  boundary and trip a hydration mismatch).
- **Applies to every listing on the shelf**, not just Free: paid listings have
  the "Featured projects" section instead, and a paid listing already in that
  section is excluded from New listings as before.
- **Empty shelf**: if no listing is inside the window the whole section is
  hidden (no backfill with old listings). Today every published listing is
  under 30 days old (the oldest was added 2026-09-05), so nothing visibly
  changes until early October.
- Lands ("Land for sale" shelf) are unchanged.

## Pricing card: one row per sentence (owner, 2026-09-23)

Free-text pricing fields ("Available plan prices", "Pricing coming soon",
fees…) render one row per sentence via `splitSentences()` in
`src/lib/format.ts`. An editor who types "2-Bedroom from Rs. 91,270,000.
3-Bedroom from Rs. 117,612,000. Penthouses are sold out." gets three rows.
Abbreviations like "Rs." don't count as sentence ends. Line breaks also start
a new row.

## Key Features editor (project wizard, own step)

`Project.unitFeatures` (distinct from the checkbox building amenities above
it) is `KeyFeatureCategory[]` (`src/types/index.ts`) — an ordered list of
categories, each with a `label` and a list of `{ field, value }` items (e.g.
`{ field: "Kitchen", value: "Pantry cabinets" }`). Two categories are
built in (Indoor, Outdoor, keys `"indoor"`/`"outdoor"`, not removable from
the wizard); admins can add more via a text input + "Add" button, which get
a slugified `key` and are removable.

Editor layout (`ProjectWizard`'s own "Key Features" step, pink,
`src/components/dashboard/components.tsx`): a narrow left column of category
tabs (same active/inactive treatment as other admin tabs — `border-stone-900
bg-stone-900 text-white` active) each showing its non-empty item count, next
to the active category's item rows on the right. Each row has two dropdowns
— field name, then that field's value — both falling back to a free-text
input via a "Custom…" option so nothing is locked to the preset list.
Presets (`INDOOR_FEATURE_PRESETS`/`OUTDOOR_FEATURE_PRESETS`) only exist for
the two built-in categories, sourced from standard MLS/condo feature-sheet
conventions (Kitchen, Storage, Bathroom, Windows, Climate, Lighting,
Security, Connectivity, Laundry, Appliances, Flooring, Ceiling / Balcony,
View, Parking, Outdoor space, Landscaping) — a custom category gets plain
text inputs for both field and value since there's no domain preset for an
arbitrary category name.

Backward compatibility: projects saved before this redesign still hold the
legacy `{ indoor?: string[]; outdoor?: string[]; other?: string[] }` shape
in Supabase (jsonb has no schema to migrate it). Both the wizard
(`normalizeUnitFeatures`) and the public accordion
(`normalizeUnitFeaturesForDisplay` in `marketplace/components.tsx`)
transparently read either shape — a legacy `"Kitchen: Pantry cabinets"` line
parses into `{ field: "Kitchen", value: "Pantry cabinets" }` and lands
correctly in the Kitchen preset dropdown. Saving from the wizard always
writes the new shape, so a project migrates the first time an admin re-saves
it — no bulk migration script was run.

**Convention going forward:** any other admin field that's fundamentally a
list of named field/value pairs (not just free-text lines) should reuse this
category-tabs + preset-dropdown-with-custom-escape-hatch shape, not a
textarea.

## Import a project from a website / brochure (`/cms/import`)

Developer-facing onboarding shortcut (added 2026-09-08). `ImportListing.tsx`
(admin view, linked from the nav via `NavImportLink`) posts to
`/payload-api/import-listing` (`src/collections/endpoints/import-listing.ts`)
with a project page URL and/or a brochure PDF (≤4 MB upload; a PDF linked
from the page is fetched server-side up to 15 MB). The extractor
(`src/lib/listing-import/extract.ts`) is heuristic and conservative: title,
meta/paragraph description, `<li>` highlights, images (classified into
photos vs floor-plan images by alt/filename), brochure link, phones/emails,
address (JSON-LD first), city/district/type by vocabulary match, amenity
keywords, "N km to X" distances, unit/floor counts, move-in year, and a
"from Rs. X" starting price. Sizes, bedroom counts, other prices and
payment-plan lines are returned as **signals** for the developer to confirm —
never written into floor plans (Standing Rule 4: no invented numbers).
Photos are copied into R2 (`projects/<slug>/gallery|floor-plans|brochure/…`,
`src/lib/listing-import/mirror.ts`); the draft is created **unpublished**
under the signed-in developer (admins choose one) with `overrideAccess:
false`, so ownership rules still apply. Image-only PDFs (most brochures)
yield nothing but are stored as the brochure. Route handler has
`maxDuration = 60`.

## Enquiry form phone number: any country (2026-09-26)

Buyers write in from all over the world, so the phone field on the enquiry
dialog (`RequestInfoDialog` — the "Contact Us" popup, the "Send us your
inquiry" variant, and the brochure popup) is no longer Sri Lanka only.
`PhoneField` (`src/components/marketplace/phone-field.tsx`) is a country-code
picker plus the number box: the closed picker shows just "🇱🇰 +94" (a
transparent native `<select>` covers it, so phones get the OS list; the list
shows country names, ~230 of them, Sri Lanka + common expat countries first,
then A–Z). Sri Lanka is the default. Typing or pasting a full international
number (`+44 7911 123456`, `0044 …`) into the number box switches the country
by itself. The stored `phone` is always international — `+44 7911 123456`,
one local leading 0 dropped (`src/lib/phone.ts`, `buildInternationalPhone`) —
so the developer's one-tap WhatsApp/Call reply links work for a buyer abroad
(the old Sri Lanka-only inquiry variant sent the number without its `+94`).
A number with under 4 digits or over 15 in total is rejected with a message.
The `/contact` page itself has no form or phone field (email only).

## Lead alerts, pipeline and response time

**Alert.** Creating a lead in Payload (the `/api/leads` route mirrors every
Request-info / brochure request there; admins can add one by hand) fires
`notifyDeveloperOfLead` (`src/collections/hooks/lead-hooks.ts` →
`src/lib/lead-alerts.ts`): an email to the project's developer, and a
WhatsApp template message when the Cloud API is configured. Both name the
project and the floor plan the buyer asked from (`floor_plan`, set by the
plan page's dialog as "Unit A · 3 bed · 1,300 SqFt"), carry the buyer's
name / phone / email / preferred channel / message, and give one-tap
replies: **Reply on WhatsApp** (wa.me to the buyer with an opener), **Call**,
**Email**, plus a link to the lead in `/cms`. Recipients: Developers →
Lead alerts → Alert email (fallback Contact Email, then the linked
account's login email) and Alert WhatsApp number (fallback Social Links →
WhatsApp); the "Send instant lead alerts" checkbox turns them off. Alerts
never throw — a failed send is logged, the lead is still saved.

**Buyer confirmation.** The buyer gets their own email at once
(`src/lib/lead-confirmation-email.ts`): "Your request was sent to
<developer>", how they'll be reached, the developer's phone / email /
WhatsApp button, the listing link and My enquiries; Reply-To is the
developer's email so a reply goes straight to them. Always sent to the
address the buyer typed (test routing only concerns the developer's side);
brochure requests skip it because `/api/leads` already emails the
brochure. Logged on the lead as channel "buyer confirmation".

**Test routing — a trial inquiry can't reach a real developer.**
`resolveLeadAlertRouting` redirects the email to the test inbox, prefixes
the subject `[TEST — not sent to <developer>]` and skips WhatsApp when any
of these hold: not the production deployment (local dev and Vercel
previews — `VERCEL_ENV !== 'production'`; `LEAD_ALERTS_LIVE=true` forces
live); the admin switch **Lead alert settings → Mode = Test** (`/cms`
Settings; a red banner sits on the dashboard while it's on); the buyer
email is an admin account's email or on a test domain (resend.dev,
example.com, example.org/.net, test.com, mailinator.com); or
`LEAD_ALERTS_OVERRIDE_TO` is set. Test inbox: Lead alert settings → Test
inbox, else `LEAD_ALERTS_TEST_INBOX`, else delivered@resend.dev. So to QA
on the live site either flip the switch, or submit with your admin email
or a resend.dev / example.com address.

**WhatsApp Cloud API setup** (`src/lib/whatsapp-cloud.ts`; email works
without it): in Meta Business Suite create an app with the WhatsApp
product, add/verify the sending number, create a System User with a
permanent token, then set `WHATSAPP_ACCESS_TOKEN`, `WHATSAPP_PHONE_NUMBER_ID`
on Vercel. Business-initiated messages must be templates, so create and
submit one named `lead_alert` (language `en`, category Utility) with this
body and a URL button:

```
New lead for {{1}}
From: {{2}} ({{3}}) — prefers {{4}}
"{{5}}"
```
Button: *Open lead* → `https://www.lankanewhomes.com/cms/{{1}}` (dynamic URL).
Optional env: `WHATSAPP_LEAD_TEMPLATE` (default `lead_alert`),
`WHATSAPP_TEMPLATE_LANG` (default `en`), `WHATSAPP_API_VERSION` (`v21.0`).

**One-tap reply links = the answer signal.** The alert's Reply on
WhatsApp / Call / Email buttons are signed links
(`src/lib/lead-reply-links.ts`, HMAC of lead id + channel with
`PAYLOAD_SECRET`) through `/api/leads/reply`. A tap moves a "New" lead to
Contacted (stamping the response time and re-judging the badge), records
a `reply_events` entry and `first_reply_via`, then forwards — WhatsApp as
a redirect to wa.me, Call / Email via a tiny "✓ Marked as contacted" page
that opens tel: / mailto:. So replying the way developers already do is
what counts; changing the status in the CMS still works too
(`first_reply_via: cms`).

**Lead activity (admin).** `/cms/lead-activity` (nav link, admins only;
`src/collections/endpoints/lead-activity.ts` + `LeadActivity.tsx`): every
lead in the period with its alert trail (`alert_log`: channel, recipient,
sent/failed, live or test routing), status, first reply channel and
minutes, and a per-developer scoreboard (leads, awaiting, answered, avg
response, within-1-hour %, failed alerts, badge). The scoreboard also shows
whether each developer opens the lead emails (2026-11-15): Emails sent,
Opened ("7 of 16"), Link clicks and an Email reading pill (green "Opens
every one", amber "Opens some" / "Opens hidden, links clicked", red "Never
opened"), counted from the email log's open and click tracking for alert,
brochure-request and reminder emails in the period. Rows expand to the full
trail. The Leads list also shows `first_reply_via`, `response_minutes` and
`alert_summary` as columns. **Origin:** `/api/leads` stores where the
buyer was (`origin`: country / region / city from Vercel's `x-vercel-ip-*`
geo headers, device class, traffic source, referrer —
`src/lib/request-origin.ts`) and each reply tap records the developer's
country / city / device on its `reply_events` entry, so the page shows
"📍 Dubai, United Arab Emirates · mobile · Google Ads" under the buyer and
"from Colombo, Sri Lanka · mobile" on the reply. Blank on localhost and for
hand-added leads; non-LK buyers are tinted amber.

**Lead activity in the dashboard (2026-11-15).** The owner's backend is
`/dashboard`, so the same feed also has a page there:
`/dashboard/lead-activity` (admin only, "Lead activity" in the top menu
group; `_components/LeadActivityPage.tsx`). Dark page hero with Leads and
No reply yet, period buttons (7 / 30 / 90 days, 1 year), four tiles (Emails
to developers, Opened, Reminders sent, Replied), a "By developer" table
and an "Every lead" table: Received, Buyer, Listing, Email to developer
(Sent / Not sent / Failed chip and the address), Opened (chip plus "2 of 3
emails · first 11 Nov"), Reminders ("1 of 2", last time) and Reply. Chips
use `StatusChip`: green opened / replied, amber "Opens some", red "Never
opened" / "No reply". The feed gives each lead `reminders`,
`lastReminderAt` and `emails` (tracked emails matched to the lead by the
buyer and listing in the subject). New backend screens go in `/dashboard`,
not `/cms`.

**Pipeline.** `status` on Leads is New → Contacted → Site visit → Closed
(`new | contacted | site_visit | closed`). The first move off New stamps
`first_response_at` and `response_minutes` (admin-only fields, written
with overrideAccess by `stampFirstResponse`) — that is the number a future
"responds within 1 hour" badge is built on. Status changes are mirrored to
the buyer's Supabase `leads` row via `supabase_lead_id`
(`syncLeadStatusToSupabase`; Supabase labels: New / Contacted / Site visit /
Closed). The `/cms` Analytics dashboard shows the pipeline counts, leads
awaiting reply, average and median first response and the share answered
within an hour (`src/lib/lead-pipeline.ts`, added to `/analytics-summary`).

**"Responds within 1 hour" badge** (`src/lib/response-badge.ts`). Earned,
never entered: over the last 90 days, every lead on the developer's
projects that is at least an hour old is judged; the badge holds when at
least 5 such leads exist and 80%+ were answered (moved off New) within 60
minutes. Unanswered leads count against it once they pass the hour, so
ignoring inquiries loses it. Stored on Developers → `response_stats`
(read-only, admin-only update; mirrored to Supabase as
`respondsWithinHour` / `responseStats`), recomputed when a lead is first
answered (`stampFirstResponse`) and weekly by the analytics-digest cron.
Shown as an emerald pill (`.badge-responder`, kind `responder` in the
hero's `extraBadges`) on project / floor-plan / land heroes, on the
builder card, and on the developer profile header; the Analytics
dashboard shows the standing ("3 of 5 leads judged · 100% within the
hour"). Thresholds are the constants at the top of that file.

**"Verified Developer" and "★ Featured" badges (2026-10-05).** Two separate pills, both `.badge-verified` / `.badge-featured`
based. "✓ Verified Developer" (cyan, `.badge-verified`) is free and earned by confirming a company-domain email
(`Developer.domainVerified`); "★ Featured" (gold, `.badge-featured`) is the paid pill for any active paid tier. The paid
pill never says "Verified"; verification never depends on payment. Display rules (none / verified / featured / both),
tooltips, surfaces and revocation are documented in `docs/verified-builder.md`; copy is in `src/lib/developer-badges.ts`.
The older `Developer.verificationStatus` select no longer drives any badge. Not related to `Project.isVerified` (the
per-listing verification checklist).

## Follow -> notification digest (weekly, buyer-facing)

Completes the promise on `/account/developments` ("see their new units and
price changes here" — was previously just placeholder copy, nothing was
ever sent). Runs from `src/lib/follower-digest.ts`, called from the
existing weekly analytics-digest cron (`/api/cron/analytics-digest`, same
Monday-08:00-UTC trigger as the developer digest and the response-badge
sweep) — no separate `vercel.json` cron entry, and no Payload instance:
followers are Supabase Auth buyers (`public.saved_developers`), not
Payload accounts, so this whole feature reads/writes Supabase directly and
sends mail via a plain `nodemailer` transport (the same `SMTP_*`/
`EMAIL_FROM` env vars Payload's adapter uses).

**Mechanism**: `project_notification_snapshots` (one row per project)
stores the last-notified `starting_price_lkr` / floor-plan count /
available-units / construction-update count. Each run diffs current
values against the snapshot — a project with no snapshot yet is seeded
silently (first run never "changes" against nothing) — then every project
gets its snapshot refreshed at the end, changed or not, so next week
diffs against today's reality.

**What counts as a change**: price change (either direction); floor-plan
count or available-units *increase* only (a decrease means units sold,
not newsworthy); a `constructionUpdates` count increase (newest 1–2
entries included, via the same `sortConstructionUpdates` helper the
timeline section uses, so "newest" means the same thing in both places).

**Preferences**: `profiles.notify_email` gates whether a follower gets
anything at all; `notify_price_changes`/`notify_new_properties` further
gate those specific lines. Construction-update lines have no dedicated
preference flag — always included once `notify_email` is on (a
deliberate default, since there's nowhere in Settings to toggle that
specifically). One email per follower per week, not one per project —
all of a buyer's followed developers' changes are grouped into a single
digest (`renderFollowerDigestEmailHTML`, `src/lib/follower-digest-email.ts`).

**Test routing**: reuses the same non-production guard as lead alerts
(`isProductionDeployment`, exported from `src/lib/lead-alerts.ts`) — a
local/preview run redirects every send to the test inbox
(`LEAD_ALERTS_OVERRIDE_TO`/`LEAD_ALERTS_TEST_INBOX`/`delivered@resend.dev`)
with a `[TEST — would go to …]` subject prefix, same as a lead alert would.
No new alert channel in this codebase is exempt from that guard.

## Listing completeness to-do

`src/lib/completeness.ts` is the single checklist (28 checks, equal
weight) behind `completeness_score`, the to-do panel at the top of the
project form (`CompletenessTodo`, a `ui` field reading live form values via
`useAllFormFields`) and the "Finish your listings" panel on the `/cms`
dashboard (`ListingTodoPanel` ← `/payload-api/listing-todo`, scoped to the
developer's own projects). Each unfinished item shows what it adds:
`SCORE_POINTS_PER_ITEM` to the score and `RANKING_POINTS_PER_ITEM`
(score × `COMPLETENESS_WEIGHT` from the ranking formula) to the ranking.
Adding a check: append to `COMPLETENESS_CHECKS` with an imperative label
("Add per-plan prices") and a hint naming the tab/field — every score on
the site changes on the next save, which is intended. The per-plan checks
(price, floor area, image, view + handover condition, units available) are
how the 2026-09-08 floor-plan fields get filled without chasing anyone.

## Floor plan preview pages (owner 2026-12-10)

The floor plan pages of a DRAFT listing 404 on the public site. `/listing-preview/<slug>/floor-plans/<plan-slug>` shows them with the same components (no view tracking, noindex, no similar-listings strip) so a draft can be reviewed plan by plan. The listing preview header now shows the same badge row as the live page.

## Key Features lines that only some floor plans have (owner 2026-12-10)

Stored on the project with the types in the value ("Type C only", "Types B to G", "Types A, D and G"). The project page shows the text as written. A floor plan page (`src/lib/plan-scoped-features.ts`) shows "Yes" on a plan that has the feature and hides the line on a plan that does not (no "No"). Plans without a type letter in the name are unaffected.

## Sold Out badge (owner 2026-12-10)

A listing whose availability badge is "Sold Out" (set as the free-text Other on the Availability Badge, e.g. Aquaria) shows a red `.badge-sold-out` pill in the hero badge row, beside Contact for pricing and the location badge. Listing page and preview only.

## WhatsApp click-to-chat

Developers' Social Links → WhatsApp (a number in any format, or a wa.me
link) becomes a green **WhatsApp** button beside "Request info" in the
hero (desktop actions + mobile bar), a labelled row on the builder card
(`StatsContactCard`, dropped from the social icon strip so it isn't shown
twice) and a line on the sales-center card. `src/lib/whatsapp.ts`
normalises the number (local 07x → 947x) and builds the wa.me link with an
opener naming the project and plan. Clicks log a `whatsapp_click`
Analytics event (`/api/events/whatsapp-click`), bump
`whatsapp_click_count` on the project and show as "WhatsApp clicks" on the
dashboard — same path as phone clicks. No number, no button.

Developer profile pages (`/developers/<slug>`, owner 2026-12-09): the WhatsApp icon in the social strip is replaced by a green **WhatsApp** button under "Follow developer" (`.developer-profile-whatsapp-button`), for every developer except Maison Ceylon, which keeps the icon. Clicks still log `click_whatsapp_profile`.

## Move-In Year picker (CMS)

`completionYear` on Projects is still a plain number in the database, but
the admin form renders it with `YearPickerField`
(`src/components/payload/YearPickerField.tsx`) — Payload's own `DatePicker`
element in react-datepicker's year-grid mode, so it looks like the
Sales-started / Construction-started pickers beside it. It stores `2030`,
not a date, so the Supabase sync, `isUpcomingMoveIn` and the "Move in 2030"
badge are untouched. The grid pages in blocks of 15 years (2026–2040 first,
earlier years one "previous" click back); range 2000 to this year + 15.
Reuse it for any other field that stores a bare year: point
`admin.components.Field` at it and regenerate the import map
(`npx tsx scripts/generate-payload-importmap.ts` — that script loads
`.env.local` itself and refuses to run without `R2_*`, because a map
generated without the R2 plugin registered loses
`S3ClientUploadHandler` and the whole admin renders blank).

Related fix (2026-09-08): the admin "create" view asks collection `create`
access for permission with an empty `data: {}`; `ownDeveloperAccess` used to
read that as "developer not owned" and every developer got an Unauthorized
page instead of the project form. It now only checks the relation when one
is actually submitted, and Projects' `beforeValidate` fills `developer` in
for developer users who leave it blank.

## Project wizard step isolation (admin, `ProjectWizard`)

`ProjectWizard` (`src/components/dashboard/components.tsx`) shows exactly one
step's content at a time — clicking a step in the left nav (`selectStep`)
shows only that step's fields; every other step's box is hidden via a
`stepVisible(index)` helper (`step === index ? "" : "hidden"`) appended to
its className. Sections stay **mounted** (never conditionally unmounted) so
uncontrolled/ref-backed inputs on a step you've navigated away from don't
lose their in-progress value — only CSS `display: none` (Tailwind `hidden`)
toggles visibility.

Each of the 13 steps keeps a distinct colored box (`border-{color}-200
bg-{color}-50`): slate (Project Information), emerald (Location), amber
(Pricing), cyan (Apartment Details), purple (Amenities), pink (Key
Features), lime (Gallery), yellow (Floor Plans), indigo (Neighborhood), teal
(Contact), fuchsia (SEO), violet (Preview), orange (Publish). A few steps
have more than one colored box (e.g. Project Information also covers the
slate "Badges" box and the rose "Connected Pages" box; Apartment Details
also covers Parking and the Floors/Carpark/Avg floor area box) — every such
extra box carries the same `stepVisible(N)` call as its parent step so it
hides/shows in lockstep. The Neighborhood step holds the "Nearby places"
editor (feeds the public `NeighborhoodSection` accordion) — moved out of
Location, which keeps only the cascading Province/District/City/
Neighborhood-name dropdowns. The Key Features step holds the left-tab
indoor/outdoor/other editor described above — moved out of Amenities, which
keeps only the building-amenity checkboxes.

**Convention going forward:** a new field group belongs inside an *existing*
step's colored box (tagged with that step's `stepVisible(N)`) rather than a
new untracked sibling div — an untracked box with no `stepVisible` call would
stay visible on every step, breaking the single-step-at-a-time behavior. If a
group is genuinely a new step, add it to the `steps` array, give it a new
`sectionRefs.current[N]` + unused color, and update every index after it.

`LandWizard` (`src/components/dashboard/land-wizard.tsx`) is a second,
separate wizard for the `Land` inventory type, built from scratch using this
same step-isolation shape (`stepVisible`, one colored box per step) rather
than the older scroll-to-anchor approach — any brand-new wizard should start
from this pattern directly instead of the pre-Neighborhood-step version.

## Stats chips vs fact sheet (project, floor-plan, plot pages)

**Project page facts row (owner 2027-01-02, replaces the chip order below on
project pages only):** `ProjectStatsChips factsRow` inside
`stats-row.module.css` `.row`. Price first (banknote icon), then up to six
facts (up to eight since 2027-01-02) in this order: Property type · Beds · Baths · SqFt · Parking · Balcony (size range from the floor plans, label "Balcony, SqFt", else "Yes" from Key Features; replaced District 2027-01-02)
(beds/baths worked out from the floor plans; Listing status left out, the
badge shows it, and so do Building/Construction status (left out 2027-01-02); other picked facts, then Move in · Floors · Total Units ·
Floor plans · Building status · Ownership fill gaps). White boxes, thin
square-ended 28px icon on top, 14px value, 12px label aligned to the bottom,
on a beige (#f4f1ea) background with thin grid lines. One line on computers;
tablets price across the top then 3 across; phones price across the top then
2 across, price + first six facts (computers show up to eight); an odd last box goes full width on phones, and only the price (never a fact) spans the top. A long parking note shows as "Available" (the fact
sheet keeps the full text); "(total area)" moves into the label ("SqFt, total
area"). Icons come from `facts-row-icons.tsx`: drawn with straight lines and square corners only, no rounded corners or curves (owner 2027-01-02: "make sure the icons all don't have radius"); a new fact needs a square icon there. Floor plan and land plot pages keep the old chips.

Two places on a detail page list facts: the icon **chips** right under the
hero (`ProjectStatsChips`, `.listing-hero-stats-chips`) and the 2-per-row
**fact sheet** under Overview (`ProjectNarrativeDetails`,
`.project-fact-sheet`). The split, decided 2026-09-07:

- **Chips = the listing-card facts** a buyer filters on — short, one-line
  values only. Project default (max 8 desktop, first 6 on mobile, in this
  order): Price range · Property type · Beds · Baths · SqFt · Listing status ·
  Move-in year · Total units. **Overflow** (added 2026-09-08): when a default
  has no data the next of Floors · Construction status · Ownership · Parking
  · Units available · Floor plans · Sales started fills the slot, so the row
  stays full. Land plot pages: Price · Property type · Plan type · Beds ·
  Baths · Perches · Status · Move-in year, overflow Ownership · Interior size
  · Balcony · Parking. (Project floor-plan pages have their own set — see
  "Floor plan page facts & chips".)
- **Fact sheet = the full reference table**, in this fixed order (set by the
  owner 2026-09-07): Property type · Listing status · Construction status ·
  Sales started · Move-in year · Price range · Avg unit price · Per SqFt
  (Avg) · Incentives · Total units · Units available · Units sold · Floors ·
  Floor plans · Beds · Baths · SqFt · Avg floor area · Ceilings · Ownership ·
  Parking · Carpark levels · Security · Electricity · Tap water · Address ·
  Road · Area · Neighborhood · District — then the rows that weren't in that
  list: Construction started, Developer, Architect, Marketing company, Sales
  company, Interior designer (profile links). A row is skipped when its
  field is empty. Units available/sold come from the `availableUnits` /
  `soldUnits` fields, never from counting plan types; "Per SqFt (Avg)" is the
  developer's `averagePricePerSqft` text, never computed.
- **Mobile fact sheet (≤980px)** is a shorter list in its own order
  (`MOBILE_FACT_SHEET_ORDER`): Property type · Listing status · Construction
  status · Move-in year · Price range · Per SqFt (Avg) · Beds · Baths · SqFt ·
  Total units · Floors · Ownership · Parking · Address · Neighborhood ·
  District. Both tables render (`.project-fact-sheet-desktop` /
  `.project-fact-sheet-mobile`); CSS shows one per breakpoint.
- **Column-major fill**: the two columns fill top-to-bottom — first half of
  the ordered list down the left column (top priority), second half down the
  right (least) — not left-to-right across each row.
- **Repeating is fine for headline facts** (Price range, Beds, Baths, SqFt,
  Listing status, Total units/Floors appear in both). Long text (Address,
  Electricity, Tap water, Ceilings, Security) never becomes a chip by
  default — Address is already in the hero location line.
- **One name per field, everywhere** (chips, fact sheet, admin picker):
  "Move-in year" (not "Move in" / "Completed in"), "Construction status" (not
  "Building status"), "Property type" (not "Building type" / "Project type"),
  "Total units". Chip *keys* are the stored picker enum values and never
  change; the display name comes from `STAT_DISPLAY_LABEL` in
  `components.tsx`, and the Payload options carry matching `label`s.
- **No derived numbers as chips**: "Per SqFt (Avg)" (price ÷ first plan's
  size) is retired. The only derived value is the project SqFt range, which
  is just min–max of the developer's own per-plan sizes
  (`deriveFloorAreaRange` in `project-store.ts`) and is overridden by a typed
  `floorAreaRange`.
- The per-project admin pickers (`desktopVisibleStats`, `mobileVisibleStats`,
  `floorPlanVisibleStats`) still override everything (cap 10) — the defaults
  only apply when a picker is empty, so a new project looks right unconfigured.
- Mobile: `.stats-chips-mobile-limited` on the wrapper hides chips without
  `.mobile-stat-visible` at ≤980px. The land page's hand-built chip row
  doesn't use the wrapper class and is unaffected.

## Amenities section — show-all, and what counts as an amenity

`AmenitiesShowcaseSection` renders the first 8 amenities and a "Show all
amenities (N)" button (same `.plans-more-btn` as the floor-plans section)
for the rest — it used to be a silent `slice(0, 8)`, so a listing with 21
published amenities (Waterfall Residencies) showed 8 with no hint the
others existed. The list column is already `max-height: 540px; overflow-y:
auto`, so the expanded list scrolls rather than stretching the section.

**Amenity vs. Key Feature (owner rule, 2026-09-11):** any shared or on-site
facility — pool, kids pool, gym, roof terrace, jogging track, BBQ area,
clubhouse, courts, playground, concierge, pet-friendly, etc. — is an
*Amenity* (the fixed `AMENITY_NAME_OPTIONS` vocabulary in
`shared-fields.ts`; extend it when a developer publishes a real facility
that isn't there, keeping the type union, `amenityIcons` map and
`AMENITY_SYNONYMS` in step). Key Features is for per-unit build/finish
content, and each item must be `Field: value` — the source is the
brochure's "Specifications" page (Sub Structure / Roof & Ceiling / Finishes
/ Plumbing / Doors & Windows / …), not the website's loose bullet list.
Enum values can't contain an apostrophe (Drizzle's `ALTER TYPE … ADD VALUE`
emits it unescaped and fails) — hence "Kids Pool", not "Kids' Pool".

## Hero grid vs. amenity / plan images

`ProjectHero` builds its photo grid and lightbox from `heroImage` + `gallery`,
but skips any gallery item whose URL is under `projects/<slug>/amenities/` or
`projects/<slug>/floor-plans/`. Those folders are for images the Amenities
section (matched by label) and the Floor Plans section pick up — a pool
table or a gym render is not a property photo (owner's call, 2026-09-08).
So when mirroring a developer's images: exterior / interior / beach / street
photos → `gallery/`, facility photos → `amenities/` with the amenity name as
the label, plan drawings → `floor-plans/`.

## Floor plan page facts & chips

**Floor-plan pages show the plan's own data and only real floor-plan images
(owner, 2026-09-21).**
- The "Pricing and fees" block on a plan page (`PricingInformationLayout`
  with its `floorPlan` prop) shows that plan's own "Starting price", only that
  plan's line under "Plan prices", and the project's "Average price per sqft"
  — not the whole project's list (the project page keeps the full list). A plan
  with no price of its own falls back to the project's starting price and
  shows no plan-price line.
- A plan with no floor-plan image shows a neutral **"Floor plan coming soon"**
  notice (owner, 2026-09-21) — never the building's hero/gallery photo as a
  stand-in. On the plan card (`PlansAndHomesSection`) it is a grey block in the
  figure with the availability pill still overlaid
  (`.plans-home-image-placeholder`); on the plan page it fills the hero media
  frame (`.listing-hero-plan-placeholder`; `ProjectHero` builds an empty
  `photoItems` when a `floorPlan` has no image). The text is translated
  (`"Floor plan coming soon"` in `listing-strings.ts`). Store
  `averagePricePerSqft` as a display string such as "Rs. 40,000" — it is shown
  as-is.

**Pricing card holds everything a buyer pays or earns — not the description or
Key Features (owner, 2026-09-21).** Developer pricing data goes in the
Pricing tab fields, never in prose: payment schedule → `paymentPlanItems`
(one line per step, "Deposit Structure" card); extras a buyer can add for
more money → `pricingAddOns` [{label, value}] ("Optional add-ons" in the
"Pricing and fees" card — not a Key Features group); the developer's own
rental-yield projection → `rentalIncome` ("Expected rental income", worded as
the developer's projection, never ours); currency/conversion and purchase
terms → `pricingNotes` (small grey lines at the foot of the card, e.g. "Prices
published in USD by the developer ($312,000); converted to LKR at 1 USD =
333.64 (XE.com, 2026-09-17)…"). Bedroom/bathroom counts go in the project's
`bedrooms`/`bathrooms` so the Beds/Baths stat chips show — not as a Key
Features row. Likewise a developer's own qualifier for the property type or
listing status ("Off-plan villa, turnkey", "Available off-plan, selected
plots") goes in `typeNote` / `statusNote`, printed after "Property type" /
"Listing status" in the fact sheet — not as Type/Status rows in Key Features.

Three developer-published extras added 2026-09-08, all on `FloorPlan` and
all rendered as fact-sheet rows only when set: `floorAvailability`
(per-floor sold/available → "Available floors: 2, 28 (of 28 floors)"; skip
it when a tracker shows every floor sold on a project that is still
selling — that's a placeholder), `planDocuments` (the developer's own
"Download floor plan ft² / m²" files → "Downloads" links) and `landPerches`
(villa plot size → "Land extent: 8.15 perches").

The floor-plan detail page (`/projects/{slug}/floor-plans/{plan}`) shows
*plan-level* facts, not the project's — `FloorPlanStatsChips` +
`FloorPlanFactSheet` in `src/components/marketplace/floor-plan-facts.tsx`,
set by the owner 2026-09-08. Every value is a field on the plan in Payload
(Projects → Floor Plans); empty fields drop out; nothing is derived (Price
per SqFt is the developer's own figure, never price ÷ size).

- **Chips** — desktop max 8: Plan type · Beds · Baths · View · Aspect ·
  Furnishing · Quick move-in · Availability. Mobile max 6: Plan type · Beds ·
  Baths · View ("Sea", not "Sea View") · Quick move-in ("Quick MI") ·
  Availability — aspect is desktop-only because view already says what a
  buyer cares about. When a primary chip has no data the overflow list
  fills in, in order: Handover condition · Parking · Maid's room · Corner
  unit. Two rows render; CSS shows one per breakpoint
  (`.stats-chips-desktop-only` / `.stats-chips-mobile-only`).
- **Fact sheet** — desktop order: Plan type · Beds · Baths · Ensuite baths ·
  Powder room · Total SqFt · Interior SqFt · Balcony · Balcony SqFt · Terrace SqFt ·
  Ceiling height · Floor range · Aspect · View · Price LKR · Per SqFt ·
  Maintenance / mo · Deposit · Parking · Parking type · Storage · Utility
  area · Maid's room · Pantry · Handover condition · Furnishing · AC
  provision · Hot water · Floor finish · Units in plan · Units available ·
  Availability. Mobile order: Total SqFt · Interior SqFt · Balcony · Balcony SqFt ·
  Per SqFt · Maintenance / mo · Floor range · View · Ceiling height ·
  Parking · Storage · Utility area · Maid's room · Handover condition ·
  Furnishing · Units available · Availability. Column-major, same table
  shell as the project fact sheet.
- **Balcony row** (owner, 2026-09-21): "Balcony: Private balcony". It is not
  a plan field — it comes from the project's Key Features when an item's
  field is "Balcony"/"Balconies" (or the value is just "Private / Wraparound
  balcony"), split out by `src/lib/balcony-features.ts`. The plan page shows it
  in the fact sheet and drops that item from its Key Features (no duplicate);
  the project page's Key Features keep it. Passing mentions in other fields
  ("Finishes: … balconies … tiles") are left alone. Applies to every plan of
  a project that carries such an item (7 projects on 2026-09-21: Rush Court 5, Rush Tower 2, Rush Metropolis, Maimoona Residencies, Street Rush Residencies, Imaarat, and Rush Residencies Colombo 6, whose page was not live at the time).
- **All-floor-plans page** (`/projects/<slug>/floor-plans`): same shell as the
  project and plan pages — `ProjectHero` (back link, WhatsApp, badges), then
  everything inside `.project-page-content` (stats chips, the plan grid, the
  builder/contact card, similar listings). The hero's Overview / Pricing / Key
  Features / Amenities / Neighborhood links point at the project page
  (`sectionNavBase`), because those sections don't exist here. Without the
  wrapper the grid ran edge to edge.
- The admin `floorPlanVisibleStats` picker no longer affects these pages
  (only land plot pages, which still use `ProjectStatsChips`).

## Similar listings (bottom of every detail page)

The last section on the project, floor-plan, land and plot pages, directly
under the builder/contact card (`StatsContactCard`), is
`SimilarListingsSection` (`src/components/marketplace/similar-listings.tsx`):
the same boxed shell and 4-up card grid as the neighborhood page's "New homes
in …" (`.developer-projects-section` + `ListingGridCard`), titled "Similar
listings". Projects show similar projects, land pages show similar land
(`basePath="/land"`). Ranking lives in `src/lib/similar-listings.ts`
(`pickSimilarListings`): same neighborhood > same city/district > same type >
starting price within ±35% > same status, ties broken by Featured then name,
padded with other published listings so the grid fills. It is pure selection
over existing fields — nothing is computed about a listing — and renders
nothing when there is no other listing to show. On mobile it's one card per
row (`.similar-listings-section .home-card-grid` overrides the shared
`.home-card-grid`'s 2-column mobile default, scoped to this section only —
the homepage/neighborhood/builder grids keep 2 columns). On phones the grey
panel is dropped (the cards themselves stay unboxed, straight on the page) but
the **container** gets a 1px `#e2e2e2` border and `22px 18px` padding — the
same border colour and padding as the developer contact card
(`.stats-contact-card`) directly above it, so the two boxes line up (owner,
2026-09-26; border on the container, not on each card). The row gap between
cards is 44px, not the shared 22px — with no box around each card, 22px left
one card's spec line crowding the next card's photo. Desktop keeps the grey
panel (1px `#e5e5e4` border, `28px 32px` padding). Below the section, phones
reduce `.project-page-content`'s bottom padding from 140px to 48px
(`:has(> .similar-listings-section)`): the 140px exists to clear the floating
bar, but the footer follows this section, so it was just empty space.

## Header order (owner, 2026-10-21)

Desktop header, left to right: logo, search, New Homes / Land / Company, **Log in**. The desktop language dropdown was removed (owner, 2026-11-02: "beside the login on nav delete language"). The EN / සිංහල / தமிழ் switcher remains at the bottom of the mobile menu panel; its `.language-dropdown*` CSS is now unused.


## Developer / company page: cards or rows (owner, 2026-10-24)

On a developer (or company) profile, the Projects / Lands tab shows photo cards (`ListingGridCard`, same as the home page) when the tab has **16
listings or fewer**, and the compact rows (`.developer-profile-row`) when it has more (`CARD_LAYOUT_MAX` in `profile-view.tsx`). Cards are one
full-width card per row on phones (<=640px), two on tablets, three on small desktops and four from 1280px wide (`.developer-profile-cards`) because most visitors are on mobile.
The three front-end marketing badges (`src/lib/marketing-badges.ts`) show on the cards and on the rows.
The card area is a contained box like the home-page listing boxes (owner, 2026-10-24: "styling like other cards", "no radius"): mint box with a
teal grid for projects, light-green box with green lines for land (`.developer-profile-cards`, `.is-land`); white square cards with no border and no
radius, 40px between rows on tablet/desktop, 24px on phones.

## Languages (Sinhala / Tamil listing content)

The header language toggle (`LanguageProvider`, localStorage key
`newhomessrilanka-language`, `en | si | ta`) now reaches listing pages in
two layers:

- **Fixed UI strings** — section headings, nav pills, chip and fact-sheet
  labels, statuses, property types, "From Rs. …", "View more", badges —
  are translated from a dictionary keyed by the English string:
  `src/lib/i18n/listing-strings.ts`. Client components call
  `useListingT()` (`src/lib/i18n/use-listing-t.ts`) and wrap text in
  `t("Beds")` / `tPrice("From Rs. 45 M")`; a server component with one
  heading uses `<T>Similar listings</T>` (`src/components/layout/t.tsx`).
  Unknown strings fall back to English unchanged, so a missing entry never
  blanks the UI. `"3 Bed"`-style values translate the word and keep the
  number.
- **Per-project prose** — summary, highlights and description — comes from
  the project's **Translations** tab in the CMS (`translations.si.*`,
  `translations.ta.*`). `localizedProjectCopy(project, language)` picks
  each field in the current language and falls back to English field by
  field, so a project with a Sinhala summary but no description yet still
  reads correctly. Nothing is machine-translated at runtime.

Fonts: Archivo has no Sinhala/Tamil glyphs, so `--font-app` /
`--font-ref-sans` list "Noto Sans Sinhala" / "Iskoola Pota" /
"Sinhala Sangam MN" and "Noto Sans Tamil" / "Latha" / "Tamil Sangam MN"
after the Latin faces — the browser falls through per glyph. Names,
addresses and numbers stay as entered.

When adding a new fixed string to a listing component, add it to both
dictionaries in `listing-strings.ts` in the same change.

## Land detail page (`/land/{slug}`)

Deliberately reuses the *same* CSS classes as the project detail page
(`src/app/projects/[slug]/page.tsx` via `ProjectHero`/`ProjectStatsChips`/
`ProjectDescriptionSection`/`ProjectNarrativeDetails`/`StatsContactCard`)
rather than inventing new land-specific styles: `.listing-hero-sticky-bar` +
`.listing-hero-nav-back` for the back link, `.listing-hero-grid`/
`.listing-hero-grid-main`/`.listing-hero-grid-side` for the hero photo,
`.listing-hero-panel` + `.listing-hero-title-wrap` for the title/byline,
`.listing-hero-tags` + `.listing-hero-tag-status` for the status pill,
`.listing-hero-stats-chips` for the fact row, `.project-description-shell`
for each body section (Overview, Payment Plan, Site Plan, Gallery, Nearby),
`.project-narrative-shell`/`.project-fact-sheet`/`.project-fact-label` for
the 2-per-row Details table (Project's "fields section" equivalent — land
use, status, district/city/province, road, electricity, water, title, seller
— same table markup as `ProjectNarrativeDetails`), and `.stats-contact-card`
for the seller/contact block. It does *not* reuse `ProjectHero` itself (photo
lightbox, floor-plan/amenities section nav, save-listing button) or
`RequestInfoDialog` (tied to project leads) — those are meaningfully
project-specific; land only needed the shared visual shell.

Land has no floor-plan *types* (it's raw land, not units), so the "Floor
Plans" section's equivalent is a **Site Plan** section: any gallery image
whose label matches `/block\s*plan|site\s*plan|road\s*map/i` renders there
instead of the general Gallery grid — mirrors how `ProjectHero` already
pulls labeled "Block Plan"/"Road Map" images out of a project's gallery for
its own hero pills.

The `id="pricing"` section reuses `PricingInformationLayout`'s exact inline
dot-grid-background card styling (copied inline into the land page rather
than extracted into a shared component, since it stayed simple enough not to
justify the refactor) — "Pricing and fees" card (price, price-per-perch
range) plus a "Deposit Structure" card (payment plan lines).

`land.facilities` (`Land["facilities"]`) is the Amenities-equivalent — plain
checkbox-selected parcel characteristics (Wide Road, Corner Plot, Gated
Community, etc.), not building amenities, rendered as a simple bordered-chip
grid (`src/app/land/[slug]/page.tsx`, mirroring the plain `AmenityGrid`
component's markup rather than the interactive `AmenitiesShowcaseSection`,
which is tightly coupled to `Amenity["name"]`'s fixed vocabulary and
per-amenity gallery-image matching that doesn't apply to land). Land and
plot pages render `KeyFeaturesSection` from `land.unitFeatures` when it has
content and render nothing otherwise — the section is never shown empty.

**Convention going forward:** any new single-item detail page (a future
inventory type beyond Project/Land) should reuse this same class set for the
hero/stats/description/contact shell rather than a new bespoke layout.

## Colors & type

- Neutral palette: Tailwind `stone-*` for body chrome (borders, muted text).
- Accent orange: `#f47b36` (active tab underline, primary CTA buttons — header
  "Sign up", hero search submit, etc.). Not `#ffc52d` — that gold value only
  exists in the unrelated `listing-preview` module and isn't part of the
  main site's palette; don't introduce it into new work.
- Pill palette: green `#1a6b2f`/`#e8f4e8`, blue `#1a53a3`/`#e8f1fd`, red
  `#c0392b`/`#fdeaec`, purple `#4338ca`/`#eef2ff`.
- No serif anywhere on the site — every heading, including listing-page
  H1s, uses the site's default sans stack (`var(--font-ref-sans)`, Archivo).
  A leftover `font-family: Georgia, "Times New Roman", serif` on a listing
  H1 is a bug, not a variant to preserve.

### Type scale

Font: Archivo everywhere (`var(--font-ref-sans)`, set on `body`), standing in
for the original Neue Haas Grotesk reference — new rules should reference
`var(--font-ref-sans)` rather than a hardcoded font name.

- **Major section headings** (a page's own H1 inside a hero/intro panel —
  "Find the City For You", the project detail "Overview" heading,
  "Amenities", "Key Features", "Plans & Homes", the homepage's featured
  listings head): `32px` / `400` weight (not bold) / `1.15` line-height /
  `#1f1f1f`. `26px` on mobile (`max-width: 760px`) — every one of these
  sections should carry this exact mobile size too, not its own one-off
  value. These are two different roles that both currently use an `<h2>`
  or `<h1>` tag depending on the section — match by role (does this
  heading introduce a whole content block on the page?), not by tag name.
- **Body copy / links / list-item labels** ("View more cities", "Explore
  {neighborhood} neighborhood", paragraph text): `14px` / `400` weight /
  `20px` line-height. This is `body`'s own default (`src/app/globals.css`),
  so most text inherits it for free — only re-declare it explicitly on an
  element that needs to survive being nested inside something with a
  different font-size (e.g. a link sitting inside a larger heading block).
- **Small emphasized labels** (stat-chip values, card sub-headings):
  `14px`–`15px` / `600` weight. Amenity names specifically are the same
  size but `400` weight (not bold) — `.amenities-showcase-item-copy
  strong`, despite the tag.
- **Muted meta/caption text** (stat-chip labels, hours-of-operation rows,
  helper text under an image): `12px`–`13px` / `400` weight.
- Never jump a label past ~15px on a narrower breakpoint just because
  there's more vertical room — that was the bug in
  `.amenities-showcase-item-copy strong` (15px desktop, mistakenly 20px on
  mobile). A mobile override should only change a size when the *mobile*
  layout specifically needs it (e.g. a hero H1 shrinking to fit), not as a
  reflex — when in doubt, carry the desktop size over unchanged.

**Convention going forward:** before sizing any new small label/link, check
this scale first and reuse the closest existing value instead of picking a
new one — and when two elements are meant to look identical (e.g. two
"explore more" links in different sections), give them the *same CSS class*
rather than duplicating the declaration, so a future edit to one style
updates both automatically.

## Where things live

- Shared detail-page hero/nav: `src/components/marketplace/components.tsx`
  (`ProjectHero`, `ProjectDescriptionSection`, etc. — most take override
  props rather than being duplicated per page). `ProjectHero`'s media pill
  bar (Photos/Videos/Map/Plots/Road Map/Block Plan/Street View) is the
  pattern for "extra media that isn't a whole page section" — Block Plan
  images, Road Map images, and (land-only) video links surface there via
  optional `roadMapImages`/`blockPlanImages`/`videoLinks` props (each opens
  the shared lightbox) rather than as standalone sections lower on the page.
  Projects also have their own `blockPlanImages`/`roadMapImages` array
  fields (same shape as Land's, added 2026-09-10) — pass them the same way
  (`roadMapImages={project.roadMapImages ?? []}`) at every `ProjectHero` call
  site for a real project (`projects/[slug]/page.tsx`,
  `components/listing-preview/listing-preview.tsx`; the per-floor-plan
  sub-page deliberately doesn't, same as Land's plot sub-page). When the prop
  is empty, `ProjectHero` falls back to scanning `project.gallery` for a
  single item labeled `/block\s*plan/i` / `/road\s*map/i` — a project with
  older, label-matched gallery photos (rather than the dedicated fields)
  still gets one pill each this way, just not more than one image per type.
  Prefer the dedicated fields for anything new: they support multiple images
  and don't depend on an exact label string. A gallery photo sitting under a
  `/block-plan/` or `/road-map/` R2 folder isn't picked up by either
  mechanism automatically — folder placement is just a storage convention,
  someone still has to either label it correctly or move it into the
  dedicated field (`scripts/_tmp-migrate-blockplan-roadmap.ts`, since
  deleted, did this in bulk for the Prime Lands/Rush batch).
- Listing/category page system: `src/lib/listing-categories.ts`,
  `src/components/marketplace/listing-shell.tsx`,
  `src/components/marketplace/listing-page.tsx`,
  `src/components/marketplace/map-pane.tsx`.
- Map sidebar: `src/components/marketplace/map-sidebar.tsx`,
  `src/lib/use-compare.ts`, `src/lib/use-saved-searches.ts`,
  `src/lib/use-recent-views.ts`, `src/app/api/recent-views/route.ts`,
  `src/app/api/compare/route.ts`.
- Admin/developer dashboard pages all share one wrapper pattern
  (`grid gap-4 px-4 pt-6 pb-16 lg:grid-cols-[220px_1fr] lg:px-6 lg:pt-8` +
  `DashboardSidebar` + `DashboardHeader`) — keep new admin pages consistent
  with this rather than custom padding per page.
- `/dashboard` sidebar (`AppShell.tsx`, tokens in `dashboard.css`; owner, 2026-11-16, "different design, make it fast, change the logo"):
  dark ink panel (`--d-side` #14161b) full height, no outer padding, the lowercase white logo
  (`/brand/lankanewhomes-logo-white.png`, 42px tall) at the top, open page = solid orange (`bg-brand`) rounded pill,
  groups as plain rows with their pages on a thin left guide line, white badges. The clicked page lights up at once
  (`going` state) before the new page arrives, and the leads count refetches at most once a minute.
- Home "Search by price" (`.price-search-section`, `home-client.tsx`): lilac box with the five home price bands, and since 2026-11-17 a second row
  "Land for sale" with three sage-green boxes (`.price-band-land`, #e8ede2, the land colour) for under 10M, 10M to 30M and over 30M, linking to
  `/search?q=land under 10M` etc. Land with only a per-perch price has no total and is left out of the bands; bands with no plots are hidden.
- `/dashboard` developer page, "Emails & contact" tab (`DeveloperEmailLog.tsx`; owner, 2026-11-18): one timeline of everything sent to or heard from the
  developer, newest first, with filters All / Emails / WhatsApp / Instagram, phone, other. It merges the email log (automatic site emails, with opens and
  clicks), the Outreach log (emails typed by hand in the mailbox, and replies), WhatsApp messages and the manual "Other contact" notes.
- Mail (`/dashboard/inbox`, Google Workspace since 2026-11-18): ONE mailbox (`rupan@`, env `GOOGLE_MAIL_PRIMARY`) with support@, developers@ and no-reply@ as aliases
  (owner chose the cheapest option). The compose "From" menu lists the mailbox and its aliases; `aliasesFor()` in `src/lib/mail/index.ts` is the list.
- `DashboardSidebar` (in `src/components/dashboard/components.tsx`) renders
  `ADMIN_NAV_LINKS` by default — a single shared list. Add a new admin
  section there once rather than editing every `/admin/*` page's inline
  `links` array (that duplication is what caused the nav to drift out of
  sync across pages before this convention).
- `RequestInfoDialog` (`src/components/marketplace/components.tsx`) has a
  `variant?: "standard" | "inquiry"` prop. `"inquiry"` swaps in the "Send us
  your inquiry" copy/field order (Name, Email, Contact Number with a fixed
  🇱🇰 +94 prefix, Message, a "keep me posted" opt-in) — currently used only
  on the land detail page via `ProjectHero`'s and `StatsContactCard`'s own
  `requestInfoVariant` prop. Everything else keeps the original "Contact Us"
  layout. The dialog's own chrome/colors (centered modal, orange accent)
  were kept as-is rather than copying a reference screenshot's slide-out
  panel — only field content/copy was matched.
- Partner directories linked from a project's "Connected Pages" section
  (architects, marketing companies, sales companies, interior designers) all
  share one `CompanyProfile` shape (`src/types/index.ts`), one store factory
  (`src/lib/company-profile-store.ts`), one API route factory
  (`src/lib/company-profile-api.ts`), one admin form
  (`src/components/dashboard/company-profile-form.tsx`), and one pair of
  public list/detail views (`src/components/marketplace/company-profile-views.tsx`,
  a client component — needed because it renders `SOCIAL_ICON` lookups from
  `marketplace/components.tsx`, a `"use client"` module, and indexing into a
  client-module export from server code silently resolves to `undefined`
  rather than the real value). `CompanyProfile.officeHours` reuses the same
  `OfficeHoursEntry` shape/editor as `Developer.officeHours` — the
  `OfficeHoursEditor`/`buildInitialOfficeHours`/`weekDays` helpers
  (`src/components/dashboard/components.tsx`) and the `formatOfficeHours`
  formatter (`src/lib/format.ts` — deliberately in a non-`"use client"`
  module so both server and client components can call it directly) are
  shared rather than re-implemented per entity type. Construction companies
  predate this convention and stay separate (they have their own category
  sub-pages) — don't fold them in without asking.
- SEO/keyword conventions: `docs/seo-strategy.md` (separate file — that one
  is about metadata/keywords/URLs, this one is about visual/UI patterns).

## Payload admin (/cms) sidebar groups

Every collection sets `admin.group` so the `/cms` sidebar reads as named
sections instead of one flat alphabetical list:
- **Users & Team**: Users, Team Members
- **Properties**: Projects, Lands, Neighborhoods
- **Companies & Professionals**: Developers, Construction Companies, and the
  four `directoryCollection()`-built directories (Marketing Companies, Sales
  Companies, Architects, Interior Designers) — the group is set once on the
  shared helper (`shared-fields.ts`) rather than per file for those four.
- **Leads & Engagement**: Leads, Saved Listings, Reviews
- **Business**: Payments, Placement Pricing, Analytics
- **Content**: Articles, Media, Hero Slides

Globals aren't part of this — Payload lists them in their own sidebar
section regardless of collection groups. `LeadAlertSettings` already sets
`admin.group: 'Settings'` (predates this pass); `SiteSettings` stays
ungrouped, which is what puts it under the default "Globals" heading. When
adding a new collection, put it in the matching group above rather than
leaving it ungrouped (ungrouped collections get dumped in an unlabeled
overflow section above the named groups).

## /for-developers (developer-acquisition landing page)

First standalone marketing/B2B page on the site (2026-09-09) — not a
filtered listing page, so it doesn't follow the config-driven
category-page factory pattern; it's plain server-rendered JSX with no
client component (the page has no interactivity that needs JS — a small
CSS-only badge preview is the only "demo" element).

**Visual pattern, new for this page but meant to be reused** for any future
marketing/landing page: a dark hero (`#1c1c20`, matching the footer, white
text, orange `#f47b36` eyebrow/CTA) bookended by a matching dark closing CTA
band, with light `.fd-section` content bands in between reusing the
existing `.{feature}-shell` light-card look (`#f7f7f6` background, `#e5e5e4`
border) rather than inventing a new palette. Class prefix `.fd-*`.

**Content rule for any future page like this**: no invented statistics,
testimonials, "trusted by" logos, or dollar figures — there's no
authoritative live count of developers/projects/leads anywhere in the
codebase to cite, and `PlacementPricing`'s current rows are seed-script
placeholder prices, not real rates (see `scripts/seed-placement-pricing.ts`
header comment). Every claim on the page traces to a real, currently-live
mechanic (lead alerts with one-tap reply links, the `Developer.verification_status`
badge, `response_stats`-driven "Responds within 1 hour" badge, the
Analytics dashboard, free WhatsApp click-to-chat, the brochure/website
import tool, the completeness-score ranking boost, the follower digest) —
lean on specific real mechanics instead of social proof that doesn't exist
yet.

Linked from: footer brand-column CTA, footer "For developers" column (new
"Why list with us" link, above "Register"/"Developer login"), and
`/about`'s developer paragraph. All three used to jump straight to the bare
`/developers/register` form.

**Superseded 2026-09-13**: `/for-developers` was rebuilt as a fully separate
premium/editorial page — warm paper background, near-black text, the same
brand orange used sparingly, Fraunces serif (scoped via the page's own
`next/font` variable) for headlines only. New, unrelated `.fdv-*` class
namespace; the `.fd-*` system above is untouched and still used as-is by
`/web-design`. Every photo on the page is a real project's own image
(hero/gallery/floor-plan/road-map assets pulled live via `getProjectBySlug`
for a few named real slugs), never stock or a mockup graphic, and the
closing "live listings" section renders actual `ListingGridCard`s for real
published projects, not fabricated examples — same "no invented stats"
rule as above, just applied to a new visual system.

**2026-09-18 addition**: two sections that had been present but too plain
to be persuasive were rebuilt to actually make the case to a builder:
- `.fdv-badges`/`.fdv-badge-grid`/`.fdv-badge-card` — a real showcase of
  the site's actual badge pills (Verified, Responds within 1 hour,
  Featured, Premium, Move-In Now, Quick Move-In), rendered with their real
  production CSS classes plus one shared `.fdv-badge-pill` helper that
  supplies pill shape (those classes normally get their shape from a
  parent row like `.stats-contact-card-badge`/`.home-card-badge-row`, so
  they render as bare colored text without it) — each with a one-line,
  factually accurate description of how it's actually earned. No invented
  badges.
- The old "Developer control" panel (`.fdv-control-panel`/`.fdv-control-row`)
  was a set of labeled bars with hand-picked, meaningless widths and no
  numbers — replaced with `.fdv-analytics-frame`, a mockup styled to
  closely resemble the real `ListingAnalyticsPanel.tsx` (same range-preset
  labels, same stat-card layout, same orange/green line-chart colors used
  by the real Recharts trend line). Because the numbers in it are
  illustrative, not a real project's actual figures, it's explicitly
  captioned "Illustrative example" directly under the panel — the one
  place on this page that isn't a real screenshot, so it's labeled as such
  rather than presented as real data (see the "no invented stats" rule
  above; this is the graphical equivalent of that same rule).

**2026-09-24 addition**: a new section after Pricing —
`.fdv-placement`/`.fdv-placement-grid`/`.fdv-placement-card`, the
placement inventory (where each tier shows up: hero carousel, chip row,
the new "Featured projects" homepage section, map pins, search/collection
ranking, `/developers` pinning, saved-search emails, the Similar-projects
competitor rail, Campaign's blog/newsletter/social), each card with a
**real component sample** rather than a generic icon — the actual
`.listing-filter-pill`/`.hero-quick-link-pill` chip class, the actual
`.listing-map-marker` pin, the actual `.badge-featured` pill (via the same
`.fdv-badge-pill` shape helper the badges section already uses) — plus a
small illustrative-only CSS mockup for the one surface with nothing
existing yet to sample from (a hero-slide preview). Every card is tagged
with which plan unlocks it and "Coming soon" (or "Not built yet" for
Campaign's blog/newsletter/social, since those systems don't exist at
all) — same "don't imply something is live that isn't" rule as the
analytics mockup above, just applied to a whole section instead of one
panel.

An earlier version of this same commit also added a standalone
`.fdv-extra-pricing` "extra featured project" pricing table — removed
again once the shared `PricingComparisonTable`'s own "Extra spots" row
covered the same numbers, to avoid showing the same 4 prices twice on one
page. `.fdv-badge-pill` itself was corrected the same day: it had been
modelled on the rounder `.stats-contact-card-badge` pill (project detail
page), not the actual small-uppercase-tag shape a badge has on a real
project *listing* card (`.home-card-badge-row span` /
`.plans-home-badge-row span`) — every badge sample on this page (and the
pricing table's own badge previews) now matches the listing-card shape
exactly (owner: "for all the badges use the ones from project
listings").

**`/web-design`** (2026-09-10; **superseded 2026-09-26** — see "/web-design redesign + sample site" below; the `.fd-*` classes are now unused by any page) reused this same `.fd-*` system for a second,
unrelated offer — custom project websites, separate from a marketplace
listing. New `.fd-hero-grid-single` variant (single centered column, no
photo) for pages with no real listing image to show. Linked from the
`/for-developers` and `/web-design` CTA bands into each other ("List your
project instead" / "See what we do for websites") and from the footer
"For developers" column.

**`.fd-feature-grid`/`.fd-feature-card`/`.fd-feature-icon`** (service/feature
cards — same look as `.fd-lead-step`: `#f7f7f6` background, `#e5e5e4`
border, `4px` radius, orange `#f47b36` icon) is the reusable grid for a
plain "here's what's included" list on any `.fd-*` page. It briefly existed
only as responsive overrides with no base rule — `/for-developers` moved its
own feature list to the `ForDevelopersFeatures` accordion component and the
base `.fd-feature-grid` CSS was deleted in that pass, silently breaking
`/web-design` (still using the old plain grid) until caught and restored
2026-09-10. `.fd-feature-grid.fd-compare-grid` is a 2-column variant for a
short side-by-side (e.g. "a listing vs. a website").

**CSS Grid + `white-space: nowrap` gotcha**: `.fd-hero-stats` reuses
`.listing-hero-stat-chip`, whose label is `white-space: nowrap` (by design —
it's meant to ellipsis-truncate on the listing hero's own light background).
A grid track sized as bare `1fr` still respects each item's *default*
`min-width: auto`, which for a nowrap label is its full unwrapped text
width — so a long stat label (fine on the listing hero's 5-column
`minmax(0, 1fr)` grid) forced `.fd-hero-stats`' `repeat(4, 1fr)` grid to
overflow the whole page horizontally on mobile once a longer label was
used here. Fixed by switching every `.fd-hero-stats` track to
`minmax(0, 1fr)` (base + both breakpoints). Applies generally: any grid
column holding `white-space: nowrap` content needs `minmax(0, 1fr)`, not
bare `1fr` — `.listing-hero-stats-chips` already did this correctly; this
`.fd-*` copy didn't.

**Mobile nav menu breathing room** (`.mobile-menu-panel`, `globals.css`):
panel padding is `28px 20px 32px` (was `16px 20px 24px` — too tight right
below the header divider), and `.mobile-menu-actions` /
`.mobile-menu-language.language-segmented` padding/margin around Log
in/Sign up and the language switcher is `22px` (was `16px`) — those two sit
back-to-back at the bottom of the panel and read as cramped together at the
tighter spacing.

**"A better way to present your developments" showcase trimmed (2026-09-29,
later)**: the `.fdv-product-rows` label/value list (Pricing, Floor plans,
Amenities, Media, Map) under the live `/projects/{slug}` preview is gone —
owner: "on the bottom you put those all information, all the fields,
please take it off, but keep that live site [link] with the arrow on it."
Only the "View the live page →" link remains, now centred in its own
`.fdv-product-foot` below the preview instead of sitting inside the
removed rows list. Three other changes the same request:
- **The preview is noticeably taller** — a new `PRODUCT_PREVIEW` base
  (`1280x1150`, `web-design-frames.tsx`) used only here, separate from the
  shared `DESKTOP` (`1280x800`) constant `/web-design`'s sample switcher
  still uses, so this didn't change anything there. Owner: "make it
  bigger... more heights... so it doesn't take long" — more of the real
  page fits in view per frame, so `ScaledPreview`'s auto-scroll (see its
  own comment in that file) has less distance left to travel.
- **The fake browser-bar URL is now just `www.lankanewhomes.com`**, not
  `lankanewhomes.com/projects/{slug}` — owner: "don't show the project
  listing link."
- **New background**: a two-line grid pattern (`.fdv-showcase-product::before`,
  same 0deg+90deg `repeating-linear-gradient` technique as `/web-design`'s
  `.wdx-sample::before`, brand orange instead of white since this sits on
  a light background) — owner: "apply a background with... two lines,
  like a square... I don't want it to look plain." None of this page's
  other sections (intro, reasons, control, live-listings, cta-final) carry
  any pattern, so this alone makes it stand out from them without needing
  a different base colour.

## /web-design redesign + the sample site (2026-09-26)

**`/web-design`** was rebuilt in the same premium/editorial system as
`/for-developers`: the page root carries `fdv-page wdx-page` plus the shared
Fraunces variable (`--fdv-font-serif`), so it reuses that page's colour tokens,
`.fdv-eyebrow` / `.fdv-cta-*` / `.fdv-text-link` and `ScrollReveal`'s fade-in,
and adds its own `wdx-` layer (end of `globals.css`). Sections, in order: image
hero (the sample's hero photo) → statement ("A listing gets you found. A website
tells your story.") → **live sample** on a dark band (laptop + phone frames) →
"Every site includes" (6 numbered items) → chip list of homepage sections →
listing-vs-website cards → 4-step process → FAQ (`<details>`) → dark CTA band.
Copy is the old page's claims, re-laid; the only new claim is the FAQ line that
pricing is quoted per project (no prices are published — same "no invented
numbers" rule as `/for-developers`). Don't add a prices/timelines claim without
the owner giving the number.

**The sample site** (`/web-design/sample`, "Halcyon Residences") is a complete,
fictional developer homepage — hero + key facts, intro, three villa plans
(schematic SVG sketches), gallery, amenities, stylised location map, build
progress + payment plan, enquiry form, footer, phone action bar — built to show
what a developer's own site can be.
- **Own root layout**: `src/app/(sample)/layout.tsx` (a third route group, like
  `(payload)`), so it has none of LankaNewHomes' header/footer/compare bar and its
  own fonts (Cormorant Garamond + DM Sans) and palette (deep green, cream, brass) —
  deliberately unlike the marketplace, to show a site carries the developer's
  brand. Styles live in `src/app/(sample)/sample.css` (`.smp-*`), not `globals.css`.
  Markup: `src/components/web-design-sample/`.
- **Clearly a sample**: a top bar says so (back link + "Get a site like this"),
  the footer repeats it, prices/distances/phone are placeholders (`Rs. XX.X million`,
  `+94 XX XXX XXXX`), photography is Unsplash (free licence), and the route is
  `noindex`. The enquiry form validates but **sends nothing** (no request leaves
  the page), so it can never create a real lead; its phone box uses the same
  worldwide country picker as the marketplace forms.
- **`/web-design/sample/embed`** is the same page without the sample bar, loaded
  by the device frames on `/web-design` (`web-design-frames.tsx`): an iframe of the
  real page at its true desktop/phone width, scaled with a CSS transform. While on
  screen and not hovered it auto-scrolls down the page (same-origin, parent drives
  the iframe's scroll; off for reduced-motion) and loops; hovering (mouse only) lets
  the visitor scroll it themselves. On phones only the phone frame is shown.
  Because it is a live iframe it can never go out of date with the sample.
- Pitfall found while building: the sample's CSS reset uses `:where()` — a plain
  `.smp-root ul { margin: 0 }` (specificity 0,1,1) silently beat every single-class
  margin rule (`.smp-facts { margin: 0 auto }`).

### Two follow-up polish passes (owner, 2026-09-27/28) — see the two commits'
own messages for the full list (dropped the serif font site-wide for
consistency, numbered circles → bordered step cards → "Step N" cards for
"How it works", FAQ switched to the site's standard accordion, a real
"Every project looks different" section using 6 real published listings —
never presented as delivered client sites). Two further changes worth their
own note:

- **Hero now shows the laptop AND phone preview**, not just the laptop
  (owner, 2026-09-28: "the other section has the scrolling mobile phone...
  can you have that on the hero too"). `SampleDevices` (the laptop+phone
  pair already used in the live-sample band) is reused directly in the hero
  instead of a laptop-only variant — `HeroLaptopPreview` is now an internal
  building block, not exported. `.wdx-hero-preview .wdx-devices` overrides
  its normal bottom padding (meant for whatever follows it lower on the
  page) to zero since there's nothing below it in the hero. Still hidden
  below 1000px, same as before.
- **Every section has its own faded diagonal line pattern** (owner,
  2026-09-28: "take some ideas from the project listing sections'
  backgrounds — the one with blue, one with different colors"): the exact
  recipe the homepage already uses on New listings/Key Features/the
  developer-contact-card — a tinted `repeating-linear-gradient` masked with
  a radial-gradient so it fades at the box's edges instead of hard-cutting —
  reused here with a different tint per section so no two backgrounds in a
  row repeat the same colour: orange on the intro card, a fine grey grid on
  the style-variety band, grey horizontal on "What's included", **blue**
  diagonal on "Everything a buyer looks for" (the exact tint the owner
  pointed at), gold on the process cards, deep green on the FAQ band, and
  faint white on both dark bands (the CTA and the dark compare card). Each
  section keeps `position: relative; overflow: hidden` plus a `> *`
  `z-index: 1` rule so its own content sits above the pattern, same
  construction as `.new-listings-section > *`.

### Two more sample sites + a browse switcher (2026-09-28, later)

Owner: "Need more sample websites, built them." What was one sample
(Halcyon Residences) is now three, each a genuinely different property type
and design identity, not a recolour of the same layout:

- **Halcyon Residences** — garden villas, Battaramulla. Deep green + cream +
  brass, Cormorant Garamond + DM Sans. (Unchanged from 2026-09-26.)
- **Meridian Heights** — a 28-storey Colombo apartment tower, Rajagiriya.
  Steel blue + electric teal, Space Grotesk + Inter. Studio/2-bed/penthouse
  floor plans, tower-appropriate amenities (sky lounge, co-working, private
  cinema, basement parking) and progress stages ("Structure rising",
  "Facade & interiors").
- **Azure Cove** — beachfront villas, Mirissa. Ocean navy + terracotta +
  sand, Fraunces + Work Sans. Reef Suite/Horizon Villa/Tidewater Villa,
  resort amenities (water sports centre, spa pavilion, beach club
  restaurant).

**Shared architecture** (`src/components/web-design-sample/`) — one set of
markup/CSS serves all three, only content and CSS custom-property values
differ per theme:
- **`theme-types.ts`** — the `SampleTheme` shape every theme fills in
  (copy, images, residences/amenities/nearby/progress/payment lists, map
  POIs, contact placeholders, `fontVariables`). `SampleSite`,
  `SampleHeader`, `SampleEnquiryForm` and `LocationMap` all read only from
  a `theme` prop now — no theme-specific logic lives in the components.
- **`sample-data.ts`** — unchanged named exports (`SAMPLE_IMAGES`,
  `SAMPLE_RESIDENCES`, etc., still used by other call sites) plus a new
  `HALCYON_THEME` bundling them into the shared shape. `SampleSite`
  defaults its `theme` prop to `HALCYON_THEME`, so Halcyon's own two routes
  needed zero changes.
- **`theme-meridian.ts` / `theme-azure-cove.ts`** — one file each, holding
  BOTH the theme's content and its two `next/font/google` calls (fonts can
  be loaded from any Server Component module, not just a page/layout — this
  keeps a theme fully self-contained). `fontVariables` (the two `.variable`
  strings) is applied via a wrapper `<div>` in that theme's own
  `page.tsx`/`embed/page.tsx`, which shadows the Cormorant/DM Sans
  variables `(sample)/layout.tsx` sets on `<html>` for everything inside
  that div — CSS custom properties cascade normally, so the closest
  definition wins. `<html>` itself still only ever sets Halcyon's fonts
  (Next requires exactly one root layout defining `<html>`/`<body>` per
  branch), which is why the other two themes override lower down instead of
  in a layout of their own.
- **Palette theming**: `sample.css`'s `.smp-root` declares ~19 custom
  properties (10 already existed; added `--smp-on-dark`/`-muted`/`-faint`
  for text on the dark accent panels, `--smp-eyebrow-light`/
  `--smp-hero-text-muted` for text over the hero photo, and
  `--smp-map-land`/`-water`/`-park`/`-pulse` for the illustrative map) —
  Halcyon's own values are the defaults, and `.smp-root[data-theme="…"]`
  blocks for `meridian`/`azure-cove` override all of them.
  `SampleSite` sets `data-theme={theme.id}` on `.smp-root` itself. Every
  hardcoded hex that was actually theme-specific got converted to one of
  these `var()`s; a literal `#fff`/`rgba(...)` left in the CSS is
  deliberate (white text or a shadow that reads the same on any theme) —
  see the file's own header comment for that rule. **Pitfall hit doing
  this**: `.smp-banner`'s own colours (the "Sample design" bar, not the
  site itself) must stay literal — it's our chrome, not the developer's
  brand, and should look the same regardless of which sample is showing.
- **Routes**: `web-design/sample/meridian/{,embed/}page.tsx` and
  `web-design/sample/azure-cove/{,embed/}page.tsx`, siblings of the
  existing `web-design/sample/{,embed/}page.tsx` — each ~10 lines,
  wrapping `<SampleSite theme={…} />` in that theme's font div plus its own
  `export const metadata`. `(sample)/layout.tsx`'s own `metadata.title` was
  generalised to "Sample website | LankaNewHomes Web Design" (was
  Halcyon-specific) since it's now the fallback for three different sites;
  each route's own title wins via Next's normal metadata merging.

**Browse switcher** (`web-design-sample-switcher.tsx`, used in `/web-design`'s
`#sample` band in place of the old fixed `<SampleDevices />`): three pills
(`role="tablist"`/`role="tab"`, same ARIA pattern as the site's other tab
groups, e.g. the photo lightbox) pick which theme `SampleDevices`' laptop +
phone preview loads — `SAMPLE_SITES` in `web-design-frames.tsx` is the one
list of `{id, label, propertyType, browserUrl, embedSrc, href}` driving both
the switcher and (unchanged) the hero's own always-Halcyon preview.
`SampleDevices`/`HeroLaptopPreview` gained `embedSrc`/`browserUrl`/`label`
props (defaulting to Halcyon's, so the hero's own call site needed no
changes). **Real bug found and fixed**: `ScaledPreview`'s auto-scroll effect
depended only on `[scale]`, so switching which sample was loaded changed the
iframe's `src` (a real navigation) without resetting the effect's `y`
accumulator — the newly-loaded site would immediately jump to whatever
scroll position the previous one had reached, since the `<iframe>` element
(and its `contentWindow`) is reused across a plain `src` change, not
remounted. Fixed by adding `src` to the effect's dependency array, so
switching tears down and restarts the loop (`y` resets to 0 as a fresh
`let` inside the effect body).

### "Every project looks different" section removed; one CTA in the closing band (2026-09-28, later still)

Owner: the real-photo "Every project looks different. Yours will too." band
(6 real LankaNewHomes listing photos, added the same day) was cut once the
3-sample switcher above it already made that point live — the static photo
grid read as a weaker echo of it. Removed the section, its `styleSamples`/
`STYLE_SAMPLE_SLUGS`/`getAllProjects()` plumbing (the page went back to a
plain, non-async component), and its now-dead `.wdx-styles*` CSS. Separately,
the closing CTA band (`.wdx-cta`) dropped its second button ("List your
project instead") — one CTA only, "Get in touch"; the now-unused
`.wdx-cta .fdv-cta-secondary` pill-button CSS was removed too.

### Floating bottom quickjump menu + hero "see a sample" arrow (2026-09-28, later still)

Owner: "add floating bottom sticky, like listings" — `/web-design` gets the
same section-jump bar a listing page's hero already has. Rather than
duplicate that logic, `src/components/marketplace/quickjump-bar.tsx` is a
new, generic `<QuickjumpBar items gateSelector>` component that **reuses
the listing hero's own CSS classes verbatim**
(`.listing-hero-quickjump-bar`/`-btn`/`-label`/`-more`/`-more-left`/
`-more-right`) — so it needed zero new CSS and behaves identically: a
floating pill on desktop, hidden until scrolled past `gateSelector` (an
`IntersectionObserver` on `document.querySelector(gateSelector)`, the same
approach as the listing hero's `titlePanelRef` observer, just resolved by
selector instead of a passed-down ref since this component is used from a
plain page, not threaded through `ProjectHero`); the full-width bottom tab
bar on phones, sliding sideways with the tap-arrows + one-time "peek" nudge
when the items overflow (measured, not inferred from count — same
reasoning as the listing hero's version). `/web-design` passes 7 items
(`#sample`/`#included`/`#homepage`/`#compare`/`#process`/`#faq`/`#contact` —
every section below the hero now has a matching `id`) and
`gateSelector=".wdx-hero"`. `.wdx-cta`'s mobile padding gained bottom
clearance (`76px` + safe area) so the fixed bar doesn't sit on the closing
band's own content.

Same session: "See a sample homepage" (the hero's secondary CTA) "needs a
better design, with an arrow pointing down" — added a `ChevronDown` that
gently nudges (`.wdx-hero-sample-arrow`, `@keyframes wdx-arrow-nudge`,
off for reduced-motion), making clear the link scrolls down the page
rather than navigating away.

## Contact page redesign + a real form (2026-09-28)

`/contact` was a bare `h1`/`h2`/`p` list (`.static-page-shell`) with a
placeholder "Colombo, Sri Lanka" office line. Rebuilt twice the same
session, ending on a layout the owner supplied as a reference screenshot
(a bordered, dot-textured panel split into a left info column and a right
form column by a divider, with small corner-bracket accents) — "do it like
this... use the brand's fonts and colors": every colour/font below is
LankaNewHomes' own (`#f47b36` orange, `#1f1f1f` ink, Archivo), not the
reference's navy/monospace look. New `.contact-panel-*` CSS, not
`.guide-page` (the two-column split needed its own container width/rules).

- **Real contact details, not placeholders**: the old "Colombo, Sri Lanka"
  line was replaced through several owner-directed rounds — first offered
  a real Canada address after the owner revealed the business actually
  runs from Canada (not Sri Lanka, avoiding a false "we have a Colombo
  office" claim), then a real Sri Lanka address was added alongside it,
  then **both addresses were removed again** by the owner's own final
  call — the page shows no physical address at all now. The owner's own
  direct line (**Founder: Rupan**, `rupan@lankanewhomes.com`,
  `+1 647 716 5155`) was added and kept.
- **The left column**'s 3-item mini-grid (General / Founder / Developers)
  deliberately mirrors the reference's 3-office layout rhythm without
  inventing addresses — it's the 3 real ways to reach LankaNewHomes,
  reusing content the page already had.
- **A real working form** (owner: "it also needs a contact form"),
  `src/components/marketplace/contact-form.tsx` posting to
  `src/app/(frontend)/api/contact/route.ts` — a plain email via
  `nodemailer` (the same `SMTP_*`/`EMAIL_FROM` transport Payload's own
  adapter and the follower-digest cron already use), **not** a Payload
  lead (this form isn't tied to a project). Reply-To is the visitor's own
  address. **Test routing reuses the exact same non-production guard as
  every other alert channel on the site**
  (`isProductionDeployment()`/`DEFAULT_TEST_INBOX` from `lead-alerts.ts`) —
  a local/preview submission can never reach the real inbox; see the
  "lead-alert-test-routing" feedback memory: never assume a new channel is
  exempt from this.
- Field styling matches the reference's minimal underline inputs (a small
  uppercase tag label, the input itself just a bottom border) instead of
  the site's usual bordered-box `.request-info-field`/`.smp-field` inputs —
  a deliberate one-off for this page's specific reference design, not a
  new site-wide input convention.

### Rebuilt again the same day: a second reference, a real field set, a dark CTA card

Owner shared a second reference screenshot (a different site — centred
eyebrow/heading/subhead, a white rounded form card, a dark "Book a Demo"
CTA card below it) and asked for the form built to match it closely,
"even the button" — **this replaces the two-column panel design above**
(the `.contact-panel-*`/`.contact-mini-*`/`.contact-corner` classes are
gone; `.contact-page-bg`/`.contact-hero`/`.contact-cards`/
`.contact-form-panel`/`.contact-cta-panel` took over).

- **Field set follows the reference**, adapted to what the form actually
  needs to collect: First name / Last name / Company (optional) / Role
  (optional) / Email / **"Who are you trying to reach?"** (a real select —
  General inquiries / Founder / Developer partnerships, reusing the same 3
  categories the page already had) / a message textarea / an optional
  "keep me posted" consent checkbox linking the site's real `/privacy` and
  `/terms` pages. `/api/contact` combines first+last into one `name` for
  the email, and includes the audience choice, company and role in the
  email body so the team can route it by hand — still one inbox
  (`support@lankanewhomes.com`), not split across several real addresses.
- **Submit button matches the reference's two-part shape exactly**: a
  white circular arrow icon overlapping the left edge of a solid pill
  button (`.contact-form-submit-icon` inside `.contact-form-submit`),
  recoloured to the brand orange instead of the reference's yellow.
- **The dark CTA card has no direct LankaNewHomes equivalent** (the
  reference's was a SaaS demo-booking prompt) — repurposed as the one
  thing that actually fits: a "List your project" push to
  `/developers/register`, reusing this page's own existing developer
  content rather than inventing a new offer.
- **Two explicit style deviations from the reference, both owner
  instructions from earlier the same session**: headings are NOT bold
  (`font-weight: 500` on the h1/h2, not the reference's bold) — "I don't
  want bold" — and the eyebrow ("Contact us") was removed outright the
  same day ("make sure delete this on top"), rather than just recoloured.
- **No radius anywhere except the Submit button** (owner: "make sure the
  radius is... no radius... except the button") — `.contact-form-panel`/
  `.contact-cta-panel`/`.contact-form-sent` are all `border-radius: 0`;
  `.contact-form-submit`'s pill (`999px`) and its inner arrow circle
  (`50%`) are the one deliberate exception.
- **Fields dropped the underline style for a full bordered box with the
  placeholder text inside** (owner, same session: "placeholder also needs
  a border with the text inside... delete the label") — no visible label
  above each field any more; each one keeps a `.sr-only` `<span>` so it
  still has a real accessible name, and the placeholder text itself became
  the field's description ("First name", "Company (optional)", "Who are
  you trying to reach?", etc.) since it's now the only visible cue.
- **Headings dropped to `font-weight: 400`** — `500` still read as bold
  to the owner ("Get in touch with our team... no bold"); a real
  competing global `h1 { font-weight: 700 }` rule exists (site-wide, for
  plain content pages) but loses on specificity to `.contact-hero h1`
  either way, so this was purely a visual-weight call, not a specificity
  bug.
- **The "Prefer email?" line now shows only `support@lankanewhomes.com`**
  — the Founder's direct email/phone (added earlier the same session) was
  removed from it on the owner's own instruction ("Just put support email
  only"); that contact detail isn't shown anywhere else on the page now.
- **Phone line added under the email (2026-11-13)** — owner asked for the
  new number on `/contact` only (not the footer): a second
  `.contact-hero-email` line, "Prefer to call? `+1 647 779 5729`"
  (`tel:+16477795729`), same style as the email line. The older
  `+1 647 716 5155` is retired; don't reuse it.

### `/web-design`'s bottom bar cut to 2 items; "Contact" opens a popup, not a page (2026-09-28, later still)

Owner: "on the sticky menu only two should be enough" and "the contact...
not to the page... when they click on it it should be a pop-up" — the
7-item quickjump bar built earlier the same day
(`#sample`/`#included`/`#homepage`/`#compare`/`#process`/`#faq`/`#contact`)
is replaced by just two: **Samples** (still `#sample`, renamed from
"Sample") and **Contact**, which opens the `/contact` form inline instead
of linking anywhere. The section `id`s from the old 7-item bar are left in
place (harmless, still valid anchor targets — the hero's own "See a sample
homepage" link still uses `#sample`), only the bar's item list changed.

- **`QuickjumpBar` (`quickjump-bar.tsx`) now accepts either kind of
  item**: `{ href, label }` renders an `<a>` (unchanged), `{ onClick,
  label }` renders a `<button>` — both use the exact same
  `.listing-hero-quickjump-btn` class, so no new CSS was needed here
  either (that class already resets `border`/`background`/font for any
  element type). Items are keyed by `label` now, not `href`, since `href`
  is optional.
- **`ContactModal` (new, `contact-modal.tsx`)** renders the existing
  `ContactForm` — the same component `/contact` uses — inside a fixed
  overlay/dialog (`.contact-modal-overlay`, `z-index: 250`, same layer as
  `.request-info-overlay`, the site's other enquiry-style dialog) with a
  close button, and locks page scroll while open. Follows this page's own
  rules: `.contact-modal-dialog` is `border-radius: 0`, its `h2` is
  `font-weight: 400` — same "no radius, no bold" instructions as the real
  `/contact` page, since it's the same form.
- **`WebDesignQuickjump` (new, `web-design-quickjump.tsx`)** is the small
  client component actually mounted on the page — holds the modal's
  open/closed state and renders the 2-item `QuickjumpBar` plus
  `ContactModal` together, so `page.tsx` just renders one component instead
  of wiring the modal state itself.
- **Mobile**: below 560px the modal becomes a bottom sheet
  (`align-items: flex-end`, full width, `max-height: 92svh`) rather than a
  centred dialog, matching the full-width tab-bar treatment the bottom bar
  itself already gets on phones.

**Same day, follow-up:** the 2-item bar shipped without icons and the
owner flagged it — "needs to look exactly like what you have it on the
project listing... it had icons... it doesn't look right." `QuickjumpItem`
now carries a required `icon: LucideIcon`, rendered exactly like
`ProjectHero`'s own pills in `components.tsx` (bare `<Icon className="h-4
w-4" strokeWidth={1.5} aria-hidden="true" />` before the label span, no
wrapping element, spacing from the button's own flex `gap` — no new CSS,
same as the rest of this component). `/web-design` uses `LayoutTemplate`
for Samples (already used on this page for "Designed for your project")
and `MessageCircle` for Contact (the site's existing contact icon — see
`profile-view.tsx`'s "Contact {developer}" button).

### Hero CTAs -> image -> chip list order; "See examples" button (2026-09-29)

Owner: "after the buttons have the image then you have the fields like
photo gallery and everything" — reordered the hero so `<HeroMarquee />`
(the sliding sample-site image strip) sits directly under the CTAs, with
the `.wdx-hero-chips` list (the "what goes on a homepage" tags, folded
into the hero the same day per the section above) last instead of
between them. `.wdx-hero-chips` now carries the trailing
`padding-bottom` that used to live on `.wdx-hero-content` (48px desktop,
64px under 760px), since it's the section's last element now, not the
CTAs — everything else about either element is unchanged, only their
order.

Also renamed the hero's secondary CTA from "See a sample homepage" to
"See examples" (shorter, matches the bottom quickjump bar's "Samples"
label). On mobile (≤760px) the two hero buttons now sit side by side
instead of wrapping to their own lines — owner: "on mobile left have the
CTA and the right have examples" — `.wdx-hero-ctas` is `flex-wrap:
nowrap` there with each button `flex: 1 1 0`; the primary button's longer
text wraps to two lines at that width rather than overflowing, which is
fine since it's inside a fixed-height pill either way.

## Social publishing (Project → Social tab)

Full guide: `docs/social-publishing.md`. In short: `npm run social:generate
-- <slug>` renders a 9:16 story reel (real floor plan → 3D site hologram from
the real block plan → aerial reveal → depth-parallax walkthrough → end card)
and 4:5 carousel cards from the listing's own photos, uploads them to
`projects/<slug>/social/` in R2 and records them in the `social-assets`
collection. The project's **Social** tab (`SocialPanel`, reading
`/payload-api/social-post`, never form state) previews them, shows the
default caption (`src/lib/social/caption.ts` — built only from listing
fields), posts to the Facebook Page + Instagram (`src/lib/social/meta.ts`),
and lists every attempt from `social-posts`. An *auto-post on publish*
toggle in the Social group fires once when `isPublished` flips on and Meta
is connected. Without `META_*` env the whole path runs as a dry run.

Design rules that carry over: reel/cards use the site's Archivo type and
`#f47b36` orange, the on-screen copy is the owner's four lines plus factual
captions, and no invented scenes — if a listing has no floor plan or block
plan, those scenes are skipped rather than faked. Stories can't be published
by API (Meta limit), only feed posts and Reels.

## Listing packages (Free / Featured / Featured Plus / Developer Pro / Campaign, Developer → Placements tab)

One plan per **developer** (not per project — see the "Restructured again
2026-09-24" note below for why) — Free is the default, no data needed; the
4 paid tiers are recurring, one `Subscriptions` doc per developer plan. A
developer picks which of their own projects use that plan's featured
slots. Single source of truth for pricing/features: `src/lib/packages.ts`
(`PACKAGES` — name, price, ranking boost, featured/badge flags,
lead-analytics level, weekly-reports flag, extra-slot pricing/caps, plus
the display-only `PACKAGE_FEATURE_ROWS` comparison matrix and per-feature
tooltip copy). Change a price or feature gate there, nowhere else.

**Restructured 2026-09-24** from the original 3-tier Free/Featured/Premium
model after an owner pricing-strategy review. No live Subscriptions existed
at the time (checked before touching the schema), so no billing-data
migration was needed — safe to rename tier keys outright
(`free`/`featured`/`featured-plus`/`developer-pro`/`campaign`).

**Public comparison table (owner, 2026-09-24):** `/pricing` and the Pricing
section on `/for-developers` both render `PricingComparisonTable`
(`src/components/marketplace/pricing-comparison-table.tsx`, styles
`.pricing-table*`) — a real 5-column comparison table, not 3 side-by-side
cards, once the plan grew past what a card layout could show. Visual
language is deliberately the earlier boxy card design's (black outline,
thick orange top bar, cream header, uppercase plan name, filled orange tick
circles), not a softened/rounded treatment the owner rejected earlier the
same day ("put it back how it was"):
- table wrapped in a 3px black border with an 8px orange top bar
- header row per tier: uppercase name, big bold price, small annual-price
  note, then either a "List for free" pill (Free, only when `showCta`) or a
  muted "Coming soon" pill (every paid tier — no payment gateway yet)
- feature rows only for what differs between tiers; the 8 things every
  tier includes (profile, unlimited projects, photos/videos, floor plans,
  map, buyer enquiries, verification, basic analytics) are one sentence
  (`PACKAGE_ALWAYS_INCLUDED`) below the table instead of 8 repeated all-✓
  rows — owner: "Nine rows are ✓ in every column... replace them with one
  line."
- sticky first (feature-name) column so the table stays usable once it
  scrolls horizontally on a narrow screen

`/pricing` passes `showCta`; `/for-developers` doesn't (informational only
there — its own hero CTA handles sign-up). Don't restyle one page's table
separately.

**Not linked from anywhere on the site (owner, 2026-09-24):** `/pricing`
itself still works and is intentionally `robots: { index: false }` while
the plan is still being reviewed — every on-site link to it (footer, About,
Terms, the homepage `free-listing-band`'s old "See pricing" link) was
removed. Re-add them once the owner approves the page for real. The
`/for-developers` page's own inline pricing section is unaffected (it's
content, not a link to `/pricing`).

**Admin/developer-facing tooltips (owner, 2026-09-24):** the Project →
Package tab (`PackagePicker.tsx`) shows every feature row (from the same
`PACKAGE_FEATURE_ROWS`) with a "?" info-circle (`InfoTooltip.tsx`) — hover
or tap reveals what that feature actually does, and for rows like Search
placement, concretely where on the site it shows up. A row flagged
`notYetBuilt: true` in `packages.ts` says so explicitly in its tooltip
("Planned — not built yet") so a developer isn't misled about what a paid
tier gets them today.

- **Data**: `Subscriptions` collection (`src/collections/Subscriptions.ts`,
  admin group Business) — `project`, `developer`, `package`
  (`featured`/`featured-plus`/`developer-pro`/`campaign`), `status`
  (active/past_due/canceled/incomplete/unpaid), `amount`/`currency`
  (server-set snapshot from `packages.ts`, never trusted from the client —
  **exception: `campaign` has no fixed price**, an admin sets the real
  negotiated `amount` by hand after creating the subscription, since that
  field is no longer `readOnly`), `current_period_start`/`end`,
  `cancel_at_period_end`, and
  `provider`/`provider_subscription_id`/`provider_customer_id` placeholders
  for whichever gateway gets wired later (**PayHere**, per `docs/todo.md` —
  not Stripe; no gateway is live yet, so `status` is flipped to `active` by
  an admin today, same manual-confirm step `Payments` already uses).
  `Projects.package` (default `free`) is the denormalized current tier,
  kept in sync by `hooks/sync-subscription-package.ts` whenever a
  Subscription's status changes.
- **Ranking**: `computeFinalScore` (`hooks/project-scoring.ts`) adds a small
  package boost (`rankingBoost`: Free 0, Featured 15, Featured Plus 20,
  Developer Pro 30, Campaign 45 — placeholder scale, tuned so a strong,
  complete, relevant Free listing can still outrank a thin paid one) into
  the same formula that already blends completeness/engagement/recency/
  admin `paid_boost`.
- **Badge/homepage**: every paid tier sets `Projects.featured = true` (the
  existing `.badge-featured` pill + homepage "Featured listings" shelf).
  `premiumHeroSlide` (Developer Pro/Campaign only) auto-creates a homepage
  hero slide while active (superseded — now `hooks/sync-developer-plan.ts`'s
  `syncHeroSlideFromDeveloper`, see the "Homepage rotation built" note
  below). ~~the owner wants homepage slots capped and rotated (e.g. 8–12
  slots) once more than a handful of developers are on a paid tier; that
  cap/rotation is NOT built yet~~ **this IS built** — see below.
- **Analytics gating**: `ListingAnalyticsPanel` reads `leadAnalytics`
  (`"none" | "basic" | "advanced"`). Views + Inquiries always show (the
  universal basic-analytics bullet). `"basic"` (Featured, Featured Plus)
  adds inquiry rate/avg. time on page/lead status — this is deliberately
  Featured's proof-of-ROI feature, not free, per the owner's own reasoning:
  "a developer paying Rs.25K a month who can't see what it produced won't
  renew." `"advanced"` (Developer Pro, Campaign) adds top city/traffic
  source/trend chart on top of that.
- **Weekly reports**: unchanged mechanism, gated by `weeklyReports: true`
  (every paid tier).
- **Expiry**: unchanged — daily cron cancels a lapsed `active` subscription
  and reverts the project to Free.
- **Currency**: LKR only, no CAD — the owner explicitly didn't want a CAD
  column confusing local developers, even though it's useful for internal
  planning. Prices: Free 0, Featured 25,000, Featured Plus 50,000,
  Developer Pro 100,000, Campaign from 150,000 (negotiated, real figures —
  not placeholders).
- **Annual billing**: `formatAnnualPrice()`/`PACKAGE_ANNUAL_BILLING_NOTE`
  show "2 months free" (10× monthly for 12 months) as **display copy
  only** — Subscriptions has no billing-interval field and always bills
  monthly today. Don't promise this at an actual checkout until a real
  annual cycle is built.
- **Not built** (recorded as real backlog, not forgotten — see the
  session's daily-reminder memory): live PayHere/Stripe checkout;
  ~~homepage-slot capping/rotation~~ **built, see below**; Developer
  spotlight page itself (the homepage chip that LINKS to a spotlight
  developer is built — see below — but there's no dedicated
  spotlight page/section on their profile yet); an actual newsletter
  system or automated social-publishing pipeline (the à la carte
  *request* flow for these IS built — see below — but fulfilling one
  still means a human writes and sends/posts it by hand); dedicated
  campaigns; a real quarterly/annual billing cycle; "founding developer"
  launch-pricing discount.

### Restructured again 2026-09-24: billing moved to per-developer

Same day, later: the owner walked through the exact mechanics (a Prime
Lands example — 30 projects, buys Developer Pro for 5 spots, picks 5 by
name, the other 25 stay free) and confirmed this explicitly replaces the
per-project model above, not sit alongside it. See
`[[placement-inventory-2026-09-24]]` memory for the full worked example
and the exact developer-dashboard UI spec this was built from.

- **What changed**: `Subscriptions` no longer has a `project` field — one
  row per **developer's plan**, not per project. New fields on
  `Developers`: `plan`, `featuredUntil`, `extra_featured_slots`,
  `featuredProjectIds` (relationship, hasMany, the developer's own choice
  of which projects use their plan's slots — validated against
  `maxFeaturedProjects()` so a developer can't pick more than their plan
  + purchased extras allow). `Projects.package` is now a **read-only
  mirror**, kept in sync by `hooks/sync-developer-plan.ts` — every
  existing consumer that already read `Projects.package` (ranking badge,
  analytics gating, weekly digest) keeps working unchanged, since the
  cascade just changes WHERE that field's value comes from.
- **Extra featured slots**: à la carte, on `Subscriptions.extra_featured_slots`
  — Featured Rs. 20,000/extra (no hard cap), Featured Plus Rs. 15,000/extra
  (max 2, hard-capped), Developer Pro Rs. 12,000/extra (no cap), Campaign
  n/a (custom quote already covers it). Prices deliberately keep "stacking
  extras costs about as much as the next tier up" — e.g. Featured Plus + 2
  extras (Rs. 80K) sits just under Developer Pro (Rs. 100K), which also
  adds the hero slide/spotlight/analytics extras alone don't. **This IS
  built** (`packages.ts`'s `extraFeaturedSlotPrice`/`extraFeaturedSlotCap`,
  enforced in `Subscriptions.ts`'s beforeChange and the
  `featuredProjectIds` validator) — swapping which project fills a slot
  never changes `featuredUntil`; only a Subscription renewal does.
- **Admin UI**: `PackagePicker.tsx` (the old per-project "Package" tab on
  Projects) is retired; `DeveloperPlanPanel.tsx` replaces it as the
  "Placements" tab on the Developer edit page — current plan + spots used,
  end date + days remaining, an On/Off toggle per project (not a
  multi-select — matches the owner's exact dashboard spec), a "swaps
  allowed until [date]" note, and Add extra spot / Upgrade plan / Renew
  package buttons (each creates a pending Subscription an admin confirms,
  same manual pattern as before).
- **Public pricing page**: headline/lede rewritten for the per-developer
  model; the comparison table gained an "Extra spots" row (right under
  "Featured projects") and a "Most popular" tag on Developer Pro (its
  higher per-spot cost vs. Featured Plus needed the hero-slide/spotlight/
  analytics payoff made legible — the "Priority slot" cell's tooltip was
  also sharpened to "Includes a homepage hero banner slide."); the
  Verified-badge callout was reworded (it previously read as contradicting
  the table's own "Claim & verification: ✓ for every tier" row) to "Verified
  badge is added to your featured projects while your package is active."; a
  plain numbered "How it works" section was added below the table. The old
  "Coming soon" pill on every paid tier's header was replaced with a "Get
  early access" button (`EarlyAccessButton.tsx`) opening a small modal that
  submits to a new public `PlanWaitlist` collection — "the paid columns had
  no action, so interested builders couldn't do anything... collect leads
  before launch" (owner). `/for-developers`'s own standalone extra-pricing
  table was removed once the shared table's new row covered the same
  numbers, to avoid showing the same 4 prices twice on one page.
- **Badge shape correction**: `.fdv-badge-pill` (the shape helper for
  every badge sample shown on `/for-developers`) had been modelled on the
  rounder `.stats-contact-card-badge` pill (used on the project *detail*
  page's contact card) instead of the actual small-uppercase-tag shape a
  badge has on a real project *listing* card
  (`.home-card-badge-row span`/`.plans-home-badge-row span`:
  `border-radius: 3px; font-size: 10px; uppercase`). Corrected to match
  the listing-card shape exactly — same fix already applied to the pricing
  table's own badge previews (`.pricing-table-badge-preview`), which were
  already correct.

### À la carte newsletter/social requests (same day, later)

Owner: "can we built this. No à la carte purchase flow exists yet — this
is a pricing design, not a built feature." Built as a request, not real
billing — same pattern as everything else on this site with no payment
gateway: `AddonRequests` (new collection, `src/collections/AddonRequests.ts`)
holds one row per request (`developer`, `project`, `addon_type`:
newsletter/social, a server-snapshotted `price` from the new
`ADDON_PRICES` constant in `packages.ts`, `status`). Mounted as a new
"Promotion" tab on the Project edit form (`AddonRequestPanel.tsx`) —
copy adapts to the project's developer's plan (Campaign: already
included, points to contact instead of a request button; Developer Pro:
notes the quarterly-included one, still lets them request; everyone else:
priced Request buttons for both add-ons) and lists past requests for that
project. An admin works the request by hand in `/cms` — there's still no
real newsletter system or automated social-publishing pipeline, so
"fulfilled" means a human wrote and sent/posted it, not that anything
sent itself.

### Homepage hero/Featured-section rotation built (2026-09-24, later)

Owner's build-note queue, items 1–4 of 12. Retires the "cap/rotation NOT
built yet" claims in the first restructure section above.

- **Hero slide auto-creation**: `hooks/sync-developer-plan.ts`'s
  `syncHeroSlideFromDeveloper` (called from `syncFeaturedProjectsFromDeveloper`,
  which already runs on every Developers save) creates/updates/archives one
  `HeroSlides` doc per Developer Pro/Campaign developer, using the FIRST
  entry in `featuredProjectIds` as the representative project — a judgment
  call (there's no separate "pick your hero project" control), documented
  in both the hook and `HeroSlides.auto_generated`'s admin description.
  Skips creating a slide if that project has no `heroImage` yet (never
  invents one); archives (doesn't delete) the slide once the developer
  drops below Developer Pro/Campaign or has no featured projects left.
- **Hero cap + rotation**: `hero-ad-store.ts`'s `getActiveHeroAds()` caps at
  5. At or under 5 eligible ads, unchanged `order`-based sort. Over 5, a
  weighted-random pick (`weighted-random.ts`'s `weightedTake`, an
  Efraimidis-Spirakis sampler) chooses which 5, weighted by
  `planRotationWeight` (Campaign 4, Developer Pro 3, Featured/Featured Plus
  2, Free/unlinked 1 — `packages.ts`) — a higher tier shows more often but
  never crowds out the others completely, and it's a fresh pick on every
  call (the route handler isn't cached). The weight itself is synced onto
  each `hero_ads` row (`planWeight`, in `syncHeroSlideToSupabase`) from the
  advertiser developer's CURRENT effective plan (see `effectivePlanTier`
  below), not whatever tier was active when the slide was first created.
- **Real "Featured projects" homepage section**: `home-client.tsx` — used
  to compute a `featuredProjects` list only to exclude those slugs from
  New listings; nothing ever rendered it. Now a real
  `<section className="featured-projects-section">` above New listings,
  capped at 8, same weighted-rotation-once-over-cap logic as the hero. The
  Featured/Premium badge already shows correctly on these cards (existing
  `ListingGridCard` logic, `hasPremiumStyleBadge`) — no extra marking
  needed.
- **Developer Spotlight chip**: the hero quick-links row under the search
  bar used to hardcode one manual entry (`{ path: "/developers/prime-lands",
  ..., isHighlighted: true }`) — a placeholder for this exact feature.
  Replaced with real data: any developer whose CURRENT effective plan has
  `developerSpotlight: true` (Developer Pro/Campaign) gets a highlighted
  chip, capped at 3, same weighted-pick-once-over-cap pattern. If Prime
  Lands isn't actually on one of those plans, it's simply no longer
  highlighted — correct behavior for a real feature, not a regression.
  Needs `getAllDevelopers()` passed into `HomeClient` as a new `developers`
  prop (fetched in `page.tsx` alongside projects/lands) and a `plan` field
  now synced onto each Supabase `developers` row (`syncDeveloperToSupabase`
  — previously synced everything except plan).
- **Hydration-safety pattern**: the weighted-random reshuffles above must
  NOT run during the very first render, because Home is server-rendered
  (`page.tsx`'s `revalidate: 60`) and a `Math.random()` call in the
  client's first hydration pass would very likely disagree with the
  server-rendered markup, triggering a React hydration mismatch. Both the
  Featured-projects and Developer-Spotlight lists therefore render a
  deterministic value (top-N by `finalScore`/name) on the first render —
  identical on server and client — and only swap to the weighted-random
  pick in a `useEffect` that fires once, right after mount (a `hasMounted`
  flag, the idiomatic guard react.dev itself recommends for this exact
  "different on server vs. client" case), shared by both lists. The hero
  carousel doesn't need this guard — `heroAds` already starts empty and is
  only ever populated via a client-side `useEffect` fetch to
  `/api/hero-ads`, so its first render already matches on both sides.
- **`effectivePlanTier` extracted**: `Developers.plan` isn't reset to
  `'free'` the moment `featuredUntil` passes (only an explicit
  Subscription change writes to the developer doc) — so anywhere that
  needs to know if a plan is CURRENTLY live has to account for both
  fields, not trust `plan` alone. Pulled the existing inline logic out of
  `syncFeaturedProjectsFromDeveloper` into an exported
  `effectivePlanTier(plan, featuredUntil)` and reused it in
  `syncDeveloperToSupabase` too, so the hero-rotation weight and the
  Spotlight chip agree with the Placements-tab UI on the exact same
  "is this plan still active" rule. Same daily-cron staleness tolerance as
  `Projects.package` already has (see Expiry above) — a plan that lapses
  with no other Payload save won't reflect in Supabase until the next
  `expirePastDueSubscriptions()` sweep or Developers save.
- **`Project.package` type fixed**: the frontend/Supabase-mirror `Project`
  type (`src/types/index.ts`) was still typed
  `"free" | "featured" | "premium"` — the OLD 3-tier model's values, never
  updated in either 2026-09-24 restructure. Corrected to the current 5
  tiers. This is exactly why several call sites could silently keep
  comparing against the no-longer-possible `"premium"` (see
  `isPaidPackageTier`/`hasPremiumStyleBadge` in `packages.ts`) without
  `tsc` ever flagging it — the field's type was too loose to catch the
  mismatch. Kept as a plain string union rather than importing
  `PackageTier` (this file mirrors Supabase, not Payload) — keep the two
  lists in sync by hand if a tier is ever renamed.

### Ranking, map pins, similar-listings swap, directory pinning built (2026-09-24, later still)

Owner's build-note queue, items 5–8 of 12 (continuing straight on from
items 1–4 above).

- **`/projects`/city/collection ranking**: `listing-page.tsx`'s
  `ListingPageBody` (the shared component behind `/projects`, every city/
  collection page via `ProjectListingShell`, `/land`, `/search`) — the
  default "Recommended" sort was a single blended `final_score`. Changed to
  a **hard partition by plan tier first** (`planRotationWeight`), with
  `final_score` only breaking ties within the same tier — a Free listing
  can no longer outrank any paid one, no matter how strong. This is a
  deliberate reversal of the ORIGINAL (first-restructure) design comment,
  which blended the package boost additively into one score specifically
  so a strong Free listing could still occasionally outrank a thin paid
  one. Flagged this conflict to the owner before building; they deferred to
  judgement — went with the hard partition mainly because `/pricing`'s own
  copy already promises unconditional placement ("rank above Free," not
  "usually" or "boosted"). **Owner asked to revisit this decision the next
  day** — see the daily-reminder memory, don't assume it's final.
- **Pricing page is preview-only (owner, 2026-10-12)**: it lives at `/pricing-preview` (unlinked, noindex, in robots.txt, not in the sitemap); `/pricing` is a 404. To publish it, move the folder back to `src/app/(frontend)/pricing` and restore its canonical, sitemap entry and robots rule.
- **Project pin colour (owner, 2026-10-12)**: on the single-listing and neighbourhood maps the project pin is the brand orange (`#f47b36`, 38px square, white border, orange halo) so it stands out from the black nearby-place dots; Developer Pro/Campaign stay darker and bigger. Free is no longer grey/black there.
- **Highlighted map pins**: `map-pane.tsx`'s markers — Free is now a plain
  muted grey (`.listing-map-marker.marker-free`, matching the "plain"
  comparison pin already shown on `/for-developers`' placement-inventory
  mockup), Featured/Featured Plus is unchanged (the original orange every
  pin used to render as), Developer Pro/Campaign gets its own bigger,
  darker-orange marker (`.marker-premium`, `.badge-premium`'s own accent)
  so it stands out even against a plain Featured pin.
- **Similar-listings rail swap**: `similar-listings.ts`'s
  `pickSimilarListings` — a Free listing's page keeps the original
  site-wide candidate pool (deliberately, so a paid competitor can surface
  there — "the main reason to upgrade," per the placement spec). A paid
  listing's page now only ever considers the SAME developer's own other
  listings; never a competitor, paid or free. If that developer doesn't
  have enough other listings to fill the section, it renders fewer cards
  (or none) rather than backfilling with a competitor. Land listings have
  no package system yet, so this never changes their behavior today.
- **`/developers` directory pinning**: a new pinned section above the
  existing A-Z grid lists every Developer Pro/Campaign developer (the same
  `developerSpotlight` entitlement the homepage chip uses), Campaign before
  Developer Pro, then alphabetically; excluded from the A-Z groups below so
  nobody appears twice. The "upgraded developer page" (banner, all
  projects, lead form) from the original placement spec is a separate,
  still not-built item — only the directory pinning itself was in the
  owner's 12-item build queue.

### Saved-search alert emails built from scratch (2026-09-24/25, build item 9)

Owner's build note assumed saved-search alert emails already existed and
just needed a "Featured" block added — they didn't exist at all yet
(`/account/alerts` said so explicitly: "Email alerts are saved for when
this launches"). Flagged the scope gap to the owner before building; they
chose to build the whole thing.

- **Schema**: `saved_searches.last_notified_at`
  (`supabase/migrations/20260925090000_saved_search_alerts.sql`, applied
  live) — a pure "have I emailed this search" cursor, not a value snapshot
  like `project_notification_snapshots`. Only advances on a search that
  actually got emailed, so a search with no current matches (or a buyer
  with alerts off) keeps its old cursor and isn't silently skipped once a
  real match does appear.
- **Matching** (`saved-search-alerts.ts`'s `matchesSavedSearch`): the same
  simple exact/minimum-match style as `matchesFilters` in
  `listing-page.tsx`, over the filter shape `/account/alerts` already
  stores (`propertyType`, `bedrooms` as a minimum, `city` case-insensitive,
  `maxPriceLkr`).
- **Cron**: piggybacks on the existing weekly `analytics-digest` cron (same
  reasoning as `follower-digest.ts` — no separate Vercel cron slot needed).
  Capped at 5 new matches per search per email so a broad filter can't
  produce a giant email; the very first run for a brand-new search emails
  whatever currently matches (there's no prior state to diff against, unlike
  follower-digest's snapshot).
- **Featured/"Sponsored" block**: Developer Pro/Campaign's own
  "placement in saved-search alert emails" perk — up to 3 paid-tier
  listings matching that same search's filters, ranked by
  `planRotationWeight` then `final_score`, excluded from also appearing in
  the New-matches list. Labeled "Sponsored" in the email itself (not
  "Featured") — matches the placement spec's own transparency note ("mark
  every paid card Featured or Sponsored"); inside an email next to a
  buyer's own real matches, "Sponsored" reads more honestly.
- **Safety**: reuses the exact same non-production email-routing guard as
  lead alerts/follower digests (`isProductionDeployment`/`DEFAULT_TEST_INBOX`
  in `lead-alerts.ts`) — a local/preview run can never reach a real buyer's
  inbox.
- Live-verified (2026-09-25, once the Supabase outage resolved): ran
  `sendSavedSearchAlerts()` against the live (currently empty)
  `saved_searches` table end to end with no errors; `matchesSavedSearch`
  and the email template separately verified against synthetic fixtures
  (exact/case-insensitive/minimum-bedroom/budget matching, and that the
  Sponsored block renders).

### Developer Spotlight page built (2026-09-25)

The last piece of build item 4/build-note item "Developer spotlight" — the
homepage chip linking to a spotlight developer was built earlier (see
above); this is the actual "upgraded developer page" itself the original
placement spec asked for (banner + lead form; "all projects" turned out to
already be there — the Projects tab already lists every one of a
developer's projects, not just featured ones).

- **Where**: `profile-view.tsx`'s shared `ProfileView` (the same component
  behind every `/developers/[slug]` page) — not a separate URL. Gated on
  `entityType === "developer" && getPackage(entity.plan).developerSpotlight`
  (Developer Pro/Campaign only); the partner directories (architects,
  marketing/sales companies, etc.) never show it, since only Developers
  carry a `plan`.
- **Banner image**: reuses the SAME representative-project convention as
  the homepage hero-slide auto-creation (`sync-developer-plan.ts`) — the
  developer's first Featured project, falling back to their first project
  at all — rather than a new "banner image" field, so this needed no new
  CMS data entry to ship. Never invents an image: no banner renders at all
  if that project has no `heroImage`.
- **Lead form**: a "Contact {name}" button on the banner opens the
  existing `RequestInfoDialog` (the same component every project page's
  enquiry button already uses), anchored to that same representative
  project — a real lead lands in the `leads` collection exactly like any
  other enquiry, since there's no project-less lead type yet. The
  developer-level framing is honest about that: it reads as "Contact
  {name}", but under the hood it's still a project-anchored enquiry.
- **Verification note**: no developer is on Developer Pro/Campaign in the
  live DB as of this build (no live Subscriptions exist yet — no payment
  gateway), so there's no real URL to click through today. Verified via
  `tsc`/`eslint`/`vitest` plus manual tracing of the gating condition;
  deliberately did NOT create a throwaway test Developer Pro record to
  visual-check it, since that would have cascaded real side effects on the
  live site (an auto-created hero slide entering the homepage's live
  rotation) for a record that would need to be cleaned up again right
  after. To see it for real: set any developer's plan to Developer Pro or
  Campaign from their Placements tab in `/cms`, make sure at least one of
  their projects has a `heroImage`, then visit that developer's own
  `/developers/<slug>` page.

### Land packages (2026-09-25) — build item 10

Owner's own wording left this to judgment: "Land packages — same plan/slot
system, but for land listings, if you want that too." Scoped it narrowly:
land sold BY A DEVELOPER (`Lands.sellerType === 'developer'`) can now use
that SAME developer's existing plan and slot pool — not a new, separate
billing system for land sellers. Construction companies and plain
"builder" sellers (no account on the site at all) have no plan concept
today and aren't covered; extending billing to them would have been a much
bigger, separate piece of work with no existing plan system to hang off of.

- **`Lands.package`** (new field, mirrors `Projects.package` exactly — same
  5-tier options, admin-readOnly, "mirrors the developer's plan" copy).
- **`Developers.featuredLandIds`** (new relationship, parallel to
  `featuredProjectIds`, filtered to land where `seller` is this developer
  AND `sellerType === 'developer'`) — shares the SAME slot pool as
  `featuredProjectIds`, not a separate one: both fields' `validate`
  functions check the COMBINED count against `maxFeaturedProjects()`, so a
  developer with 5 Pro slots could feature 3 projects + 2 land listings,
  not 5 of each.
- **`syncFeaturedProjectsFromDeveloper`** (`sync-developer-plan.ts`) now
  also loops over the developer's own land listings the same way it
  already looped over projects, keeping `Lands.package`/`isFeatured` in
  sync exactly like `Projects.package`/`featured`.
- **`DeveloperPlanPanel.tsx`** (the Placements tab) shows a second "Your
  land listings" section with the same On/Off toggle, right below "Your
  projects" — only rendered when that developer actually has land listings
  of their own, and both sections' toggles spend from the same combined
  `spotsUsed` count.
- **Everywhere else** (ranking, badges, map pins, the similar-listings
  swap) needed ZERO new code — `landToProjectShape()` (the existing
  adapter that lets land reuse every Project-shaped display component) now
  also carries `package` onto the pseudo-Project it produces, so every
  package-aware surface that already reads `.package`/`.isFeatured`
  applies to land automatically, exactly the way it already does for
  projects. This is the main reason the scoped-down version above was
  worth building instead of skipping: the display-side payoff was nearly
  free once the data model carried the field through.
- Hero-slide auto-creation (the homepage carousel) still only ever
  represents a developer with one of their PROJECTS, never a land listing
  — `HeroSlides.project` is a required relationship to `projects` only, and
  extending it to also accept land was out of scope for this pass.
- Live-verified: `getAllLands()`/`landToProjectShape()` run cleanly against
  the real Supabase data (no existing land has ever had a package, so all
  show `package: undefined` → treated as free, exactly as expected); `/land`
  still renders 200 after the change.

### "Founding developer" discount + real billing cycles (2026-09-25/26) — build item 11

Numbers confirmed with the owner: **first 10 developers, 40% off**, global
cap (not per-account/time-boxed) — locked in for as long as they keep
subscribing, even through a later cancel/resubscribe.

- **Real billing cycles** (`BILLING_INTERVAL_MULTIPLIERS` in
  `packages.ts`): monthly (unchanged, x1), quarterly (x3, no separate
  discount), annual (x10 — exactly the "2 months free" already promised on
  `/pricing`, now a real number instead of just display copy).
  `Subscriptions.billing_interval` (new field, developer's own choice from
  the Placements tab) drives it.
- **Founding discount eligibility is decided at ACTIVATION, not creation**
  (`Subscriptions.ts`'s existing "becomingActive" hook, extended) — an
  abandoned/incomplete request never costs a developer their shot at a
  slot, since it was never confirmed as real. At the moment of activation:
  is this developer's `Developers.first_subscribed_at` still unset (their
  genuine first-ever activation, not just first-ever subscription row —
  their status can't be re-derived from OTHER canceled subscriptions once
  those no longer read 'active'), and are fewer than 10 developers
  currently `is_founding_developer`? If both, the amount is recalculated
  at 40% off and the developer is permanently tagged. `first_subscribed_at`
  itself is set on ANY first activation, founding or not — this is what
  keeps a later re-query from ever re-opening eligibility for someone who
  already used their one shot (matches "first 10 developers," not "first
  10 activations"). Never applies to Campaign (customPricing).
  `Subscriptions.founding_discount_applied` records the outcome per
  subscription, for audit only — the real decision logic lives in the
  hook, not this field.
- **Visible**: Placements tab shows "🎉 Founding developer — 40% off" once
  earned; `/pricing` shows a real, honestly-counted "X of 10 founding
  spots left" (a live Payload count, not a fabricated number) — or "now
  closed" once all 10 are taken.
- **A real infrastructure snag found and fixed along the way**: Payload's
  dev-mode schema push is interactive when it can't tell a new column from
  a rename, and that interactive prompt hangs forever with no TTY to
  answer it (see the payload-dev-push-interactive-hang memory — found
  2026-09-25, unrelated to this feature specifically, but this work is
  what next triggered it, for the new `billing_interval`/
  `founding_discount_applied`/`is_founding_developer`/
  `first_subscribed_at` columns). Resolved by running the schema push
  through `expect` (scripts a real pseudo-TTY, auto-selects "create
  column" at each prompt) instead of a plain piped script, then restarting
  the long-running local dev server so its own in-memory Payload instance
  picked up the now-correct schema (a plain DB fix wasn't enough — the
  already-running process's cached schema mapping needed a fresh boot to
  see it). Production is unaffected either way (`NODE_ENV=production`
  never does interactive push), but the live Postgres schema needed this
  one-time push regardless of which environment runs it, since dev and
  production share the same database.
- Live-verified after the restart: `/pricing` renders the real "10 of 10"
  banner, `payload.count` on the new `is_founding_developer` field returns
  correctly, and the other main pages (homepage, `/land`, `/projects`,
  `/developers`) all still respond normally.

## Payload admin redesign (`/cms`)

Rebrands the admin shell without touching schema/access/auth — three
customization points, all from `payload.config.ts`'s `admin.components`
(Payload 3.88's supported API, nothing internal):

- **`src/app/(payload)/custom.css`** — was an empty placeholder file, now
  loads Archivo (the admin route is isolated from the main site's font
  tree, so it needs its own `@import`) and overrides `--font-body`, plus
  every `.ln-*` class below. Payload's own semantic colors (success/
  warning/error) are untouched — retheming them would blur real status
  meaning (draft/published, validation errors), so brand orange (`#f47b36`/
  `#c65a1e`) is applied only inside components this pass fully controls
  (nav active state, stat cards, badges), not globally.
- **`AdminNav.tsx`** (`admin.components.Nav`, full replacement) — regroups
  every existing collection/global into Listings/Developers/Leads/Content/
  Marketing/Billing/Analytics/Users/Settings. Reads Payload's own
  `visibleEntities` prop (already permission-filtered by each collection's
  existing access/`hidden` rules) — no new permission logic. A slug not in
  the explicit map still gets a link under "Other" (safety net for future
  collections). Two items are role-gated views rather than collections
  (Billing → Overview for admin, My Billing for developer).
- **`AdminDashboard.tsx`** (`admin.components.views.dashboard`, full
  replacement) — real stat cards (`payload.count()`), Recent Leads/Recent
  Projects tables, Quick Actions. Renders `LeadAlertModeBanner` and
  `ListingTodoPanel` directly (they used to come from the `beforeDashboard`
  slot, which only Payload's *default* dashboard composes — replacing the
  view means composing them here instead). `DashboardHeading`'s old plain
  heading is superseded by the new time-aware greeting, not lost.
- **Billing views**: `BillingOverview.tsx` (admin-only — active
  subscriptions, MRR, expiring-soon, all from real `Subscriptions` rows; a
  "Plans" panel reads `packages.ts` directly since there's no separate
  database Plans table) and `MyBilling.tsx` (developer-only — every
  subscription across all of that developer's projects, since packages are
  per-project not per-account). `Subscriptions.ts`'s list view is also
  overridden (`SubscriptionsList.tsx`, same pattern as `Analytics.ts` →
  `AnalyticsDashboard.tsx`) with a readable table instead of the raw grid.
- **Deferred, not done here**: visual rebuild of the Projects/Developers/
  Leads list tables themselves (thumbnails, richer columns — same
  `views.list.Component` pattern, one collection at a time next), further
  Project edit-form tab reorganization, a real database-editable Plans
  collection, media library UX, deeper Analytics work.

## Neighborhood pages: content rules (owner brief, 2026-09-21)

A neighborhood row exists for every area with a published project (`/neighborhoods/<slug>`; fields: name, city, province, description, heroImage, highlights, nearby).
- **Description** (revised by the owner, 2026-09-21, on the Colombo 14 trial page): short — about 50–100 words, one or two short paragraphs — in our own words (never lifted from another site). **No prices and no market-mix sentences** ("most listings are older houses…", per-perch or per-house asking prices): the owner will add them later. **Never name a source website** (PropertyGuide, LankaPropertyWeb, ikman, Wikipedia…) in the visible text. The older pages still carry 150–250 word texts with price sentences and source names; they are trimmed to this rule as each page is rolled over.
- **Population** (optional `population` field): shown as the first line of the Overview list, always with its scope and year (e.g. "17,588 in the Grandpass South division (2012 census; no figure for all of Colombo 14)").
- **Nearby**: named schools, hospitals, shopping, restaurants, transport and landmarks. `distanceKm` only when a source states it. Search-snippet-only names are left out.
- **Hero photo**: an Unsplash (or Pexels) photo that really shows the area — check the photo page's location tag and look at the image first. Never a listing's render. Where no area-specific photo exists, use a city-level stand-in and flag it. `images.unsplash.com` is an allowed image host; `images.pexels.com` is not (copy to R2 or add the host and deploy first).
- Sources in priority order: LankaPropertyWeb area guide → PropertyGuide area guide → Wikipedia → web search; also tripadvisor, agoda, booking.com, facebook, primelands.lk, rome2rio and ikman.lk (asking prices only, as a sanity check). Do not use or hotlink images from LankaPropertyWeb, PropertyGuide or Google Images.
- Write through Payload (which mirrors to Supabase). A project only lists on its neighborhood page once its `neighborhood` relation is set.
- **Every listing gets a neighborhood page (owner, 2026-09-21).** When a listing is added, check `/neighborhoods` for its area; if there is no row, create the page (text + nearby + photos as above) and set the project's `neighborhood` relation. The project page's Neighborhood section then previews the guide and links to it, and `/neighborhoods` (linked from the footer and the homepage) lists it with its project count.
- **Landmark photos live in Known Landmarks (owner, 2026-09-21; trial on Colombo 14).** A gallery item with a `landmark` (must equal a Nearby place's name exactly) is shown in that landmark's card in the Known Landmarks section (photo panel with caption and credit; landmarks with a photo are listed first) and is left out of the "Photos of X" section; items without a `landmark` still form the Photos section, which is hidden when empty. Not yet rolled out to the other pages.
- **Photos: at least 5 per page** (`heroImage` + `gallery`), showing famous landmarks of the area (a well-known school, park, mall, temple, beach, station) — sharp, at least ~2400 px wide for the hero and ~1800 px for gallery photos, no blur, watermarks, night noise or heavy filters. Sources: Unsplash, Pexels, and Wikimedia Commons (CC0 / CC BY / CC BY-SA only). Check that a Commons file really shows the place (search hits match on words, not location — "Richmond Castle" returned Yorkshire). Every photo carries a caption saying what it shows (and "nearby, about N km" when it is not in the area) and a `credit` line; the hero's credit goes in `heroImageCredit` and prints under the gallery. Files are copied to R2 under `neighborhoods/<slug>/` (so `images.pexels.com` / `upload.wikimedia.org` never need to be allowed hosts). Where a small suburb has no photographed landmarks of its own, use the nearest famous ones and caption them honestly.
- The `/neighborhoods` index (`src/app/(frontend)/neighborhoods/page.tsx`) reuses the `/developers` A–Z directory layout and shows each area's project count.

## /blog (2026-09-29)

Rebuilt from a "check back soon" stub (`robots: noindex`) into a real,
indexed blog, following a reference the owner shared (an amini.ai blog
post + its resources/blog listing page):
- **Config-driven**, same pattern as `guides.ts`: `src/lib/blog.ts` holds a
  `BlogPost` type and a `blogPosts` record (slug, title, excerpt, category,
  author, publishDate, readMinutes, heroImage, intro, `sections[]`). Adding
  a post means adding a record, not a bespoke page.
- **Article sections as contained boxes** (owner, 2026-10-23): a `BlogSection` can set `tone` (`gray` / `sage` / `cream` / `lilac`) to sit in
  the site's soft box (`.blog-article-box--<tone>`, same textures as `.fdv-box`; 34px between boxes). Neighbouring sections use different
  tones (the land guide cycles gray, sage, cream, lilac). A takeaway `callout` inside a box takes a different tone from its box via CSS variables.
  Lists use `bullets`, illustrations use `image` (hosted on R2 `blog/<slug>/`).
- **Internal links in article copy** (owner, 2026-10-23): write `[text](/path)` inside a section `body` or the `intro`;
  `renderCopy()` in `blog/[slug]/page.tsx` turns only internal paths (starting with `/`) into links, styled dark with an
  orange underline (`.blog-article-body a`). Link to live pages only (check they return 200) and never to a `draft` post.
  "Before Buying Land in Sri Lanka" (2026-10-23) has 10 such links (land pages, neighbourhoods, developers, projects, a guide-style post).
- Both pages wrap in `.fdv-page` for its `--fdv-*` colour tokens (the same
  ones `/web-design`, `/for-developers` and `/pricing`'s Placement section
  read) rather than inventing a fourth palette.
- First post: "7 Ways Sri Lankan Developers Can Make Their Project
  Websites Sell More Units" — developer-facing content marketing for the
  web-design service, not buyer-side SEO. See `docs/seo-strategy.md`.

### Rebuilt again the same day: featured hero + card grid, dark article hero

The initial version above (plain thumbnail list, centred article title)
didn't match the reference closely enough — the owner sent the two amini.ai
URLs directly and asked for both pages to look like them, plus "I need to
have featured article on the hero section." Rebuilt both:
- **`/blog`**: the newest post now renders as a **dark full-bleed
  "Featured article" band** (`.blog-hero`) — image left, content right
  (stacks on mobile): a small `FEATURED ARTICLE` eyebrow (orange, with a
  short vertical accent bar — this is a section label, not the post's own
  category, so it's unrelated to the eyebrow removal below), title,
  excerpt, "Read article →" link, a divider, then the byline. Remaining
  posts (`rest`, everything after the first when sorted newest-first) render
  below as a plain 3-column card grid (`.blog-grid`/`.blog-card`, 2 columns
  under 900px, 1 under 640px) — hidden entirely while there's only one
  post, so nothing repeats the featured post as its own "grid of one".
  No category filter pills or pagination — still only one real category,
  not worth building; add once there are enough posts.
- **`/blog/[slug]`**: the centred title block is now a **dark full-bleed
  hero band** (`.blog-article-hero`) matching the listing's — "← All
  posts" back link, title, byline on the left, the post's hero image on
  the right (stacks on mobile), instead of a plain centred title over a
  separately-boxed image.
- **No category eyebrow anywhere** (owner, same session: "delete the
  eyebrow label on the articles. WEB DESIGN") — the old `.blog-list-category`
  / `.blog-article-category` elements are gone from both pages; `category`
  stays in the `BlogPost` type for later (e.g. a filter bar) but nothing
  reads it today.
- **Every dark band is a full-width block with a width-constrained inner
  container** ("article background needs to be full width, the text stays
  where it is") — `.blog-hero`/`.blog-article-hero` are plain `width: 100%`
  wrappers; `.blog-hero-inner`/`.blog-article-hero-inner` inside them carry
  the actual `min(1180px, ...)` reading width. The old `.blog-article`
  wrapper that constrained the *entire* article (title, hero image, body)
  to 760px is gone — each section now sets its own width, which is what
  lets the hero bands run edge to edge while the body text stays narrow.
- **Fixed a specificity bug** while in there: `.blog-article-body p {
  margin: 0 }` was unscoped, so it also matched `.blog-article-intro`
  (also a `<p>`, and a class selector alone loses to a class+element one)
  and silently zeroed its 48px `margin-bottom` — the intro paragraph
  butted straight up against the first H2 ("1. Use real photography and
  renders...") with no gap. This is exactly what the owner flagged
  ("needs spacing... the biggest difference. 1. Use real photography...").
  Rescoped to `.blog-article-body section p` (only a section's own
  paragraph, not the intro, which is a direct child of `.blog-article-body`
  and not nested in a `<section>`) — also bumped section spacing from
  36px/40px to a flat 48px while fixing it, closer to the reference's own
  rhythm.

## Payload auth pages (`/admin-login`, `/developers/login`,
`/developers/register`, `/developers/forgot-password`) (2026-09-30)

These 4 pages share `.payload-auth-page` — a white card (border-radius 0,
shadow) meant to look like the buyer-facing login/signup popup
(`.auth-modal-card`). It used to sit straight on the page's own plain
white background with nothing but a `0 24px 60px rgba(0,0,0,0.18)` shadow
marking its edge — since the card and the page were the same colour, that
shadow's blur read as a large, foggy "empty" gap above and below the card
rather than a crisp floating card. Owner: mobile spacing on
`/developers/register` and `/developers/login`, "on top and also...on
the bottom... be consistent."

Fixed by wrapping the card in a new `.payload-auth-bg` (plain full-width
band, `padding: 48px 0 64px`) with its own visible background, so the
card has real contrast to sit against; the shadow dropped to `0 12px 32px
rgba(0,0,0,0.12)` now that it isn't doing all the work of implying an
edge by itself, and the margin that used to live on `.payload-auth-page`
moved to the wrapper's padding instead (`margin: 0 auto` now). One gotcha
along the way: the wrapper's background was first written as `var(--fdv-paper)`,
which resolved to nothing — that token only exists inside `.fdv-page`,
which none of these 4 pages carry — so the "fix" initially changed
nothing. Uses the literal hex (`#f7f4ee`, the same value `--fdv-paper`
itself holds) instead.

Applying to a page means wrapping its existing
`<div className="static-page-shell auth-page payload-auth-page">` in
`<div className="payload-auth-bg">` — the inner div's classes are
unchanged.

## Project Overview: a "Source" credit line (2026-09-30)

Owner: "under the [Overview] paragraph you need to put a source, where
did you get those infos... the name of the company and mostly is the
builders... give it a link." `ProjectDescriptionSection`
(`components.tsx`) now takes an optional `developer` prop; when
`developer.website` is set, a small `Source: <developer name>` line
(linked, `.project-description-source`) renders right under the
description paragraph, separated by a thin divider.

- **Only the real prose description gets this**, not the floor-plan
  branch of the same component (a summary built from our own structured
  facts — bedrooms, price, status — not sourced from anywhere external).
- **Never shown without a real link** — no `developer.website`, no line;
  never fabricated.
- **No extra fetch needed**: every call site that renders the non-floor-plan
  branch (`/projects/[slug]/page.tsx`, the CMS `listing-preview.tsx`)
  already fetches the project's `Developer` record for other things
  (WhatsApp link, "Responds within 1 hour" badge) — just passed it
  through as a new prop. The floor-plan/land-plot call sites
  (`/projects/[slug]/floor-plans/[id]`, `/land/[slug]/plots/[id]`) don't
  pass `developer` here since that branch doesn't use it.
- CSS: `.project-description-shell p.project-description-source`
  deliberately repeats the `p` element selector to match
  `.project-description-shell > p:last-child`'s specificity and win on
  source order — otherwise that earlier, broader rule (same specificity
  otherwise) would apply the main paragraph's own larger/darker style to
  this line instead of its own smaller, muted one.

## Page section style: contained boxes (owner, 2026-09-30 — use for anything new)

Set on `/for-developers` and meant as the default for any new or redesigned
non-hero page section ("lets keep this in mind when designing anything new").

- **Contained box, never full-bleed**: max-width 1280px (the
  `.new-listings-section` width), 30px side / 56px top / 52px bottom padding,
  centred on a plain white page.
- **Each section its own soft, flat background** (different from its
  neighbours, texture-free, **no blue** — owner removed it): e.g. #f1f0ec,
  #f7f1e6, #ecf1ea, #f1ecf3.
- **34px between boxes** — same as the home page's section margin.
- **Heading**: left-aligned, same font/size as the home "New listings" head
  (`.featured-listings-head` h2: ref-sans, 400, 32px, 1.15, #1f1f1f; sub
  15px #6b6355, max 460px).
- **Floating menu** (`QuickjumpBar`) lists every section anchor; add an item
  whenever a section is added.
- Dark/hero-style sections are the exception (hero only).
- **No eyebrow labels** above headings (owner, 2026-09-30) — no small
  uppercase tag/pill over a section or hero title.

## /pricing page (redesigned 2026-10-01)

Same system as /web-design and /for-developers: split dark hero ("Packages at a glance" card built from
`PACKAGE_LIST`, so prices there never drift), then contained boxes — Packages (cream, comparison table +
founding-spots banner), How it works (gray, 4 cards), Placements (sage, sample cards), FAQ (lilac). Floating
`PricingQuickjump` lists every section anchor. **Owner: keep this page in sync with any future pricing /
package / placement change** — update `src/lib/packages.ts`, the How-it-works copy, the Placements cards and the
FAQ answers together, and remind the owner to regenerate the pricing PDF.


## Buyer account area (/account/*)

Redesigned 2026-10-02 in the contained-box system. `AccountShell`
(`src/components/account/account-shell.tsx`) puts the side menu
(`ACCOUNT_NAV_LINKS`, `src/lib/account-nav.ts`) beside the content column;
`AccountPageHero` is the dark split hero with one live count. Section boxes fill
the column (`.account-page .account-main` overrides the 1280px centring). Cards
are white with a 1px `#ececea` border and square corners (`.account-home-card`);
action buttons are `.account-btn`. All account pages (dashboard, saved, developments,
compare, alerts, enquiries, profile, settings) now use `AccountShell` +
`AccountPageHero`; forms use `.account-panel`, `.account-field`, `.account-input`. The login, signup
and password pages are intentionally left as they were.

## CMS admin look (2026-10-08)

Near-black sidebar (`#131313`) with a round "L" brand mark + role, collapsible groups, a "Find a page" box, rounded
dark-grey active item and red count badges (new leads); white workspace; list tables drawn as one bordered card per row;
pill-style tabs; dashboard opens with "What do you want to do?" task cards. The admin is forced to the light theme
(`admin.theme: 'light'`) because dark mode made cards dark under dark text. All styling lives at the end of
`src/app/(payload)/custom.css`; sidebar logic in `src/components/payload/NavSections.tsx` and `AdminNav.tsx`.

## Lanka360 (/lanka360, 2026-10-08)

3D map explorer for projects only (lands not yet): react-map-gl + the free OpenFreeMap "liberty" style (3D buildings
appear when zoomed in), tilted 58°. Nearby projects merge into numbered bubbles that split as you zoom, then become
price pins; top filter pills (city, type, status, bedrooms, price); selected project card top-left; horizontal listing
rail along the bottom. Data via `src/lib/lanka360.ts` (small per-project shape, projects without coordinates skipped).


## Menu icons (2026-10-09)

The "Company" item in the main menu (desktop and mobile) uses an office-building icon, not a briefcase (owner's request). The CMS sidebar's Developers entry is also a building.

## Listing order ("Recommended")
Paid tiers still outrank Free (hard partition by plan tier). Inside a tier the order is reshuffled on every visit, weighted by final_score, so the same project is not always first (owner, 2026-10-10). The server render keeps a stable order; the shuffle applies once the page has mounted (`rotationSalt` in `listing-page.tsx`). Applies to /projects, /search, /land and the collection pages (beachfront, luxury, villas...).


## Header search bar (2026-10-14)

The search field in the main nav (`.header-search`, `components.tsx`) is a soft grey (#f1f3f4) square-cornered field with the magnifier on the
left and the hint `Try searching "apartments in Colombo"`: no border, no orange button (the submit button is kept but visually hidden so
Enter and screen readers still work). Focused, it turns white with a light shadow. Suggestions drop down in a white square card.

## Key Features tabs (2026-10-16, owner)

Key Features tabs: Specifications, Finishes, General Features, Safety & Security, Indoor Features, Building & Services, Outdoor Features, Recreation & Wellness (only rows with no matching amenity), Sustainability, Accessibility, Utilities, and Road & Access (land developments) (labels in `KEY_FEATURE_CATEGORY_LABELS`, `src/collections/shared-fields.ts`). No "Highlights" tab. Documentation lives in the Ownership & Services "Documents" group. Do NOT put in Key Features: facts-sheet data (units, floors, sizes, bedroom counts, dates, location, developer, architect), balconies, or shared facilities that live in Amenities (communal pool, gym, clubhouse, playground). Marketing lines go to the project's Highlights. Restructure script: `scripts/restructure-key-features.ts` (backup in Stuff/Backups).

Each Key Features tab has its own icon (`KEY_FEATURE_ICONS` in `src/components/marketplace/components.tsx`): Specifications clipboard, Finishes paintbrush, General Features sliders, Safety & Security shield, Indoor sofa, Building & Services building, Outdoor trees, Recreation & Wellness dumbbell, Sustainability leaf, Accessibility, Utilities plug, Road & Access route; land tabs Location pin, Payment & finance wallet, Other features sparkles, Legal & documents file.

### Where a Key Features row goes (owner, 2026-10-16; follow this on every import and edit)

| Tab | Put here | Never here |
|---|---|---|
| Specifications | Construction specs: substructure, superstructure, foundation, roof, waterproofing, termite treatment, electrical, plumbing, drainage, infrastructure | Facts-sheet data, finishes |
| Finishes | Materials only: flooring, wall finishes, paint, ceilings, countertops, cabinetry, sanitaryware and fittings, doors, windows, glazing, colour scheme | Layouts or room arrangements (kitchen space, W/C count, pantry layout) |
| General Features | A/C, ceiling fans, wardrobes, TV points, smart home, hot water, appliances, blinds | |
| Safety & Security | CCTV, 24-hour security, access control, fire protection, escape routes | |
| Indoor Features | Layout and dedicated rooms: kitchen/pantry space, utility room, maid's room, W/C arrangement, living areas, dual key, duplex layout | Materials |
| Building & Services | Lifts, generator/power backup, water systems, waste, management, maintenance, concierge | Shared leisure facilities |
| Outdoor Features | Private garden, terrace, verandah, private pool or plunge pool, jacuzzi on a balcony, outdoor kitchen | Balconies (they go in Facts "Balcony") |
| Recreation & Wellness | Only shared-facility rows that have no matching amenity | Anything that exists in Amenities |
| Sustainability, Accessibility, Utilities, Road & Access | As named (Road & Access for land developments) | |

Facts sheet, not Key Features: unit counts, unit types and sizes, floors/towers, bedroom/bathroom/living-room counts, areas ("Area"), balcony ("Balcony" fact), construction start, completion, location, developer, architect. Amenities, not Key Features: communal pool, gym, clubhouse, playground, rooftop, parking, BBQ. Documents go in Ownership & Services "Documents". Never leave a group without a tab name.

## /links/projects and /links/land — Instagram link-in-bio pages (2026-10-20, split 2026-10-22)

Two pages, same design: **/links/projects** (`src/app/(frontend)/links/projects/page.tsx`, homes) and **/links/land**
(`.../links/land/page.tsx`, plots; built from social posts whose new `land` relation is set; price = the developer's
per-perch figure, "From Rs. X per perch"). Each hero links to the other. `/links` is the combined page (owner, 2026-10-23): hero with homes / lands counts, then a sage "Homes" box and a cream "Land" box, each with a "… only" link to the single-list pages. The Instagram bio points at `/links`. All three read `src/lib/bio-links.ts`, which leaves out posts whose `removedAt` is set (a post deleted on Instagram; the record is kept and shows a "Deleted on Instagram" badge on the dashboard Social page).
The description below is for /links/projects; /links/land is identical except for lands.
The @lankanewhomes Instagram bio points at /links/projects once (Instagram only allows bio-link
edits in the phone app); the page keeps itself current from the Payload `social-posts` collection: published Instagram
posts, newest first, one card per listing, cover = the post's first slide (fallback: listing hero). Card links carry the
same Instagram UTM tags as the captions (`utm_campaign=<slug>-social-<YYYY-MM of the post>`). Built in the same
contained-box system as /neighborhoods (owner: "built the design like this"): dark split hero (Browse new homes /
Follow @lankanewhomes, live-count panel: homes posted, latest post date), then a sage box holding one white panel of listing **rows like Instagram's own links sheet** (owner, 2026-10-21): 60px round
photo, bold name (+ "Latest" tag on the newest), small "area · price" line, chevron, divider lines; 2 columns of rows on
desktop, 1 under 900px. (Replaced the earlier 4-column photo-card grid.)
`noindex, follow`; revalidates every 5 minutes. Extra classes: `.bio-links-*` at the end of globals.css.


### Contact Us / Brochure form (2026-10-31)

`RequestInfoDialog` (standard and brochure variants) asks for a name, one phone-or-WhatsApp number and an optional email: no message, contact-method radios or consent checkbox (a note says replies come within 24 hours, no spam, and sending means agreeing to be contacted). A green "Get price on WhatsApp" button sits next to the submit button when the developer has a WhatsApp number. Errors are inline under the field. Fields are 48px / 16px text on phones and the buttons are sticky at the bottom so the keyboard never hides them. The land `inquiry` variant keeps its longer layout. Each field's first tap sends `form_field_focus` (register `field_name` as a GA4 custom dimension to report on it).

## Land overview text spacing (owner, 2026-11-02)

A land listing's description is plain text, often pasted with a blank line between every short line ("4Km to Hanwella town"). It is no
longer shown with `white-space: pre-line` (that made each short line a widely spaced paragraph). `src/lib/description-blocks.ts` turns it
into blocks: runs of two or more short lines that do not end a sentence become one tight bulleted list (`.project-description-list`),
everything else is a normal paragraph (14px between paragraphs, 6px between list items), and runs of spaces are collapsed. Used on
`/land/[slug]` only; project pages show the description as one paragraph.

## Social carousels, reels and covers (approved 2026-11-04 and 2026-11-05)

Scripts: `scripts/social/carousel_project_v2_light.py` (projects), `carousel_land_v2_light.py` (land: sage background, green `#3D5A35` bars with white text, no orange), `reel_cover_light.py` (reel covers, project or land). Config link is `www.lankanewhomes.com/projects|land/<slug>`.

- Content (logo, label, title, price box, link) sits 100 px from the left edge on carousels, reels and covers (full-screen mobile crops the edge). The link text starts inside its white strip.
- Carousel: bold 50 px headline, line step `size + 8`; bar label light (400) 18 px on a 34 px bar, uppercase; link line light (300) on a white strip, no "Listed on", always with `www.`; original faint 216 px grid under the photo fade; swipe slides show a long black arrow; last slide has a black LINK IN BIO box with white light text (18 px on 34 px), the FROM tab and a 124 px tall price box.
- Reel cover: see-through light fade (max alpha 150), light label bar, bold black two-line title, 150 px tall FROM and price box, white link strip with the link in 25 px light text.
- Reels: regular weight (400), uppercase, text scale 0.6, white location line, "2 AND 3 BEDROOMS" (uppercase AND) instead of "2 & 3".
- Facebook captions go out without a URL while the Page's monthly link allowance is used up; TikTok and Instagram captions carry the www link.

## /web-design redesign (2026-11-07, local only until the owner says push)

Section order now: split dark hero (orange main button, two-column "Everything we can put on your homepage" card with a Sample sites / Built for / Sign-off facts row) → **See what your site could look like** (`.wdx-sample.wdx-sample--light`, cream grid box; light-surface sample switcher; the real six sample sites stay in the switcher) → "A listing gets you found. A website tells your story." (gray, two cards with tick lists) → "What we can build." (sage, six numbered cards from `BUILD_ITEMS`) → How we work (cream, four "Step N" cards) → FAQ (lilac). No two neighbouring boxes share a background. The old "Built around your project" photo marquee (`HeroMarquee`) is no longer used on the page (component still exists in `web-design-frames.tsx`). No closing CTA band: the owner removed it earlier and the FAQ is the last section above the fixed quickjump bar. No eyebrow labels over headings or cards.

**Footer language switcher (owner, 2026-11-09):** EN / සිංහල / தமிழ் as one joined row of square buttons with no radius (`.footer-language`, same look as the old header dropdown) in the footer's bottom bar, right of the copyright line (stacked under it, centred, on phones). The current language is filled brand orange. It uses the same `LanguageProvider` as the mobile menu switcher; the header still has no desktop language dropdown.

## WhatsApp button asks for a name and number first (owner, 2026-11-09)

Every WhatsApp button on a listing (hero, mobile bar, contact card, sales center, "Get price on WhatsApp") opens the "Chat on WhatsApp" window
(`src/components/marketplace/whatsapp-capture.tsx`, mounted once in the frontend layout; it reuses the `request-info-*` dialog styles). The buyer enters a name,
a WhatsApp number (`PhoneField`) and can edit the prefilled enquiry. "Continue to WhatsApp" saves a lead (`/api/leads`, source `whatsapp`, no email needed),
then opens the developer's `wa.me` link with the enquiry. If saving fails the buyer still reaches WhatsApp. `/api/leads/whatsapp-continue` stamps
`whatsapp_continued_at` on the lead and logs the `whatsapp_click` event. The developer's WhatsApp icon on a developer profile page (no listing) still opens WhatsApp directly.

**Nav search = hero search (owner, 2026-11-09):** the header search submits exactly like the home-page hero search: land phrases ("plots in Negombo") go to /land, everything else to /search?q=, an empty search opens /search, and a `search` event is logged (`search_location: nav`). On phones the header search icon opens /search.

**Contact windows (owner, 2026-11-09):** the contact / request-info / brochure / inquiry and WhatsApp windows are one family: the title band ("Request information", "Chat on WhatsApp", "Download Brochure") has a light grey background with a thin line above and below, the body is plain white with no grid, the listing name is followed by its location and city, and on phones the last button has only a small gap beneath it (plus the iPhone safe area).

**Search chips (owner, 2026-11-09):** `SEARCH_QUICK_CHIPS` (src/lib/search-chips.ts) lists the hero category links plus Lakefront, Apartments and Condominiums. The live order comes from `/api/search/chips`: chips with the most listings first, chips with no listings hidden, at most 12. They show under the Search button of the phone pop-up (nav icon and home hero) and, on desktop, in a dropdown when the nav or hero search box is clicked and empty.

## Key Features: category rows, room columns inside (owner, 2026-11-15)

The Key Features accordion keeps its normal look (shell, dotted pattern, icon rows, open state). Rows are categories from `KEY_FEATURE_CATEGORY_LABELS`
(General Features, Building & Structure, Building Services, Indoor Features, Outdoor Features, Interior, Finishes, Utilities & Services, Safety & Security,
Sustainability, plus older Specifications / Recreation & Wellness / Accessibility / Road & Access). When a category's items carry a `field` (the room or topic:
Doors & Windows, Living Areas, Kitchen, Bedrooms, Bathrooms, Flooring, Walls & Ceilings, Air Conditioning, Hot Water, Elevators, Parking...), the open row shows
those fields as columns (3 across, 2 under 1000px): a plain 16px heading with a single-colour Lucide line icon (`featureFieldIcon`: exact tab icon, else keyword rules for every stored field name, else a tick),
a hairline underline, and the lines beneath, all on a very light grey box (`#fafafa`, owner-approved 2026-11-15). NO orange rules, colour or emoji (the owner rejected card, orange-underline and nested-tab versions the
same day). Items with no field (e.g. Safety & Security) show as plain lines. A value written as `a; b; c` shows as separate lines. Styles: `.key-features-block`,
`.key-features-block-title`. Grand Apartments is set up this way (`scripts/add-grand-features-and-neighborhoods.ts`); the Postgres enum for the category key was extended
with `interior` and `building-structure` (projects and lands).

## Ownership & Services uses the same room-box design (owner, 2026-11-15)

`OwnershipServicesSection` (project, land "Services", floor-plan and preview pages) keeps its green shell and its two accordion rows (Ownership & Purchase, After-Sales & Services).
An open row now shows its topics (Purchase Requirements, Maintenance, Buyer Eligibility, Resident Services, Foreign Ownership, Required Documents, Handover Support, Property
Management, Legal Requirements, Freehold / Leasehold, Title Information, Warranty...) as the same light-grey boxes as Key Features (`.key-features-block`), each with a plain line icon
from `featureFieldIcon` (Wallet = purchase, Users = buyer / resident, Wrench = maintenance / management, ScrollText = title / legal, Gift = handover, Globe = foreign ownership,
ShieldCheck = warranty). Rows without topic names keep plain lines.

## Dashboard sidebar (new look, 2026-11-16)

`/dashboard` sidebar (`_components/AppShell.tsx`, items in `_components/nav.ts`): soft grey panel, square corners, small uppercase captions
("Work" over the top pages, "Manage" over the collapsible groups, divider between), 18px light-stroke icons, sub-pages hang off a thin
vertical guide line, and the open page is a white pill with a 3px orange (`bg-brand`) bar on its left edge. Badges stay orange-tinted.

## Listing small print: last update + source note (owner, 2026-11-17)

`ListingDisclaimer` (`src/components/marketplace/listing-disclaimer.tsx`) sits at the very bottom of every project (`/projects/{slug}`) and land (`/land/{slug}`) page, after Similar
listings: a "Last update: Nov 16, 2026" line (the listing's own `updatedAt`, Asia/Colombo time, falls back to `createdAt`) and a short plain note, rewritten for
LankaNewHomes, saying details come from developers' websites, brochures, adverts and our own research, can change without notice, and should be confirmed with the
developer. Style `.listing-disclaimer`: 11px, weight 400, muted `#8a8478` (date line `#6b6355`), no heading, no box, no uppercase. Do not copy another site's wording. Plot,
floor-plan and preview pages do not carry it yet.
### Contact form updates and Subscribers (2026-11-18)
- /contact has an optional "Send me" group of tick boxes (Newsletter, Latest news, New listings & price drops, Launch offers), all off by default, one short line each.
- Every contact form submission is emailed to developers@ and, on the live site only, saved to the admin-only `subscribers` collection, shown as "Contacts & subscribers" (/dashboard/subscribers): name, company, phone, who they wanted to reach, every message (newest first) and what they ticked. Same email twice merges into one row. Status: `subscribed` = ticked a box (the newsletter list), `contact_only` = just wrote to us, `unsubscribed`.

### Unsubscribe (2026-11-18)
- Every marketing email (newsletter, news, new listings, launch offers) must end with `unsubscribeFooterHtml(email)` and send `listUnsubscribeHeaders(email)` (src/lib/unsubscribe.ts), so the mail app shows its own Unsubscribe button too. Transactional emails (lead alerts, password reset, verification) do not get it.
- The link is `/unsubscribe?e=<email>&t=<signed token>` (HMAC of the email with `PAYLOAD_SECRET`, or `UNSUBSCRIBE_SECRET` if set). The page asks for one click, then `/api/unsubscribe` marks the person `unsubscribed` in Contacts & subscribers, creating the row if they were never in it. Unsubscribed means every list: never email them marketing. Ticking a box on /contact again subscribes them.

### Newsletter template and preview (2026-11-18)
- `renderNewsletter()` (src/lib/newsletter-email.ts) builds every marketing email: the unsubscribe line is a note row just above the dark footer (owner, 2026-11-23: the dark footer with the site blurb, www link and Follow us is ALWAYS the last thing in every email; all notes go above it), and the mail app's own Unsubscribe header is returned too. Send only to Contacts & subscribers with status `subscribed`.
- /dashboard/newsletter (admin): subscriber counts, this week's newsletter with its preview and buttons, the past issues, and the list of people who unsubscribed.

### Weekly newsletter (2026-11-29)
- Owner: "you need to send weekly emails newsletter ... what needs to be sent, once I approve it, you send it". Flow: every Thursday 03:30 UTC (9:00 am Sri Lanka) the worker calls `/api/cron/newsletter-draft`, which builds this week's draft (`src/lib/newsletter-weekly.ts`: projects and land that went live in the last 7 days, newest first, at most 6 + 4, plus articles from the last 14 days; nothing new = recently updated listings, flagged `empty`) into a `newsletter-issues` row (Payload-only, `supabase/migrations/20261129120000_newsletter_issues.sql`) and emails the owner the "ready to approve" notice (`src/lib/newsletter-approval-email.ts`, email design 23) once per week.
- Nothing reaches subscribers until the owner approves: `/dashboard/newsletter` shows the draft (subject, opening line, items table, the real preview) with "Approve and send to N subscribers" (tick box first), "Send me a test copy" (owner's Gmail, `[TEST COPY]`), "Rebuild draft from the latest listings" and "Skip this week"; past issues table underneath. Server actions in `newsletter/actions.ts`; notice banner via `?notice=&ok=` like the Featured page.
- Command line (`scripts/newsletter.ts`): `preview` (no database write, `OUT=` saves the HTML), `draft`, `test`, `send` (lists recipients only), `send --apply` (the real send, sets `LEAD_ALERTS_LIVE=true`) and `skip` (the owner said not to send this week). Off the live site a send diverts one sample to the test inbox, like every other email channel. One issue per week; sent or skipped is final.

### Daily report to the owner (2026-12-04)
- Owner: "I want you to send me an email everyday about the analytics, all the key events and also the leads info (lead name, country, developers ... how: brochure, request form ...) ... at 9am everyday Canada time", to lankanewhomes@gmail.com. Email design 24, `src/lib/daily-digest-email.ts`; data in `src/lib/daily-digest.ts` (Payload `analytics` events and `leads`, same exclusions as the dashboard: no duplicates, no bots, no data-centre traffic, nothing before `ANALYTICS_START`).
- Timing: `/api/cron/daily-digest`, called by the worker at 13:00 and 14:00 UTC (`wrangler.jsonc` cron `0 13,14 * * *`); only the call that lands at 9 o'clock Toronto time sends (EST winter = 14:00 UTC, EDT summer = 13:00 UTC). Window: the 24 hours before the top of that hour, compared with the 24 before.
- New helpers in `src/lib/email-layout.ts`: `emailStatTiles` (big-number tiles with change) and `emailDataTable` (small bordered table). Commands: `scripts/daily-digest.ts preview|send`. Not built: country for page views (events carry only a city).

### Developer weekly report: leads section (2026-12-07)
- Owner: "send the weekly report to the developers, also mention if got any leads, include that also, they need to register to see the leads". `src/lib/developer-weekly-report-email.ts` (`leadsSection`) lists the week's enquiries (buyer, country, listing, how). A developer with no account sees the contact masked and a Register box and button (same lock as the instant lead alert, `leadsLockedFor`); a registered developer sees each lead's status and an "Open my leads" button. A buyer's real phone or email is never in the email. Full rules: `docs/owner-rules/email-design.md`, "Developer weekly report".

## Header mega menu (desktop)

Set 2026-11-20 (owner sent a reference of a full-width shop menu). Hovering
**New Homes for Sale / Land / Company** opens a full-width white panel under
the header instead of the old small dropdown.

- Markup and the link lists: `src/components/marketplace/mega-menu.tsx`
  (`MEGA_MENUS`, `NavMegaPanel`). Styles: `.nav-mega*` at the end of
  `globals.css`.
- Left: link columns. Regular-weight (not bold, owner 2026-11-20) 20px heading, 16px regular links, underline on
  hover, no tinted hover box.
- Right: a "Featured listings" (or "Featured land") block, 2 x 2 photo tiles,
  4:5, dark gradient at the bottom, white regular-weight name (not bold, owner 2026-11-20) and small city. Under it
  an underlined "View all" link.
- Tiles come from `/api/nav/featured`: listings marked Featured first, topped
  up with the best-scored listings so the block is never empty. Sold-out
  listings are never shown.
- The page behind the open panel is dimmed. Clicking a link closes the panel.
- Phones keep the slide-down accordion menu, unchanged.

### Postal code pages: listing sections, counts and floating menu (owner 2026-12-14)

- Town and district pages show new homes and land as two separate sections right after the hero (`PostalListingSections`). Every box under the hero on ALL postal code pages (hub, districts, towns) uses one background: gray #f1f0ec with the dot texture, the hub's "Postal codes by district" box (`.postal-page` in globals.css; owner 2026-12-14: "i like this bg ... be constant"), except the two listing sections, which keep the home page's own backgrounds: New homes mint #dfeae8 with teal box lines, Land sage #e8ede2 with green box lines (owner 2026-12-14); the "nothing listed" box on a town with no listings uses the mint one too. Headings are `h2` with a one-line description under them; the "See all N" link has 28px of space above it.
- Cards on the hub and district pages show the count on its own green line (#2E7D4F) under the postal code, split like "13 listings (5 projects, 8 land)"; districts and towns with listings come first, most listings first, then A to Z.
- Floating bottom menu (`PostalQuickjump`, the shared QuickjumpBar): hub = Districts / Most searched / Colombo 1 to 15; district = New homes / Land / Towns; town = New homes / Land / Nearby codes (the "at a glance" facts section is last on the page and not in the menu). New homes and Land use the phone menu's own icons (MobileBuildingIcon / MobileLandIcon paths). No "About" tab.

## "At a glance" fact boxes and "See all" buttons (owner 2026-12-15)

- Every "… at a glance" fact box ("{Town} at a glance" on postal town pages, "Brand at a glance" on /press) uses ONE background:
  `fdv-box--glance`, warm cream `#f7f1e6` with the fine grid texture. It is separate from the gray `#f1f0ec` used by the other postal-page boxes
  (the `.postal-page` all-gray rule is overridden for it). Owner: "for all this type of section we need a new bg ... keep it constant".
  Use `fdv-box--glance` for any new fact-sheet box so it stays the same.
- The "See all N new homes / land listings in {Town}" links under the postal listing sections are buttons, the same `.featured-listings-button`
  as the home page "View all new listings" (Ink `#1a1a1a`, square corners, Archivo 14px / 600, 48px high, ArrowUpRight icon).
- Every "About … postal codes" box (district page, postal hub) uses `fdv-box--about`: soft lilac `#f1ecf3` with the fine grid texture, the same on
  all postal code pages (owner 2026-12-15: "need a new bg ... be constant throughout the postal code sites").
- Postal code pages, the whole colour scheme in one place (owner 2026-12-15: "be constant ... apply these colours and styling"). One colour per kind of box, the same on the hub, district and town pages:
  | Box | Class | Colour |
  |---|---|---|
  | Lists of districts / towns / nearby codes / "Most searched" / Colombo 1-15 | `fdv-box--gray` | gray `#f1f0ec`, dot texture |
  | New homes for sale | `fdv-box--home-new` | mint `#dfeae8`, teal box lines |
  | Land for sale | `fdv-box--home-land` | sage `#e8ede2`, green box lines |
  | "{Town} at a glance" facts | `fdv-box--glance` | cream `#f7f1e6`, fine grid |
  | "About … postal codes" | `fdv-box--about` | lilac `#f1ecf3`, fine grid |
  "See all N …" links under the listing boxes are `.featured-listings-button` buttons. Do not use `--sage`, `--cream` or `--lilac` on a postal page; pick the row above.
- Listing cards on postal code pages are the home page "New listings" card (owner 2026-12-15): status badge ON the photo, photo arrows always visible (`.postal-page .listing-grid-card-carousel-arrow`). An attempt to move the badge above/under the title was reverted the same day.

## /compare page (redesigned 2026-12-15)
Owner: "there is space between left and right. on this page it needs to match the breadcrumbs and also redesign this page". The page is now an `fdv-page` like /about and /press, so the header, breadcrumb, hero, box and footer share the same 1244px container (it used to be a separate 1100px shell with its own padding). Layout: dark hero ("Compare projects." + one line), then one gray `fdv-box` holding a white table: 4:3 photo and name (Archivo 18px / 400) per listing, left-aligned rows with 14px / 600 muted labels, 15px values, zebra rows, and a full-width ink "View project" button (`.featured-listings-button`) per column. On phones the label column stays pinned while the listings swipe. The address shows the city only when it is not already in it, and a bare "-" shows as "—".
- The /compare hero is a short band (about 140px: 38px title, one 16px line), not the tall section-page hero (owner 2026-12-15: "make the compare hero shorter").
- /neighborhoods area cards (owner 2026-12-15: "make it like the postal codes cards"): every district group box is gray `fdv-box--gray` (no more gray / sage / cream / lilac cycle), and the "N new homes · N land plots" line is green `#2e7d4f` when the area has any listing, muted when it has none, like the postal town cards.
- /neighborhoods index redesigned (owner 2026-12-15: "the user needs to scroll through too much to see all the listings"): instead of 21 separate district boxes, one gray box "Browse all N areas" with a search field, an "Only areas with listings" tick (on by default, so empty areas drop out), district jump chips (with listing counts), and the districts as white cards in 3 columns (2 on tablet, 1 on phone), one compact row per area ("Colombo 05 .... 6 homes · 0 land", green when there are listings), areas with listings first. Component `src/components/marketplace/neighborhood-directory.tsx`, CSS `.nb-dir-*`. Hidden rows keep the `hidden` attribute, so every area link stays in the HTML for crawlers.
- Postal code pages, compact lists (owner 2026-12-15: same idea as the /neighborhoods redesign, "the user needs to scroll through too much"): the district list on the hub, "Most searched", "Colombo 1 to 15", the towns of a district and "Postal codes near {Town}" are one row per item in a white panel (`PostalList`, `.pc-list-*`; 3 columns, 4 for the town list; 2 on tablet, 1 on phone): name, postal code (or town count / km), and a green "N listings" when there are some. The district town list has a search box (name or code); non-matching rows get `hidden`, so all links stay in the HTML. Colombo's 178 towns went from about 9,000px of cards to about 2,300px. The "at a glance" and "About" boxes are unchanged.
- Postal code lists have the same controls as /neighborhoods (owner 2026-12-15: "is it like neighbourhood page, with filters and everything"): a search box, an "Only with listings" tick (off by default, because a postal code lookup must show every town) and a "Showing X of Y" count, on the hub (districts, Most searched, Colombo 1 to 15) and on every district page (`PostalList` `searchLabel` + `listedToggle`).
- Postal hub and district pages now look like /neighborhoods (owner 2026-12-15: "i like how neighbourhood page looks like"), via `PostalDirectory` (`postal-directory.tsx`, same `.nb-dir-*` CSS): search, "Only with listings" tick (off by default), "Showing X of Y", jump chips (provinces on the hub; "With listings" + A to Z on a district page), and white group cards in 3 columns with one row per district / town. Hub groups districts by province; a district page shows a "Towns with listings" card first, then one card per letter (towns without listings). "Most searched", "Colombo 1 to 15" and "near {Town}" stay as the compact `PostalList`. Fonts (15 / 13 / 14 px) and spacing (42 px rows, 18 px side padding, 20 px column gap, 16 px under the tools row) are the same on both page types.
- Postal town and district pages show up to 12 new homes and 12 land plots in their listing boxes (3 rows of 4), not 6 (owner 2026-12-15: "show more of the listings"); "See all N ..." is still the button to the full list. `getTownListings` / `getDistrictListings` default `limit = 12`.
- The postal town and district floating menu shows the listing totals in its tabs, like the neighbourhood page: "New homes (94)", "Land (135)" (`PostalQuickjump` `homeTotal` / `landTotal`, the real totals, not the 12 shown).
- Postal code rows show the total listings, e.g. "229 listings" (owner 2026-12-15: "how many listings is better"): the district rows on the hub (no town count any more), the Colombo 1 to 15 and Most searched rows (with the postal code), the towns on a district page and the nearby codes on a town page. Helper `listingsLabel` in `src/lib/postal-listings.ts`. /neighborhoods keeps "N homes · N land plots".
- The postal hub no longer has a "Colombo 1 to 15" section or floating-menu tab (owner 2026-12-15: "we already have it on top right"); the hero's "Colombo postal codes" button and the Colombo district page cover it. The hub boxes are: districts (by province), Most searched, About.
- Postal town pages no longer have the cream "{Town} at a glance" box (owner 2026-12-15, asked which change to make on town pages): sections are now New homes, Land, Postal codes near {Town}. The postal code, district and province are still in the hero and the page's JSON-LD; the "how to address post" paragraph and the Sinhala / Tamil names went with the box. The `fdv-box--glance` style stays for /press "Brand at a glance".

## Left icon rail uses the nav menu icons (2026-12-15, owner: "lets be constant with icons")

The quick-filter shortcuts in the left rail (`MapSidebar`) use the same thin one-stroke icons as the header nav: New Listings = the nav "New Homes for Sale" icon, Apartments = the nav building icon, Lands = the nav Land icon. These live in `src/components/marketplace/nav-icons.tsx` (`MobileHomeIcon`, `MobileBuildingIcon`, `MobileLandIcon`, `MobileCompanyIcon`), shared by the header and the rail. Shortcuts the nav has no icon for (Pre-Con crane, Residences skyscraper, Villas house, Waterfront wave) use Tabler icons at stroke 1, 22px, `#1f1f1f`. New icons for the rail should follow this: 22px, stroke 1.

Left rail background: neutral grey `#f5f5f4`, border and divider `#d8d8d8`, hover `#ececea`. A cream version was tried and put back on 2026-12-15 (owner: "put the bg back how it was").

## "Browse more" link section (2026-12-15, owner: "redesign this section Browse more")

`SeoLinkButtons` (`seo-about-block.tsx`; headings "Browse more", "More like {project}", "Keep exploring") is one gray `#f1f0ec` box with a 24px weight-400 heading and the links as white tiles (`.seo-link-tile`: label 15px / 600 plus an `ArrowUpRight` icon on the right, 56px tall, `#e4e0d6` border, ink border and a small arrow nudge on hover), in a grid of 300px-minimum columns (one column on phones). It replaces the old row of outlined buttons. The 404 page still uses the old `.seo-link-button` style.

Homepage hero text (owner, 2026-12-15: "no bold for hero home page texts"): heading, line under it, search box, region picker and the quick-link chips are all weight 400 (they were 500). Override at the end of `globals.css` under `.luxury-hero-two-panel`.

## Page speed rules (2026-12-15)

- The site font (Archivo) is imported from `src/lib/site-font.ts` only. Never import `src/lib/local-fonts.ts` (sample-theme fonts) from the
  main or dashboard layout or any shared component: it makes every page preload all its font files ahead of the hero photo.
- The homepage hero's first slide uses `preload` + `fetchPriority="high"`; other slides stay lazy.
- Give `next/image` a `sizes` that matches the real column width (e.g. city tiles: `(max-width: 760px) 50vw, 25vw`), not `100vw` by habit.
- A photo with its name written on top of it (city tiles) gets `alt=""` so screen readers do not read the name twice.

## Price guide "Price by area" (2026-12-16, owner: "lets redesign this section", then "redesign it better", chose the staircase chart)

`PriceGuidePage` (`price-guide-page.tsx`, the apartment-prices-in-colombo style guides) shows the areas with `PriceStairs` (`price-stairs.tsx`, client component): a white board (hairline `#e4e0d6`, 32px padding, 20px/16px on phones) with one column per area, cheapest to dearest "From" price left to right. Column height = From price, price above the column, area name and project count below. Stone bars `#e4e0d6`, hover orange `#f99958`, active (tap, hover or focus) brand orange `#f47b36`; ink `#1c1c20`, muted `#6b6355`, square corners, regular weight. The picked area's numbers (From, Range or "Single price", Typical start) show in a Stone `#f1f0ec` strip underneath; the first (cheapest) area is picked by default. All areas' detail text stays in the HTML (`hidden`). On a phone the chart scrolls sideways (min width 860px). Classes `.pg-st-*` in `globals.css`. Earlier 10-card grid and a bar-row table were rejected.
- Homepage slideshow dots: each dot button is a 24px tap area with a 12px dot drawn by `::before` (owner OK 2026-12-17). Keep tap areas
  at least 24px for any small control.

## Sample developer websites rebuilt, one design each (owner, 2026-12-30: "feel like a 10 000 dollars worth website")

Replaces everything above about the shared `.smp-*` template, `theme-*.ts`, `sample-data.ts`, `sample-site.tsx` and `location-map.tsx` (all deleted). The six samples used to be one layout in six colour sets; now each is its own page with its own stylesheet and one signature feature. Routes are unchanged.

| Sample | Look | Signature feature |
|---|---|---|
| Halcyon | leaf green, araliya yellow, Cormorant | clickable site plan of 32 plots |
| Meridian | night blue, lamp yellow, Space Grotesk | choose a floor, the view changes |
| Azure Cove | white, lagoon, coral, Fraunces italic | one day pinned to the scroll, sunrise to night |
| Obsidian | black and white, Archivo 900 | drag from negative to print |
| Highgrove | mist to valley green, tea amber, Newsreader | villas on a cut through the hill, height marker |
| Willow Court | sky blue, plum, painted walls, Poppins | street of houses to tap, monthly payment planner |

- Code: `src/components/web-design-sample/sites/<name>.tsx` + `.css` (class prefix `hal- mer- azu- obs- hig- wil-`). Shared: `sample-shell.tsx` (sample bar, header, phone bar, scroll motion), `plan-drawing.tsx` + `plans.ts` (furnished floor plans drawn from a room list), `sample-enquiry-form.tsx`, `sample-themes.ts` (titles, fonts), `sample.css` (shared rules only).
- What the visitor picks (plot, floor, house, villa) is carried into the enquiry form.
- Still made up and still says so: sample bar, footer note, "Price on request" (never an invented price), form sends nothing, `noindex`. The Willow Court planner uses the visitor's own numbers.
- Photos are Unsplash free licence; use real Sri Lankan places where possible. Never use a real project's renders here.
- A nested section that changes `--c-ink` must also set `--c-plan-wall`, or its floor plan keeps the page's ink colour.
- Each sample is a full website of 8 or 9 pages (owner, 2026-12-30: "you can create multiple pages"). Page list, titles and descriptions: `sample-pages.ts` (`SAMPLE_PAGES`), which also feeds the header, footer menu and links (`samplePath`, `askPath`). Every inner page has its own layout and one thing to do (month picker, sun over a courtyard, payment steps, tower that grows while scrolling); do not fill them from one shared template. Pages live in `sites/<name>-pages.tsx` + `-pages.css` (prefixes `halp- merp- azup- obsp- higp- wilp-`), shared facts in `sites/<name>-data`, header and footer in `sites/<name>-frame.tsx`, route `web-design/sample/<name>/[page]/page.tsx`. Home detail pages use `PlanWalk` (rooms light up on the plan, sizes worked out from the drawing). "Ask about it" links carry the home into the contact form through `?home=`.
- A new sample = site, frame, data and pages files with their stylesheets, three route files, its pages in `SAMPLE_PAGES`, one line in `SAMPLE_THEMES` and one in `SAMPLE_SITES` (`web-design-frames.tsx`, with its `feature` text).
- On `/web-design` the six designs slide by themselves, right to left, every 7 seconds (owner, 2026-12-30). A picked tab stays 20 seconds. It waits while off screen, under the mouse, paused with "Pause slides", or while the next design is still loading; it never starts for reduced-motion visitors. Only the current, leaving and next previews are loaded.
- `/web-design` shows real pictures of the inner pages (owner, 2026-12-30: "update the website also"): four under the sliding previews (`SAMPLE_PAGE_SHOTS`, change with the design) and one in each "What we can build" card; each opens the page it shows. Files: `public/web-design/pages/<sample>-<page>.webp`; retake one when its page changes. The page counts in the hero are counted from `SAMPLE_PAGES`.
