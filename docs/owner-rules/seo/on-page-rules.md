# On-page rules

| Element | Rule |
|---|---|
| Title | Keyword first, about 60-70 characters max, live count where it helps (e.g. `Property & Apartments for Sale in Sri Lanka: {n} New Projects`); developer and construction company profiles `{Name} – Projects, Reviews & Contact` (shorter tiers, trimmed "(Pvt) Ltd", built in `src/lib/profile-seo.ts`; architects `{Name} Architect – Projects & Contact`); neighbourhood `Houses & Land for Sale in {Name} ({n})`, with the district in the H1 `Houses & Land for Sale in {Name}, {District}` (since 2026-12-15; `src/lib/area-meta.ts`) |
| Meta description | About 160 characters, starts with live counts, includes the keyword and a reason to click; a title/description set in the CMS SEO tab wins |
| H1 | One per page, matches the target keyword, plain sans heading, no eyebrow label above it |
| About text | Every category page renders an `about` text with natural keyword variants and links to related pages (the wrapper must pass it; it once did not) |
| Canonical | Every page canonicals to its own clean path; homepage canonicals to `www`; `/projects` ignores legacy `?type=` |
| Internal links | `relatedPaths` in each config; listing pages link to category pages and neighbourhoods; every new page is linked from somewhere crawlable |
| Breadcrumbs | Visible breadcrumbs and `BreadcrumbList` JSON-LD from the same array |
| Images | Alt text `"{name} in {location}"` on listing cards; descriptive alt on blog images |
| Text volume | Directory and hub pages need real text (about 300+ words), not just lists |
| Server rendering | Listing text must be in the first HTML response (no client-only text) |
| FAQs | Not on project, land or blog pages (owner removed them); neighbourhood pages and guides keep theirs. Since 2026-12-15 (owner request) also on the developer, construction company and architect profiles, the /construction-companies hub and /projects/pre-construction, with FAQPage JSON-LD. `/projects/brand-new-houses-for-sale` still has none |
| Profile pages | Developer, construction company and architect profiles share `buildProfileSeo` (`src/lib/profile-seo.ts`) and `ProfileSeoSections`: H2s About, Projects by, Services, Location & contact, FAQs, Similar; LocalBusiness / GeneralContractor / ProfessionalService + BreadcrumbList + FAQPage JSON-LD. Text comes only from stored facts; descriptions copied from a company site are rewritten in third person |
| Numbers | Only published figures; never invent a market price (e.g. 1-acre land page uses published per-perch prices only) |
| Share tags | Use `withSocial` / `socialMetadata` in `src/lib/seo.ts`; never hand-write a partial `openGraph`; default image `public/og-default-2.jpg` (1200x630) |
| Brand name | Site name is "LankaNewHomes" (alternate "Lanka New Homes"); one address, `www` |

**Homepage hero (owner, 2026-12-15):** the H1 is "Discover new homes and land for sale across Sri Lanka, all in one place." (was "New homes for sale across Sri Lanka"); the line under it is a different sentence ("Browse apartments, houses, villas and land from Sri Lankan developers, with prices, floor plans and brochures in one place."). The `<title>` ("LankaNewHomes | New Homes in Sri Lanka") and the live-count meta description in `app/(frontend)/page.tsx` are unchanged, so the exact phrase "new homes for sale" is no longer in the H1; it stays in the page text and the Popular searches links. Watch the homepage position for "new homes sri lanka" in Search Console after this.
