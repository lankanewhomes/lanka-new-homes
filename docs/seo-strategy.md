# SEO Strategy — NewHomesSrilanka

This file is the source of truth for the site's SEO information architecture:
which URL targets which keywords, and the tactics applied across those pages.
Update this file whenever a new keyword group or page is added.

## URL structure

| URL | Purpose | Status |
|---|---|---|
| `/projects` | All new projects, Sri Lanka wide | existing, rebuilt |
| `/projects/pre-construction` | Pre-construction / off-plan / upcoming projects | new |
| `/projects/colombo` | Colombo-specific projects | new |
| `/projects/luxury` | Luxury apartments/condos across Sri Lanka (was Colombo-only until 2026-09-18); title/H1 "New Luxury Apartments & Condos" and luxury condo keywords added 2026-11-05 (owner request) | new |
| `/projects/branded-residences` | Branded residences | new |
| `/projects/villas` | New villa developments | new |
| `/projects/beachfront` | Beachfront/resort residences | new |
| `/projects/lakefront` | Lakefront apartments, residences and villas with lake views (added 2026-11-09, owner request) | new |
| `/projects/serviced-apartments` | Serviced apartments | new |
| `/projects/port-city-colombo` | Port City Colombo specific | new |
| `/projects/brand-new-houses-for-sale` | "brand new house for sale in Sri Lanka" / new houses / new villas / townhouses — all House, Villas, Luxury Villas and Townhouse listings that are not Completed (added 2026-10-10, owner request) | new |
| `/projects/gated-community-houses-for-sale` | "gated community house" / gated community houses for sale sri lanka — House, Villas, Luxury Villas and Townhouse listings that mention a gated community (added 2026-11-05, owner request) | new |
| `/projects/prime-lands-apartments` | "Prime Lands apartments" / Prime Lands homes — every listing whose developer is Prime Lands (apartment drafts appear as they are published) (added 2026-10-11, owner request) | new |
| `/land/best-land-for-sale-in-colombo` | "best land for sale in Colombo" — all land plots in the Colombo district, about text built from live counts (added 2026-10-11, owner request) | new |
| `/land/cheap-land-for-sale-in-sri-lanka` | "cheap land for sale sri lanka" — the 60 lowest-priced plots by published price per perch; text from live data (added 2026-10-11, owner request) | new |
| `/land/1-acre-land-for-sale-in-sri-lanka` | "1 acre land for sale in sri lanka" / "1 acre land price in sri lanka" — acre-size plots (160 perches+), acre/perch conversion, published per-perch price by district; no invented market price (added 2026-10-11, owner request; only 1 acre-size listing so far) | new |
| `/land/rural-land-for-sale-in-sri-lanka` | "rural land for sale in sri lanka" — plots outside Colombo/Gampaha/Kalutara (added 2026-10-11, owner request) | new |
| `/land/farm-land-for-sale-in-sri-lanka` | "farm land for sale in sri lanka" — agricultural/farm plots; **no such listings yet, so the page is noindex and left out of the sitemap until one is added** (added 2026-10-11, owner request) | new |
| `/projects/colombo/colombo-{n}` | "apartments for sale in colombo 7" etc. (Colombo 1-15; volumes: 7 = 260, 5 = 260, 6 = 210, 4 = 170, 3 = 140, 2 = 110, 15 = 50). One page for every postcode 1-15; a postcode with no apartment listing (today 1, 9-13) is noindex and left out of the sitemap until it gets one (2026-11-09); text from live data in `src/lib/colombo-postcode-pages.ts` (added 2026-11-09, owner request) | new |
| `/projects/luxury-apartments-for-sale-in-colombo` | "luxury apartments for sale in colombo" (110/mo) — Colombo apartments from Rs. 60M or marked luxury (added 2026-11-09, owner request) | new |
| `/projects/cheap-apartments-for-sale-in-colombo` | "cheap apartments for sale in colombo" (110/mo) — Colombo apartments starting at Rs. 40M or less (added 2026-11-09) | new |
| `/projects/brand-new-apartments-for-sale-in-colombo` | "brand new apartments for sale in colombo" (90/mo) — Colombo apartments not completed (added 2026-11-09) | new |
| `/projects/2-bedroom-apartments-for-sale-in-colombo` | "2 bedroom apartments for sale in colombo" (90/mo) — Colombo apartments with a 2-bedroom floor plan (added 2026-11-09) | new |
| `/projects/houses-for-sale-in-colombo` | "houses for sale sri lanka colombo" (8,100/mo) — house/villa/townhouse listings in Colombo (added 2026-11-09) | new |
| `/projects/houses-for-sale-in-kandy` | "houses for sale sri lanka kandy" (4,400/mo) — all Kandy listings (added 2026-11-09) | new |
| `/projects/houses-for-sale-in-negombo` | "houses for sale in negombo" (1,900/mo) — all Negombo listings (added 2026-11-11, owner request) | new |
| `/projects/houses-for-sale-in-nugegoda` | "houses for sale in nugegoda" (1,600/mo) — all Nugegoda listings (added 2026-11-11) | new |
| `/projects/houses-for-sale-in-galle` | "houses for sale in galle" (1,300/mo) + "property for sale sri lanka galle" (90) — all Galle listings (added 2026-11-11) | new |
| `/projects/houses-for-sale-in-dehiwala` | "houses for sale in dehiwala" (2,400/mo, difficulty 2) — all Dehiwala listings (added 2026-11-13, owner request) | new |
| `/projects/houses-for-sale-in-mount-lavinia` | "houses for sale in mount lavinia" (1,300/mo, difficulty 3) — all Mount Lavinia listings (added 2026-11-13) | new |
| `/projects/houses-for-sale-in-kottawa` | "houses for sale in kottawa" (720/mo, difficulty 2) — all Kottawa listings (added 2026-11-13) | new |
| `/projects/apartments-for-sale-in-rajagiriya` | "apartments for sale in rajagiriya" (390/mo, difficulty 31) — Rajagiriya apartments; only 1 listing so far (added 2026-11-13) | new |
| `/projects/apartments-for-sale-in-dehiwala` | "apartments for sale in dehiwala" (590/mo, difficulty 10) — Dehiwala apartment/condominium listings only; houses page keeps all types (added 2026-11-16, owner request) | new |
| `/projects/apartments-for-sale-in-mount-lavinia` | "apartments for sale in mount lavinia" (210/mo, difficulty 10) — Mount Lavinia apartments only (added 2026-11-16, owner request) | new |
| `/projects/apartments-for-sale-in-wellawatte` | "apartment for sale in wellawatte" (480/mo Sri Lanka, difficulty 11; "apartment for sale wellawatte" 90) — apartments in Wellawatte and the rest of Colombo 06 (4 listings at build); the postcode page `/projects/colombo/colombo-6` keeps "colombo 6" (added 2026-11-24) | new |
| `/projects/low-price-houses-for-sale-in-sri-lanka` | "low price house for sale in sri lanka" (590/mo Sri Lanka, difficulty 17) — houses, villas and townhouses with a published starting price of Rs. 50M or less, not sold out or completed (6 listings at build) (added 2026-11-24) | new |
| `/projects/luxury-houses-for-sale-in-sri-lanka` | "luxury house for sale in sri lanka" (170/mo Sri Lanka, difficulty 16) — type Luxury Villas, or house types from Rs. 80M, not sold out (about 14 listings at build) (added 2026-11-24) | new |
| `/projects/houses-for-sale-in-thalawathugoda` | "houses for sale in thalawathugoda" (590/mo, difficulty 2) — all Thalawathugoda listings (added 2026-11-13, owner request) | new |
| `/projects/houses-for-sale-in-kadawatha` | "houses for sale in kadawatha" (1,900/mo, difficulty 4) — all Kadawatha listings (added 2026-11-13) | new |
| `/projects/houses-for-sale-in-piliyandala` | "houses for sale in piliyandala" (2,400/mo, difficulty 5) — all Piliyandala listings (added 2026-11-13) | new |
| `/projects/apartments-for-sale-in-athurugiriya` | "Apartments for sale in Athurugiriya" — apartment/condominium listings whose city or location is Athurugiriya; links to `/neighborhoods/athurugiriya` (added 2026-10-30, owner request) | new |
| `/projects/keells-homes-for-sale` | "Keells homes for sale" / "John Keells apartments" / "Keels" spelling variant (all John Keells Properties listings; added 2026-10-10, owner request) | new |
| `/guides` | Guides index (hub page, links the 3 guides below) | new |
| `/guides/foreigners-buying-property` | Foreign ownership guide | new |
| `/guides/investment-property` | Investment-focused guide | new |
| `/guides/golden-visa` | Golden visa / residency-by-investment guide | new |
| `/projects/flats-for-sale-in-colombo` | "flats for sale in colombo" (UK 260/mo) | new 2026-11-19 |
| `/guides/house-prices-in-sri-lanka` | house price page, live data via `PriceGuidePage` | new 2026-11-19 |
| `/guides/buy-land-in-sri-lanka` | "buy land in sri lanka" (UK 170/mo), overseas buyers | new 2026-11-19 |
| `/guides/apartment-prices-in-colombo` | "apartment prices in colombo" (170/mo); starting prices by area from live listings, Nov 2026 | new 2026-11-17 |
| `/land/land-for-sale-in-<town>` (8 towns) | Land by town: homagama, kadawatha, malabe, piliyandala, athurugiriya, horana, kaduwela, kahathuduwa; config `LAND_TOWNS` in `src/lib/land-seo-pages.tsx` | new 2026-11-16 |
| `/land/land-for-sale-in-<town>` (8 more towns) | panadura (590/mo), negombo (590), kottawa (480), wattala (480), boralesgamuwa (390), thalawathugoda (390), bandaragama (320), kiribathgoda (260); Ubersuggest Sri Lanka, difficulty 9-11; same `LAND_TOWNS` config, empty pages stay noindex | new 2026-11-24 |
| `/blog` | Blog index (list of posts) | rebuilt (was a "check back soon" stub) 2026-09-29, now indexed — real content exists |
| `/blog/{slug}` | Individual blog post | new 2026-09-29 — config in `src/lib/blog.ts`, same "add a record, add a route" pattern as `guides.ts`. First post: "7 Ways Sri Lankan Developers Can Make Their Project Websites Sell More Units" (targets developers researching web design, not buyer-side keywords) |
| `/blog/before-buying-land-in-sri-lanka` | "buying land in sri lanka", "how to buy land in sri lanka", "land buying guide sri lanka", "land perch acre sri lanka" — buyer-side guide; title tag "Buying Land in Sri Lanka: A Simple Guide" (+ site suffix), answer-first intro, 10 internal links out into /land pages and 1 in from every /land SEO page (CHECKS text), visible breadcrumb + BreadcrumbList and BlogPosting JSON-LD, descriptive image alt text, 7 illustrations on R2 `blog/before-buying-land-in-sri-lanka/`, listed in /llms.txt; NO FAQ block (owner removed FAQs 2026-10-16) (added 2026-10-23, owner request, trimmed 2026-10-24) | new |
| `/blog/questions-to-ask-before-buying-a-home-in-sri-lanka` | "questions to ask before buying an apartment sri lanka", "developer deed delay", "payment plan new home sri lanka" — built from what buyers ask on Reddit r/srilanka (deeds not given on time, build quality, show units, late handover). PUBLISHED 2026-11-02 (no FAQ block) (added 2026-11-02) | new |
| `/blog/land-apartment-or-house-in-sri-lanka` | "land vs apartment vs house sri lanka", "buy land or apartment sri lanka" — comparison from the same Reddit research (apartment vs land plus build vs existing house). PUBLISHED 2026-11-02 (added 2026-11-02) | new |
| `/blog/sri-lanka-dual-citizenship-new-rules-2026` | "sri lanka dual citizenship", "dual citizenship sri lanka fees", "how to apply for dual citizenship sri lanka", "dual citizenship sri lanka requirements" — published 2026-11-26 at the owner's request; covers the 2026 changes (online applications from 29 Oct, children before 21), fees, the seven categories and a home buyers section. Keyword volumes NOT checked in Ubersuggest yet. |
| `/blog/moving-back-to-sri-lanka-after-years-abroad` | "moving back to sri lanka" (20 a month globally; Google also suggests "how to move to sri lanka", "moving back to sri lanka reddit"), "return to sri lanka after years abroad", "buy property in sri lanka" (320). PUBLISHED 2026-12-02 at the owner's request ("push it"; article 8 of the owner's 10-article list for Sri Lankans abroad, see memory `blog-articles-abroad-buyers-list`); links to the live dual citizenship article instead of repeating it ("sri lanka dual citizenship" is 2,900 a month there). Facts: Land (Restrictions on Alienation) Act sections 2 and 3(1)(b), (d), (e) read in the consolidated text; Sri Lanka Customs allowance table; listing counts from the database on 2026-12-02. Cover is a listing photo, inline photos are free-licence Sri Lankan Pexels and Unsplash photos on R2; also covers tax residency, PFCA bank accounts, family visas, Bim Saviya title registration and Customs allowances. Listed in `/llms.txt`; linked in from the dual citizenship, land vs apartment vs house and before-buying-land posts (not yet from the foreigners guide). Still to do: request indexing in Search Console (owner), run `check_page_seo` after the deploy. |
| `/blog/retiring-in-sri-lanka-guide-for-sri-lankans-abroad` | "retire in sri lanka" / "retirement in sri lanka" (320 a month globally, peaks of 590 in Feb and Sep; Ubersuggest 2026-12-04). PUBLISHED 2026-12-04 (owner: "push it"; article 7 of the owner list for Sri Lankans abroad, owner: you choose from the list); pairs with the two Greendale retirement listings. Facts: UNFPA 2024 brief, Protection of the Rights of Elders Act s44, National Council for Elders report 2021, Immigration Department visa pages (My Dream Home and Resident Guest are extension-only), WHO and UK Home Office healthcare notes. Visa fees, pension remittance rules and deposit rates deliberately not stated. Linked from the moving back and dual citizenship posts; not yet from the foreigners guide. |
| `/blog/best-places-to-buy-a-holiday-home-in-sri-lanka` | "holiday home in sri lanka", "buy a holiday home in sri lanka", "second home sri lanka" — beach vs hill country vs hometown, renting it out, checks. PUBLISHED 2026-12-05 (owner: "Publish and push"; article 5 of the owner list for Sri Lankans abroad). 8 listing cards (ICON V Talpe, Crystal Sands, Oceanista, Vyan Villas Ella, Glenhaven, Scottish Island Digana, Yarl Royal Palace, Nallur Signature). Facts: ADB, Coast Conservation Act, nbri.gov.lk, SLTDA pages, Land Act. Rental yields, SLTDA fees and setback distances deliberately not stated. Listed in `/llms.txt`; linked from the dual citizenship, land vs apartment vs house and moving back posts. Still to do: request indexing (owner), `check_page_seo` after deploy. |
| `/blog/buying-land-in-sri-lanka-with-a-foreign-passport` | "can foreigners buy property in sri lanka" (~260 a month), "can foreigners buy land in sri lanka" (~70). PUBLISHED 2026-12-05 (owner: "Publish and push"; article 9 of the owner list). Four routes read from the Land (Restrictions on Alienation) Act No. 38 of 2014 (ss 2, 3(1)(b)(d)(e), 3(4), 4, 5, 5A, 18): dual citizenship, condominium unit paid from abroad, lease up to 99 years, gift or inheritance. 5 listing cards. Bank steps, stamp duty and who counts as a foreigner when a Sri Lankan took another passport deliberately not stated. Listed in `/llms.txt`; linked from the dual citizenship post and `/guides/foreigners-buying-property` (relatedPaths). The guide `/guides/foreigners-buying-property` was rewritten on 2026-12-06 (owner: "rewrite it please") to match the Act text: no 4th floor rule, no company or co-owner shortcut; the same claim was also removed from the investment, golden visa, land and house guides and the flats-for-sale intro. Still to do: request indexing (owner), `check_page_seo` after deploy. |
| `/blog/buy-property-in-sri-lanka-from-overseas` | "buy property in sri lanka" (320 a month globally), "buying property in sri lanka from abroad". PUBLISHED 2026-12-07 (owner: "Push it"; article 1 of the owner list for Sri Lankans abroad). Seven steps: status, what to buy, seeing it from abroad, own attorney, power of attorney, paying, the deed. Facts: Powers of Attorney Ordinance (consolidated 2024) ss 2, 3, 3A-3D, 4; Registrar General pages (power of attorney, Bim Saviya, online services); IRD capital gains tax page (10% to 2 Jun 2026, 15% from 3 Jun 2026; non-residents not stated); Land Act s 3(1)(b). Bank and exchange-control rules deliberately not stated (CBSL page blocked). 3 listing cards (Cinnamon Life, Canterbury Crest, Surya Vimana). Listed in `/llms.txt`; linked from the moving back, land vs apartment vs house and foreign passport posts and `/guides/foreigners-buying-property`. Still to do: request indexing (owner), `check_page_seo` after deploy. |
| `/blog/mistakes-sri-lankans-abroad-make-buying-property-in-sri-lanka` | "mistakes buying property in sri lanka" (no tool volume), buyers abroad. PUBLISHED 2026-12-11 (owner: "puhs it"; article 3 of the owner list for Sri Lankans abroad). Ten mistakes with a fix each: passport and land, status in writing, seller's lawyer, renders, power of attorney, power of attorney held by a seller's agent, payments, agreement and deed date, building approvals, costs and tax. Facts: Land (Restrictions on Alienation) Act ss 2, 3; Powers of Attorney Ordinance ss 2, 3, 3A-3D; RGD pages; IRD CGT page (10% to 2 Jun 2026, 15% from 3 Jun 2026; non-residents not stated). Stamp duty, bank and exchange rules deliberately not stated. 3 listing cards (The Palace Gampaha, Ocean Breeze Negombo Ph2 render, Velasis Homagama). Listed in `/llms.txt`; linked from article 1, the moving back, foreign passport and before-buying-land posts and `/guides/foreigners-buying-property`. Still to do: request indexing (owner), `check_page_seo` after deploy. |
| `/blog/what-to-look-for-in-a-retirement-home-in-sri-lanka` | "retirement home in sri lanka", "elders home sri lanka", buyers abroad and families of older parents. PUBLISHED 2026-12-15 (owner: "publish it"; article 10 of the owner list for Sri Lankans abroad). Kinds of retirement home, falls and access, how fast help can reach you, power and water cuts, monthly cost and resale, care-home registration, the paperwork, how to test a home, printable checklist. Facts: WHO falls fact sheet, Elders Act No. 9 of 2000 (lankalaw copy, ss 16-18, 44), Newswire 5 Jun 2026 (Minister's five-elder registration figure, attributed, not found in the 2000 Act text). Disability access rules, WHO housing chapter and fee figures deliberately not stated. 2 listing cards (Greendale Retirement Cottages, Greendale Retirement Apartments); own site photos only. Listed in `/llms.txt`; linked from the retiring, moving back and holiday-home posts and `/guides/foreigners-buying-property`. LinkedIn queue file `06-retirement-checklist.txt`. Link-preview cover: `blog/<slug>/preview.png` (black look, title on the image; see `previewImage` in `blog.ts`, script `scripts/_blog-previews.mts`). Still to do: request indexing (owner), `check_page_seo` after deploy. |
| `/blog/managing-your-sri-lanka-home-from-abroad` | "managing property in sri lanka from abroad", "caretaker sri lanka", "property management sri lanka" (no tool volume), owners abroad. PUBLISHED 2026-12-17 (owner: "push it now"; article 6 of the owner list for Sri Lankans abroad). Who looks after it, caretaker agreement and land safety, apartment Management Corporation, renting it out, bills and power of attorney, repairs, checks from abroad, 3 listing cards (Canterbury Golf Villas, Canterbury Lexus, Barrington Towers; renders), checklist. Facts: Prescription Ordinance ss 3-4; Apartment Ownership Law ss 20B, 20C, 20H, 20J; Powers of Attorney Ordinance ss 2, 3, 3C; Sri Lanka Tourism home stay page; LST Law Tracker (Rent (Repeal) Bill No. 6 of 2026 introduced 20 Jan 2026, enactment not confirmed). Withholding tax on rent, caretaker wage rules and management fees deliberately not stated. Listed in `/llms.txt`; linked from the moving back, holiday home, buy-from-overseas and mistakes posts and `/guides/investment-property` (relatedPaths). LinkedIn queue file `11-managing-from-abroad.txt`. Still to do: request indexing (owner), `check_page_seo` after deploy. |
| `/blog/buy-new-or-build-your-own-home-in-sri-lanka` | "build a house in sri lanka", "buy new house sri lanka", buyers abroad (no tool volume). PUBLISHED 2026-12-22 (owner: "post it everywhere and groups"; article 2 of the owner list for Sri Lankans abroad). Route picker, three routes compared, buying new, building your own (UDA Law s 8J(6) permit one year; UDA Planning and Development Regulations 28(1), 82(1), 84), land price per perch chart from our listings (6 districts, 22 Dec 2026), build cost estimator (reader's own builder quote; no official cost per sq ft stated), 4 cards (Prime Villas Dalugama, Elemint Suites Gampaha, Velasis Homagama, Lakefront Bolgoda). Listed in `/llms.txt`; linked from the buy-from-overseas and managing-from-abroad posts and `/guides/buy-land-in-sri-lanka` (relatedPaths). Social posting handed to the Social chat. Still to do: request indexing (owner), `check_page_seo` after deploy. |
| `/blog/how-to-avoid-land-fraud-in-sri-lanka` | "land fraud sri lanka", "buy land safely sri lanka" (owner keyword list). PUBLISHED 2026-12-28. Forged-deeds graphic (Registrar General 2019, 40-50%), warning sign checker, checks in order, deeds vs title (Registration of Documents Ord. ss 7 and 32; Registration of Title Act ss 37-39; Prevention of Frauds Ord. s 2). Listed in `/llms.txt`; linked from the buy-new-or-build and mistakes posts and `/guides/buy-land-in-sri-lanka`. Social posting by the Social chat. Still to do: request indexing (owner). |
| `/construction-companies` | Construction company directory | rebuilt (was a stub) |
| `/construction-companies/custom-home-construction` | "custom home construction" / home builders sri lanka — house-building companies (general and Colombo categories) (added 2026-11-05, owner request) | new |
| `/construction-companies/colombo` | Colombo-specific construction companies | new |
| `/construction-companies/swimming-pools` | Pool construction companies | new |
| `/construction-companies/consulting` | Construction consultants | new |
| `/land` | Land parcel listings (separate from projects) | new, no listings yet |
| `/land/{slug}` | Individual land listing detail page | new, no listings yet |
| `/neighborhoods/{slug}` | Neighborhood guide (highlights, nearby places, homes in that area). Title is `Houses & Land for Sale in {Name}: {n} New Homes` (real listing count; `Houses & Land for Sale in {Name}, {City}: Area Guide` when none), with a "Land for sale in {Name}" section of the plots whose city is the area (2026-11-02, was `Property for Sale in {Name}…` from 2026-11-01), description about 160 characters (2026-11-01, from Search Console: meegoda, kiriwaththuduwa, ganemulla, thalawathugoda, raddolugama were shown 600-1,000 times with ~0 clicks) | existing — no `/neighborhoods` index/hub page yet, only detail pages |
| `/neighborhoods` | Areas hub: every area page grouped by district with live counts of new homes and land plots, plus links to the district land pages (added 2026-11-02, from docs/seo-opportunities-2026-11-02.md) | new |
| `/land/district/{district}` | "Land for sale in {district} district": one page per district that has land (15 today; Colombo redirects to `/land/best-land-for-sale-in-colombo`); text from live data in `src/lib/land-seo-pages.tsx` (added 2026-11-02) | new |
| `/architects`, `/architects/{slug}` | Architect directory + profiles | existing |
| `/interior-designers`, `/interior-designers/{slug}` | Interior designer directory + profiles | existing |
| `/marketing-companies`, `/marketing-companies/{slug}` | Marketing company directory + profiles | existing |
| `/sales-companies`, `/sales-companies/{slug}` | Sales company directory + profiles | existing |

Config for all of these lives in code, not hardcoded per page:
- `/projects/*` — `src/lib/listing-categories.ts` (`projectCategories`)
- `/guides/*` — `src/lib/guides.ts` (`guides`)
- `/construction-companies/*` — `src/lib/construction-company-categories.ts` (`constructionCompanyPages`)

Each `page.tsx` is a thin wrapper: look up its config entry, fetch/filter data,
render the shared shell component. To add a new page in one of these three
families, add a config entry and a route file — do not duplicate the shell.

## Planned: city-first URL family (not built yet)

User flagged this as important for Google SEO — a **city-first** URL
pattern, distinct from the `/projects/{city}` pattern above:

```
/colombo/new-homes
/colombo/new-condos
/colombo/new-houses

/kandy/new-homes
/galle/new-homes
/negombo/new-homes
```

This needs a decision before building: does it replace `/projects/colombo`
style URLs, or coexist alongside them (risk of duplicate-content /
cannibalization between `/colombo/new-homes` and `/projects/colombo` if
both target the same query)? Likely resolution is a 301 from the old
pattern to the new one per city, or making `/projects/colombo` the canonical
and `/colombo/new-homes` a redirect — needs the user's call before
implementing. Tracked in `docs/roadmap.md` under "City-based SEO URL
structure".

## Lands for sale

A second inventory type alongside `Project` — raw land parcels, sold by
developers, construction companies, and independent builders. `/land`
(listing) and `/land/{slug}` (detail) exist (`src/app/land/`), backed by the
`lands` Supabase table (`src/lib/land-store.ts`) and an admin wizard
(`src/components/dashboard/land-wizard.tsx`, linked from every admin
sidebar). Content is currently empty — a real `/land` sitemap/keyword push
should wait until actual land listings are published (see `docs/roadmap.md`).

Land keyword research (deduped from a raw export — see "Excluded" below for
what was dropped and why):

| Target phrase | Approx. monthly volume |
|---|---|
| Land for sale in Sri Lanka (+ "land sale sri lanka", "lands for sale sri lanka", "buy land(s) in sri lanka", "land sales sri lanka", and other word-order variants of the same phrase) | ~110 |
| Land in Sri Lanka (shorter/generic form, no "for sale" or "buy") | ~50 |
| Land in Colombo / lands in Colombo | ~70 |
| Buying land in Sri Lanka (process-intent, not just "for sale") | ~70–110 |

**Excluded from the mapping above:**
- "Colombo's land crossword clue" / "Colombo's land crossword" — a crossword-puzzle
  answer search, not real-estate intent; a keyword tool false-positive on the
  "Colombo land" n-gram.
- "Housing in Iceland for sale" — unrelated market (literally Iceland), almost
  certainly keyword-tool noise from fuzzy-matching "land" substrings.
- "Sherry land Negombo" / "Emerald land" — read as specific property/project
  names in Negombo rather than generic search terms. Worth checking whether
  these are real competing land developments once the land feature is being
  scoped, but they don't map to a generic landing page the way the phrases
  above do.

## Keyword-to-page mapping

### /land
(2026-11-09, owner request to rank for "land for sale sri lanka": title now `Land for Sale in Sri Lanka: {n} Plots & Prices` from the live count, description and intro from live data, an about section with price-per-perch range, district list, buying checks and links to the cheap/Colombo/acre/rural pages.)
Land for sale in Sri Lanka, Land for sale Sri Lanka, Land sale Sri Lanka,
Lands for sale Sri Lanka, Buy land in Sri Lanka, Buy a land in Sri Lanka,
Land sales Sri Lanka, Land in Sri Lanka, Land in Colombo, Lands in Colombo,
Buying land in Sri Lanka

### /projects
New condominium projects sri lanka, New apartment projects sri lanka, New
development projects sri lanka, New Projects in Sri Lanka, New project in sri
lanka, Ongoing projects in sri lanka, New construction projects in sri lanka,
Housing projects in sri lanka

### /projects/pre-construction
Upcoming condo projects sri lanka, Pre construction condos sri lanka, Off plan
property sri lanka

### /projects/colombo
New apartment projects in colombo, Ongoing apartment projects in colombo,
Colombo new development real estate

### /projects/luxury
New luxury apartments sri lanka, New luxury condominiums sri lanka, New
luxury apartments for sale sri lanka, **Luxury apartments in Colombo Sri Lanka** (added 2026-10-15, owner request)

### /projects/branded-residences
Branded residences sri lanka

### /projects/villas
New villa developments sri lanka, New build homes sri lanka, **Luxury beach villa for sale in Sri Lanka** (added 2026-10-30, owner request; secondary: `/projects/beachfront`)

### /projects/brand-new-houses-for-sale
Brand new house for sale sri lanka, **House in Sri Lanka for sale** / house for sale in sri lanka (added 2026-10-15, owner request)

### /projects/apartments-for-sale-in-athurugiriya
Apartments for sale in Athurugiriya, Athurugiriya apartments, Athurugiriya condominium

### /projects/beachfront
Beachfront condo development sri lanka, New resort residences sri lanka

Also: **Beachfront Apartments Panadura Sri Lanka** (owner, 2026-10-12). Primary target page: `/projects/oceanista-panadura` (the only beachfront apartment listing in Panadura); supporting pages: `/neighborhoods/panadura` and `/projects/beachfront`. Tracked in the CMS SEO keywords list; the on-page work is a row in the CMS to-do list.

### /projects/serviced-apartments
New serviced apartments sri lanka

### /projects/port-city-colombo
Port city colombo apartments

### /guides/foreigners-buying-property
Condominium for sale sri lanka foreigners, Can foreigners buy condo in sri
lanka, Buy apartment in sri lanka as foreigner, Real estate investment sri
lanka for foreigners

### /guides/investment-property
Investment condo sri lanka, New construction sri lanka real estate

### /guides/golden-visa
Golden visa sri lanka property

### /construction-companies
Construction companies in sri lanka, Construction company sri lanka, Sri
lanka home construction company

### /construction-companies/colombo
Construction companies in colombo

### /construction-companies/swimming-pools
Swimming pool construction companies in sri lanka

### /construction-companies/consulting
Construction consultant companies in sri lanka

### /for-developers
List your project on lankanewhomes, developer registration sri lanka, list
new development sri lanka. B2B page — targets a developer/builder searching
for where to list, not a buyer. Pitches the platform (instant lead alerts,
Verified badge, analytics, free WhatsApp click-to-chat, brochure-import
onboarding) and funnels to `/developers/register`. Linked from the footer's
"List your project" CTA (both the brand-column button and the "For
developers" column) and from `/about`'s developer section — those used to
jump straight to the bare registration form.

### Homepage "Popular searches" links

`src/components/marketplace/home-client.tsx` (`SEO_LINK_GROUPS`) renders a
footer-style block of "{type} for sale in {place}" links at the end of the
homepage, categorized Land / Houses / Apartments & condominiums / New
developments — content pulled from `SEO_KEYWORDS.md`. Every link is a real
page: existing `/projects/*` category pages, or `/projects`/`/land` with
their `type`/`location`/`landUse` query filters (a `location` filter was
added to both pages for this — same pattern as the existing `type`/`landUse`
params). Some target cities (Kandy, Wattala) have no listings yet; those
links still land on a real filtered page with an honest empty state rather
than a fabricated result — same as how the homepage's "Explore by city"
tiles already treat those cities as real destinations.

**Adding new keywords:** map each new keyword to the closest existing page
above (add it to that page's H1/intro/meta in the relevant config file). Flag
a keyword for a new page only if none of the existing pages are a reasonable
semantic fit.

## Category filter logic (how each /projects/* page decides what to show)

Filters run against the live project store (`getAllProjects()`), same data as
every other page — no separate data source. Defined in
`src/lib/listing-categories.ts`:

- **pre-construction** — status is "Coming Soon" or "Launching Soon"
- **colombo** — district is Colombo, or city/location contains "Colombo"
- **luxury** — type is Condominium/Apartments OR starting price ≥ Rs. 40M,
  anywhere in Sri Lanka (was Colombo-only until 2026-09-18, broadened on the
  owner's request) — a heuristic since there's no explicit "luxury" field;
  adjust the threshold in code as real inventory comes in
- **branded-residences** — name/description/type contains "branded residence"
- **villas** — type is "Villas"
- **beachfront** — city/location matches a known beach town, or
  description/location contains "beach"/"resort"
- **serviced-apartments** — name/description contains "serviced apartment"
- **port-city-colombo** — location/city/name contains "port city"

These are heuristics over free-text fields where the data model has no
dedicated tag. As the project catalogue grows, consider adding explicit
fields (e.g. a `tags: string[]` on `Project`) instead of text matching.

## SEO tactics checklist

1. **Server-rendered content** — every listing card's text (name, price,
   developer, beds, location) is rendered from server-fetched props, not
   populated client-side. Verified: raw HTML response includes project name
   and developer text with JS disabled. The map is a separate, lazy-loaded
   visual layer (`src/components/marketplace/map-pane.tsx`) and is never the
   only source of a project's text content.
2. **Unique per-page metadata** — every page above has its own title,
   description, and canonical, generated from its config entry
   (`buildCategoryMetadata`, `buildGuideMetadata`,
   `buildConstructionCompanyMetadata`).
3. **Canonical tags** — every category/guide/company page canonicals to its
   own clean path. `/projects` canonicals to `/projects` regardless of the
   legacy `?type=` query param.
4. **Path-based URLs** — all keyword-targeted pages above are real routes,
   not query-string variants. `?type=` on `/projects` remains as a secondary,
   non-canonical filter for backward compatibility with existing links.
5. **Sitemap** — `src/app/sitemap.ts` includes only the canonical path URLs
   listed above (plus individual project/developer/land/neighborhood detail
   pages and every partner-directory profile page — architects, interior
   designers, marketing companies, sales companies, construction companies).
   No query-param or view-toggle URLs are included. **2026-09-06 fix**: the
   five partner-directory families (list pages + every profile page) and all
   `/neighborhoods/{slug}` pages were completely missing from the sitemap
   despite already having proper unique metadata/canonicals — Google could
   only discover them by crawling internal links, not via the sitemap. Watch
   for this same gap on any *new* entity type added later: a page having
   good on-page metadata doesn't mean it's actually in `sitemap.ts` — check
   both.
6. **Structured data** —
   - `ItemList` on every listing/directory page, from the currently rendered
     list (`buildItemListJsonLd` in `src/lib/seo.ts`).
   - `BreadcrumbList` on every listing/guide/company page
     (`buildBreadcrumbJsonLd`).
   - `FAQPage` on guide pages with FAQs (`buildFaqJsonLd`).
   - `Product`/`Offer` schema already existed on individual project detail
     pages (`src/app/projects/[slug]/page.tsx`) — left as-is.
7. **Internal linking** — every category/guide/company page renders a
   "related pages" block linking to semantically adjacent pages (e.g.
   `/projects/colombo` links to `/projects/luxury` and
   `/projects/pre-construction`). Edit `relatedPaths` in each config file to
   change these.
8. **Breadcrumbs** — every new page renders visible breadcrumbs
   (`Home > New Projects > Colombo`) matched 1:1 with the `BreadcrumbList`
   JSON-LD (same array drives both).
9. **Image alt text** — project thumbnails use `"{name} in {location}"` alt
   text across listing cards (home shelf, search results, category pages).
10. **Content depth** — every category page has a real intro paragraph using
    natural keyword variants; every guide has multiple body sections plus an
    FAQ block targeting long-tail questions.
11. **Mobile performance** — the map pane is lazy-loaded via
    `next/dynamic(..., { ssr: false })` so it never blocks the initial paint;
    the list (real content) is always in the initial server HTML.
12. **robots.txt** — `src/app/robots.ts` disallows `?view=map` variants and
    any URL with multiple stacked query params, while leaving single-param
    URLs crawlable (canonical tags keep them out of the index without
    blocking crawl entirely).

## Indexing-readiness pass (2026-09-17)

Audited the live site against standard technical-SEO requirements before the
user submits it to Google Search Console. Found and fixed:

1. **Sitemap was frozen at build time** — `sitemap.ts` had no `revalidate`
   export, so on a route with no dynamic API usage, Next.js generates it once
   at build and serves that same output until the next deploy. Confirmed live:
   production served only 5 of the 11 real `/neighborhoods/*` pages because
   none had been added since the last deploy. Fixed with
   `export const revalidate = 3600` — keeps it in sync with CMS changes
   between deploys without querying the DB on every crawl.
2. **Three real, indexable pages were missing from the sitemap** —
   `/for-developers`, `/pricing`, `/web-design` all have real content and
   proper metadata/canonicals already, but were never added to `sitemap.ts`'s
   `staticRoutes`. This is the same class of gap called out in the "Sitemap"
   tactic below (good on-page metadata ≠ actually in the sitemap) — now fixed,
   but re-check this any time a new static page is added.
3. **`/blog` is a placeholder** ("check back soon", no real posts) and had no
   `robots` directive, so it was indexable by default. Added
   `robots: { index: false, follow: true }` until real content exists —
   thin/placeholder pages shouldn't compete for crawl budget or dilute
   perceived site quality. Remove once real posts are published.
4. **No sitewide Organization/WebSite structured data** — added
   `buildOrganizationJsonLd()`/`buildWebsiteJsonLd()` (`src/lib/seo.ts`),
   rendered once in the root layout (`src/app/(frontend)/layout.tsx`).
   Organization's `sameAs` links to the two real, live social accounts
   (Facebook, Instagram — matches the footer, no LinkedIn/Twitter since those
   don't exist). WebSite includes a `SearchAction` targeting `/search?q=`,
   Google's sitelinks-search-box requirement.
5. **No default share-preview image** — project/developer/profile pages
   already set their own `openGraph.images` from real photos, but the
   homepage and every static page (`/about`, `/pricing`, etc.) had none, so
   sharing those links showed no preview image anywhere. Added
   `src/app/(frontend)/opengraph-image.tsx` (Next's `next/og` convention file)
   rendering a branded 1200×630 card at request time — applies automatically
   to any page that doesn't set its own.
6. **No Google Search Console verification wired up** — root layout now reads
   `metadata.verification.google` from `process.env.GOOGLE_SITE_VERIFICATION`
   when present (renders nothing if unset — no fabricated placeholder). The
   user needs to add that env var with the real code from Search Console
   before the verification meta tag will appear; this only wires up the
   mechanism.

Not fixed here — flagged only: the site's language switcher (English/Sinhala/
Tamil, `src/components/layout/language-provider.tsx`) is client-side only, no
locale-specific URLs, so there's no hreflang requirement today. If it ever
gets real per-locale routes, hreflang tags become necessary at that point.

## Known limitations / follow-ups

- **Map is a visual placeholder**, not a real map SDK (no Mapbox/Google Maps
  key configured). Pin positions are derived from project coordinates but
  aren't plotted on real geography. Swap in a real map provider inside
  `src/components/marketplace/map-pane.tsx` when ready — the surrounding
  page structure won't need to change.
- **Construction company data is placeholder seed data**
  (`src/data/construction-companies.ts`), same pattern as
  `src/data/projects.ts`. No admin CRUD UI exists for it yet (unlike
  developers/projects/neighborhoods) — add one following
  `src/lib/developer-store.ts` as a template if this becomes a real directory
  product.
- **Category filters are heuristic** (see above) because the current
  `Project` type has no explicit tags for "luxury," "branded residence," etc.
  Revisit once there's enough real inventory to validate the heuristics.
- Filter bar dropdowns (sale type/home type/price/beds/construction
  status) on `/projects/*` pages are currently cosmetic + client-side sort
  only, per the "don't touch underlying data fetching" constraint. Wiring
  them to actually filter the list is a follow-up, not done here.

## Open Graph / Twitter metadata
All share-preview tags are built in one place, `socialMetadata` / `withSocial` in `src/lib/seo.ts`. Every page wraps its metadata with `withSocial(...)` (static pages) or returns it from `generateMetadata`. A page's own `openGraph` replaces the root one entirely in Next, so never hand-write a partial `openGraph`. Default image: `public/og-default-2.jpg` (1200x630); SVG logos fall back to it because share crawlers can't render SVG.

## AI Overviews / AI answers (2026-10-16)

- A data-built FAQ section + FAQPage JSON-LD was added to project and land pages, then REMOVED the same day (owner: "i dont need faq sections"). Do not re-add it unless asked. FAQ markup must match visible text, so it cannot be kept hidden.
- Still in place: `/llms.txt`, AI-crawler allow rules in `robots.ts`, `Product`/`RealEstateListing` JSON-LD, hourly-refreshed sitemap. Neighbourhood pages and guides keep their own FAQs.

## AI assistants (ChatGPT, Perplexity, Claude, Gemini) — added 2026-10-22

Owner: the site now gets real traffic from AI assistants. What is in place:
- **Crawler access** (`src/app/robots.ts`): the retrieval bots (OAI-SearchBot, ChatGPT-User, Claude-SearchBot, Claude-User, PerplexityBot, Perplexity-User) and the training bots are all allowed; private areas stay disallowed in every group. If a Cloudflare WAF / Bot Fight rule is blocking these bots, robots.txt alone does not help — check Cloudflare > Security > Bots.
- **`/llms.txt`**: live-data map of the site; each project/land line now carries price, units/plots and a link to its markdown version.
- **Markdown per listing**: `/llms/projects/<slug>.md` and `/llms/land/<slug>.md` (`src/lib/listing-markdown.ts`): same facts as the page, no menus or scripts. Advertised from each listing page with `<link rel="alternate" type="text/markdown">`.
- **Structured data** (`src/lib/listing-jsonld.ts`): every project/land page's JSON-LD now has PostalAddress, GeoCoordinates, datePosted and the seller organisation; land without a whole-parcel price exposes price per perch, plot size and plot count as properties.
- **Server-rendered HTML**: listing facts are in the first HTML response (AI crawlers do not run JavaScript reliably).
- **AI traffic channel**: visitors referred by chatgpt.com, perplexity.ai, claude.ai, gemini.google.com, copilot.microsoft.com etc. (or `utm_source=chatgpt.com`) are stored as `traffic_source = ai_assistant` (`src/lib/ai-traffic.ts`) and labelled "AI assistants" in the analytics summary. GA4 itself still lists them as referral — create a custom channel group in GA4 Admin to split them there.
- Not done on purpose: no FAQ blocks (owner removed them 2026-10-16); llms.txt is optional for the big assistants (no evidence they rely on it), kept because it is cheap.


## 2026-11-02 additions (from docs/seo-opportunities-2026-11-02.md)

- New area pages (written from Wikipedia facts, one Commons photo each, credited): maharagama, wellawatte, matale, bandarawela, peradeniya, borella, avissawella, padukka, vavuniya, colombo-01 (Fort), colombo-10 (Maradana), colombo-11 (Pettah), colombo-12 (Hulftsdorp), colombo-13 (Kotahena). Colombo 03, 04 and 09 are covered by the Kollupitiya, Bambalapitiya and Dematagoda pages; Colombo 15 (Mutwal/Modara) is not added yet (no usable photo, very little published text). Texts are short (80 to 165 words): add landmarks, photos and sources over time.
- Developer profile default title: `{Name}: Projects, Prices & Contact`; description starts with the live project and land counts. A title or description set in the CMS SEO tab still wins.

## Site name and one address (2026-11-05)

Google showed `lankanewhomes.com` above the result instead of "LankaNewHomes". The WebSite markup (name LankaNewHomes, alternate "Lanka New Homes",
url www) was already on the homepage, but the bare domain served the same site with no redirect and the homepage had no canonical, so Google
indexed the bare domain. Fix: `lankanewhomes.com/*` now 301-redirects to `www.lankanewhomes.com/*` (next.config.ts) and the homepage has
`rel=canonical` to www. Google refreshes the site name on its own schedule (days to weeks); request indexing of the homepage in Search Console
to speed it up.

## 2026-11-09 keyword round (owner request)

`/projects/colombo` retitled "Apartments for Sale in Colombo: New Projects & Prices" with an about section linking the postcode and modifier pages; `/projects/brand-new-houses-for-sale` retitled "New Houses for Sale in Sri Lanka" (targets "houses for sale sri lanka" 5,400 and "new houses for sale sri lanka" 50). Fixed: every `/projects/*` category page now renders its `about` text (the wrappers were not passing it, so it never showed). Ignored on purpose: "ikman lk" variants (people looking for a competitor).

Area keywords checked 2026-11-09 (maharagama 1,300, wellawatte 390, matale 320, bandarawela 210, peradeniya 170, borella 140, avissawella land 140): all seven already have published `/neighborhoods/{slug}` pages titled "Houses & Land for Sale in {Name}..."; we have no project or land listings in those areas, so no new pages were made. What would lift them is listings there.

## 2026-11-11 keyword round (owner request)

Ubersuggest volumes: land for sale in kandy 1,900; galle 880; negombo 880; gampaha 720; villas for sale sri lanka 590; property for sale sri lanka 1,900; apartments for sale sri lanka 1,300 (the last two not yet worked on: they would go on `/projects` or the homepage). `/land/district/{district}` titles now read `Land for Sale in {District}: {n} Plots` (was `... {District} District`) to match the search, with the top three areas in the description. `/projects/villas` retitled "Villas for Sale in Sri Lanka: New Villa Developments" with an about section. No page for "tea land for sale in galle" (260/mo): no tea-land listings.

`/projects` (2026-11-11): title `Property & Apartments for Sale in Sri Lanka: {n} New Projects` from the live count, plus an about section linking the town, type and land pages (targets "property for sale sri lanka" 1,900 and "apartments for sale sri lanka" 1,300).

2026-11-13 round: also found land for sale in kurunegala 1,000 (page exists), panadura 590 and kalutara 260 (both under `/land/district/kalutara`, whose description lists Horana, Aluthgama, Bandaragama, so "Panadura" is not named), apartments for sale in kandy 260, malabe 110, battaramulla 70 (no pages: 0-1 listings), sri lanka property investment 140 (`/guides/investment-property`).

2026-11-13 later round: houses for sale in homagama 1,600, gampaha 1,300, moratuwa 1,000, panadura 880, ja ela 590, battaramulla 260 and beachfront land for sale sri lanka 140 have no pages because we hold 0 to 2 listings in each; add listings there first. Thalawathugoda, Kadawatha and Piliyandala pages built (9, 4 and 3 listings).

## 2026-11-24 keyword round (Ubersuggest, Sri Lanka, seeds "house for sale", "land for sale", "apartment for sale")

Built: the 3 project pages and 8 land town pages marked 2026-11-24 above. Checked and NOT built:

| Keyword | Volume | Why not |
|---|---|---|
| apartment for sale in kandy / nugegoda / negombo | 210 / 210 / 70 | The "Houses & Apartments for Sale in {town}" pages already target them; only 2 to 4 apartments each |
| coconut land / tea land for sale in sri lanka | 480 / 320 | No such plots listed |
| small house for sale in colombo | 260 | No house-size data to filter on |
| land for sale kandy / galle / gampaha / kurunegala / nuwara eliya | 1,600 / 720 / 590 / 880 / 590 | Covered by the district land pages |
| house for sale in gampaha, piliyandala etc. | 1,300+ | Built already or no listings (see seo-todo) |
| trizen / havelock city / cinnamon life apartment for sale | 390 / 260 / 170 | Project pages exist for TRI-ZEN and Cinnamon Life; Havelock City is not listed |

## Postal code pages (2026-11-24)

| URL | Target | Detail |
|---|---|---|
| `/postal-codes` | "postal code for sri lanka" (6,600/mo), "postal code" (4,400) | Hub: 25 districts, most searched towns, Colombo 1 to 15 |
| `/postal-codes/{district}` | "{district} postal codes" | Every town and code in the district, A to Z (25 pages) |
| `/postal-codes/{district}/{town}` | "{town} postal code": Colombo 8,100, Kandy 5,400, Dehiwala / Gampaha / Wattala 4,400, Kurunegala / Piliyandala / Nugegoda / Galle / Pannipitiya 3,600, and 1,300 to 2,900 for about 30 more towns; difficulty 9 to 14 | 2,062 towns. Code, district, province, Sinhala and Tamil name, the 12 nearest towns, live count of homes and land with a link to the area guide. `Place` + `PostalAddress` JSON-LD |

Why: with domain authority 1 the "for sale" keywords are slow to win, but these are very low difficulty and the site already showed for
"nawala zip code" and "bokundara postal code" with no code on the page. Data: `src/data/cities.json` (Sri Lanka Post town list, the same
one the listing forms use), read through `src/lib/postal-codes.ts`; nothing is typed by hand. Area guides now show a "Postal code" chip.
Town pages are built on first visit and cached for an hour. All are in the sitemap.
2026-12-13 (owner: "add listings to postal that match to it"): town pages now show up to 6 new homes and 6 land listings that match the town (city, or one whole comma part of the location; "Colombo 05" = "Colombo 5"), with a "See all N" link; towns with none keep the plain text. District pages show up to 6 of each in the district and an "N listings" note on each town card. Code: `src/lib/postal-listings.ts` reads only a small shared index (slug, city, district, location; cached 5 min) and then just the few matching listings, so the ~2,000 pages do not load every listing. Linked from the footer and the menu.

Also 2026-11-24: `/construction-companies` title is now "Construction Companies & Building Contractors in Sri Lanka" ("building contractors
sri lanka" 1,900/mo, page was at position 10; "construction company sri lanka" 2,400).

Biggest gap still open (needs listings, not code): project-name searches at difficulty 6 to 20 for projects we do not list: Oval View
Residencies 9,900, Trillium Residencies 4,400, Metro Homes Residencies 3,600, OnThree20 3,600, Lake Crest 2,900, Green Valley Residencies
2,900, Mount Clifford Homagama 2,400, Iceland / Vishnu / Emperor / Clearpoint / Empire / Cinnamon Garden / Fairway / Crescat / Hedges Court
Residencies 1,600 each, Capitol Residencies 880, Odiliya Residencies 880. Builders not listed: Vajira House Builders 880, ICC 880, RR
Construction 210.

## 2026-11-24 second round (after `scripts/seo-page-gaps.mjs`: 38 towns with 2+ open listings and no town page)

| Built | Volume (Ubersuggest, Sri Lanka) | Open listings at build |
|---|---|---|
| `/projects/houses-for-sale-in-nuwara-eliya` | house for sale in nuwara eliya 590 (+590 "town") | 3 |
| `/projects/houses-for-sale-in-ja-ela` | house for sale in ja ela 480 / 390 | 2 |
| `/projects/houses-for-sale-in-jaffna` | house for sale in jaffna 210 (+210 "town") | 2 |
| `/projects/houses-for-sale-in-wadduwa` | house for sale in wadduwa 110 | 2 |
| `/land/land-for-sale-in-pannipitiya` | 260 / 210 | 2 |
| `/land/land-for-sale-in-dambulla` | 140 / 140 / 110 | 4 |
| `/land/land-for-sale-in-kuliyapitiya` | 140 / 140 | 4 |
| `/land/land-for-sale-in-minuwangoda` | 110 | 3 |
| `/land/land-for-sale-in-hikkaduwa` | 110 | 2 |
| `/land/land-for-sale-in-katunayake` | 90 / 50 | 2 |
| `/land/land-for-sale-in-meegoda` | 70 / 50 (Search Console: "meegoda" shown 983 times) | 4 |
| `/land/land-for-sale-in-ahangama` | 70 / 40 / 40 | 2 |

| Not built | Why |
|---|---|
| Land: Gampaha, Kalutara, Galle, Kurunegala, Kandy, Anuradhapura, Nuwara Eliya, Matara | The district land pages already target "land for sale in {name}" |
| Land: Kiriwattuduwa, Narammala, Panagoda, Udugampola, Divulapitiya, Veyangoda, Ambalangoda | No volume or 40 a month or less |
| Land: Yakkala (140) | No area guide for Yakkala yet, and the town page links to one; add the guide first |
| Land: Wadduwa (70), Nagoda, Malwana, Habaraduwa, Dodangoda, Uhumiya, Dankotuwa | Low or unchecked volume, 2 plots each |
| Homes: Hikkaduwa (50), Kalkudah | Low volume |
| Homes: Dematagoda (210) | Same two listings as `/projects/colombo/colombo-9` |

## Search Console round 2026-12-15

- `/projects/viman-ja-ela-apartments` (743 impressions, position 9, 1.2% CTR): SEO title "VIMAN Ja-Ela Apartments: Rs. 33M, Brochure & Plans" and a 151-character description set in the project's SEO group (script `scripts/set-viman-seo-2026-12-15.ts`). The generated description for projects without one is still long (summary + price sentence), so Google cuts it; the title carries the price, so update both if the starting price changes.
- `/projects/brand-new-houses-for-sale` and `/projects/pre-construction` (position 17): every project page now ends with "More like {name}" link buttons to the category pages the project belongs to (`relatedCategoryLinks` in `listing-categories.ts`; brand new houses and pre-construction first; pre-construction for Coming Soon, Launching Soon and Under Construction). Homepage Popular searches (Houses) now links brand new houses. Pre-construction title is "Pre-Construction & Off-Plan Homes in Sri Lanka". Ubersuggest Sri Lanka volumes are small: "brand new houses for sale" 90/mo, "new houses for sale in sri lanka" 30, "pre construction" 10. No FAQ added (owner removed FAQs 2026-10-16).
- Architect pages: visible "About" block built only from the projects linked to the architect, developer links, related listings, BreadcrumbList, better title and a description for architects that had none.

## Site audit round 2026-12-15 (owner request)

- Profile pages (developers, construction companies, architects): shared title/description/sections/JSON-LD in `src/lib/profile-seo.ts`; 5 copied descriptions rewritten (originals in `scripts/backups/profile-descriptions-before-2026-12-15.json`).
- `/projects/pre-construction`: title "Pre-Construction & Off-Plan Projects in Sri Lanka", live-count description, 600-word guide + FAQ + FAQPage JSON-LD (`pre-construction-guide.tsx`). Linked from the homepage Popular searches, /projects and the "More like" links on every pre-launch or under-construction project page.
- Neighborhood pages: title `Houses & Land for Sale in {Area} ({n})`, H1 with district, BreadcrumbList, visible link to the postal code page; the postal town page links back to the area guide (`src/lib/postal-neighborhoods.ts`).
- `/construction-companies`: ItemList + BreadcrumbList, buying guide, by-service/by-area links, FAQ + FAQPage.
- Homepage: description with live counts; alt text on the featured developer logos.
