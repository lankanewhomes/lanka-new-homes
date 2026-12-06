# GA4 analytics

## What's wired up

- **Base tracking**: `@next/third-parties`'s `<GoogleAnalytics>` in
  `src/app/(frontend)/layout.tsx`, gated on `NEXT_PUBLIC_GA_MEASUREMENT_ID` —
  loads on every public page, no-ops entirely if that env var is unset.
- **`view_listing` event** — fires once per project detail page load
  (`src/components/marketplace/view-tracker.tsx`, alongside the existing
  internal view-count tracker), with `listing_id` (the project's slug) and
  `listing_name` as custom event params.
- **`generate_lead` event** — fires on successful inquiry-form submission
  (`RequestInfoDialog` in `src/components/marketplace/components.tsx`), with
  `listing_id`, `listing_name`, `traffic_source` (a simplified channel guess
  computed client-side — see `src/lib/ga4.ts`), and `utm_campaign` if the
  visitor's session landed with one.
- **UTM capture** (`src/components/analytics/utm-capture.tsx`, mounted in the
  root layout) — persists first-touch `utm_source`/`utm_medium`/`utm_campaign`
  to `sessionStorage` on landing, so `generate_lead` can still report them
  even after client-side navigation away from the original URL. GA4's own
  session attribution (organic/paid/referral/direct channel grouping) reads
  UTM params from the URL directly and doesn't need this — this is only for
  our own custom event params.
- **Payload analytics endpoint**:
  `GET /payload-api/listing-analytics/:listingId` (`listingId` is the
  Payload Projects document id) — `src/collections/endpoints/analytics.ts`.
  Named `listing-analytics`, not `analytics`, because a Payload collection
  already owns the `/payload-api/analytics/*` routes
  (`src/collections/Analytics.ts`). Computes:
  - Views, avg. time on page, pages/session, top city, traffic-source
    breakdown — all from the **GA4 Data API** (`src/lib/ga4-data-client.ts`,
    `src/lib/analytics-report.ts`).
  - Inquiry count and lead-status breakdown — from **Payload's own `leads`
    collection** directly, not GA4. `generate_lead` can undercount (ad
    blockers, consent declines) so it's only used for traffic-source
    attribution, never as the inquiry total.
  - Platform-wide averages (views/listing, inquiries/listing, inquiry rate)
    and two derived insights (top traffic source, best day of week for
    inquiries).
  - Accepts `startDate`/`endDate`/`bucket` (`week`|`month`) query params for
    the trend time series.
  - Access: admin sees any listing; a `developer`-role Payload user only
    sees listings their own linked developer company owns (`ownDeveloperAccess`
    pattern, same as everywhere else in `src/collections/access.ts`).
- **Admin panel component**: `src/components/payload/ListingAnalyticsPanel.tsx`
  — a new **Analytics** tab on every Project's edit view in `/cms`
  (stat cards, insight callouts, traffic-source table, lead-status chips, a
  recharts trend line). Renders fine with zero GA4 setup — views/traffic
  just show 0 until GA4 is configured; inquiries/lead status are live from
  day one since they don't depend on GA4 at all.
- **Lead status** — `src/collections/Leads.ts` gained a `status` field
  (`new`/`contacted`/`toured`/`sold`). A developer can change their own
  projects' lead status directly in `/cms` (every other field on a
  lead stays admin-only — see the field-level `access.update` on each).
- **Live inquiry form → Payload bridge** — `src/app/(frontend)/api/leads/route.ts`
  (the actual public inquiry form's submit endpoint) now also mirrors each
  new lead into Payload's `leads` collection, best-effort, so builders
  actually see real inquiries in `/cms` and the analytics panel's
  inquiry counts reflect real submissions. Previously Payload's `leads`
  collection only held the one-time historical migration snapshot from
  `scripts/migrate-to-payload.ts` — new leads never reached it. The mirror
  sets `context.skipSupabaseSync` so the collection's own
  `afterChange` sync hook doesn't also insert a duplicate row into
  Supabase's `leads` table (the route already writes there directly).
- **Weekly digest email** — `src/lib/analytics-digest.ts` +
  `src/app/(frontend)/api/cron/analytics-digest/route.ts`, triggered by
  Vercel Cron (`vercel.json`, Mondays 08:00 UTC). Not built on Payload's own
  Jobs Queue — that needs a persistent process polling it, which doesn't fit
  a Vercel serverless deployment. The route does the whole run in one
  invocation instead, protected by a `CRON_SECRET` bearer token that Vercel
  attaches automatically once that env var is set on the project.

## Required setup (none of this works until you do it)

### 1. GA4 property + measurement ID

Create (or reuse) a GA4 property for lankanewhomes.com in
[Google Analytics](https://analytics.google.com), then Admin → Data Streams
→ your web stream → copy the **Measurement ID** (`G-XXXXXXXXXX`) into
`NEXT_PUBLIC_GA_MEASUREMENT_ID`.

### 2. Register the `listing_id` custom dimension

GA4 only lets the Data API query a custom event parameter (`listing_id`,
sent by `view_listing`/`generate_lead` above) if it's registered as a
**custom dimension** first:

Admin → Custom definitions → Custom dimensions → Create custom dimension:
- Dimension name: `Listing ID` (any label)
- Scope: **Event**
- Event parameter: `listing_id`

Without this step, every report the Payload endpoint runs will silently
return zero rows for views/traffic/trend — inquiries and lead status will
still work fine since those don't touch GA4 at all.

### 2b. Key events and the `developer_slug` dimension (2026-10-30)

Every listing event now carries `developer_slug` (view_listing, click_whatsapp,
call_click, click_email, download_brochure, generate_lead; `click_phone_profile`
on developer profiles). The phone event is named `call_click` (was
`click_phone`). In GA4:

- Admin → Custom definitions → create an **Event**-scoped custom dimension for
  `developer_slug` (same steps as `listing_id`).
- Admin → Events → mark as **key events**: `click_whatsapp`, `call_click`,
  `download_brochure`, `generate_lead` (the enquiry/brochure form submit).
  An event only appears in that list after GA has received it once.

### 2c. Interest events added 2026-10-30

| Event | Fired when | Parameters |
|---|---|---|
| `save_listing` / `unsave_listing` | Save tapped (also when not signed in yet) | `listing_id`, `logged_in` |
| `follow_developer` / `unfollow_developer` | Get updates tapped | `developer_slug`, `logged_in` |
| `compare_add` / `compare_remove` | Compare toggled on a card | `listing_id`, `listing_type` |
| `view_floor_plan` | A floor plan page is opened | `listing_id`, `floor_plan_id`, `floor_plan_name`, `developer_slug` |
| `search` | Home search submitted, or listing search typed (after a 1.5 s pause) | `search_term`, `search_location` |
| `filter_listings` | A filter is changed | `filter_group`, `filter_value` |
| `form_field_focus` | A field of the Contact Us / Brochure / inquiry form is tapped (once per field per opening) | `field_name` (name, phone, email, message), `form_type`, `listing_id`, `listing_name`, `developer_slug` |
| `view_blog_post` | A blog article page is opened (2026-11-06; also saved in the backend analytics list as `blog_view`) | `blog_slug`, `blog_title`, `traffic_source` |
| `view_map` | Map view opened on a listing page | `page_path` |
| `map_pin_click` | A pin is tapped on the map | `listing_id`, `developer_slug` |
| `click_social` | A developer's social link is tapped on a listing | `platform`, `listing_id`, `developer_slug` |

`generate_lead` also carries `landing_page` (first page of the session) and `form_type` (brochure / inquiry / request_info).
Land listings reuse the project components, so their contact events are covered by the same code.
Register the parameters you want to report on as event-scoped custom dimensions (Admin → Custom definitions).

### 3. Service account for the GA4 Data API

The Payload endpoint reads GA4 server-side via a service account (never a
user login):

1. Google Cloud Console → create/select a project → enable the **Google
   Analytics Data API**.
2. IAM & Admin → Service Accounts → create one → create a JSON key for it.
3. In GA4: Admin → Property Access Management → add the service account's
   email as a **Viewer**.
4. Set env vars from the JSON key:
   - `GA4_PROPERTY_ID` — the numeric property id (Admin → Property Details),
     with or without the `properties/` prefix — both work.
   - `GA4_SERVICE_ACCOUNT_EMAIL` — the key's `client_email`.
   - `GA4_SERVICE_ACCOUNT_PRIVATE_KEY` — the key's `private_key`. `.env`
     files can't hold real newlines, so paste it with literal `\n` sequences
     (the JSON key file already has these) — the code un-escapes them.

### 4. Vercel

Add all of the above, plus `CRON_SECRET` (already generated into
`.env.local` — reuse that same value, don't regenerate it, or the two won't
match), to the Vercel project's Environment Variables. Vercel Cron reads
`CRON_SECRET` itself and signs its own requests to
`/api/cron/analytics-digest` with it automatically — nothing else to wire up
once the env var is set there.

### 5. SMTP

The weekly digest email reuses Payload's existing `nodemailerAdapter`
(`SMTP_HOST`/`SMTP_PORT`/`SMTP_USER`/`SMTP_PASS`/`EMAIL_FROM` in
`.env.local`) — same credentials gap as the magic-link email feature. Until
those are filled in, digest sends fail individually (logged, not thrown) and
the cron run still completes normally.

## Design decisions worth knowing

- **`listing_id` = the project's `slug`**, everywhere — not Payload's
  internal numeric id. The public frontend only knows the slug (it reads
  Supabase, not Payload, for project data); the admin endpoint resolves the
  Payload id it's given back to that same slug before querying GA4, so both
  sides agree on one correlation key without the frontend needing to know
  anything Payload-specific.
- **Inquiry counts come from Payload's `leads` collection, not GA4's
  `generate_lead` event.** GA4 client-side events can undercount (ad
  blockers, consent declines, JS errors); Payload's collection is a direct
  server-side record of every real submission. GA4 is used only for
  traffic-source *attribution* of those visits, which Payload has no way to
  know.

## Dashboard clock and crawler filtering (2026-10-31)

- **One clock: Sri Lanka time** (`src/lib/analytics-time.ts`, `Asia/Colombo`, +05:30, no daylight saving). The dashboard Overview,
  Analytics page, Today panel and the `/analytics-summary` endpoint all cut days at Sri Lanka midnight, the same day GA4 uses.
  `startDate`/`endDate` sent to `/analytics-summary` are Sri Lanka days. The `/cms` analytics screen still sends UTC dates.
- **Every page view is listed with its time** in the Today panel ("Page views today, one by one").
- **Data-centre crawlers are not counted** (`src/lib/datacenter-traffic.ts`): Facebook/Instagram link previews load pages from
  Prineville and Luleå, Google from Council Bluffs and Boardman. New events from those towns are saved with `is_bot`, and the
  summary and Today panel drop them from past events too. Own visits are still excluded only by the `lnh_internal` cookie or login.
- The dashboard counts listing page views from our own server, GA4 counts every page from the browser, so the numbers differ
  (repeats within 30 minutes, ad blockers, other pages). Compare the dashboard's "Page views" with GA4's `view_listing`.

## Analytics pages in the dashboard (2026-10-31)

The dashboard's Analytics group (`src/app/(dashboard)/dashboard/(app)/analytics/*`, sidebar built in `_components/nav.ts`) has: **Overview**
(this site's own numbers, with a date picker: quick choices, back/forward arrows, exact From/To; a single day shows that day's views one
by one), then for the admin **Events (GA4)**, **Traffic sources**, **Pages & countries**, **Keywords**, and **Raw events**. The GA4 pages
read `GET /payload-api/site-report/:kind` (`events | traffic | pages | geo | on-site-search | google-queries | google-pages`), admin only,
through `runGa4Report` and `src/lib/search-console-client.ts`. Counting on the Overview still starts at `ANALYTICS_START` (11 Oct 2026, Sri Lanka midnight); the Analytics and report pages open on "11 Oct to today".

**Keywords** need Search Console, because GA4 hides Google search words. One-time setup (read-only): turn on the *Google Search Console
API* in the service account's Google Cloud project, then add the `GA4_SERVICE_ACCOUNT_EMAIL` address as a **Restricted** user in Search
Console (Settings, Users and permissions). The page shows these steps itself until it works. `SEARCH_CONSOLE_SITE` can override the
property (default `sc-domain:lankanewhomes.com`, then the https URLs). Search words typed into our own box come from GA4's `search_term`. The Keywords table's **Search volume** is Search Console's times-shown for our site, sortable, with totals above (top 1,000 words). Total Google-wide volume for a word (Keyword Planner) would need a Google Ads account and developer token, which are not connected.

## Internal traffic (own visits)
Open any page with `?internal=1` (or `?no-track=1`) once per browser; `?internal=0` undoes it. This sets the `lnh_internal` cookie (stops our own events being counted) and `localStorage.ga_internal = "1"`. For a flagged browser, `src/components/analytics/internal-traffic-flag.tsx` puts `gtag('set', { traffic_type: 'internal' })` on `dataLayer` before the deferred GA tag loads, so GA's active "Internal Traffic" filter (traffic_type = internal) drops those hits. GA itself still loads exactly once, from `deferred-google-tags.tsx` (`@next/third-parties`).

## Dashboard and Google Analytics side by side (2026-11-03)

Owner: "sync Google Analytics and my dashboard". They cannot match exactly (ad blockers and declined cookies hide visitors from
Google, never from our server), so both now count with the **same rules** and the Analytics page shows them **next to each other**.

- **Same repeat rule**: the browser sends `view_listing` (GA4) once per listing per 30 minutes per
  browser (Meta's `ViewContent` is sent on every page open since 2026-11-26, see "Meta Pixel events" below) (`claimBrowserView` in `src/components/marketplace/view-tracker.tsx`, localStorage `lnh-view-sent:<slug>`), the same
  30-minute rule our own count uses (`src/collections/hooks/analytics-dedup.ts`). Before this, GA4 counted every reload.
  GA4 data from before 2026-11-03 still has reloads in it, so the gap on older ranges is smaller than it should be.
- **Visitors**: `visitors` in `/analytics-summary` = distinct browsers (session_id) with a listing view, compared with GA4
  `totalUsers` on `view_listing`. Shown as a tile on the Analytics page.
- **Email source**: `utm_medium=email` is now `email` (was `referral`), as GA4 calls it.
- **Side-by-side table** ("Your dashboard and Google Analytics" on `/dashboard/analytics`): page views, visitors and page views
  per source, ours from `viewCompare` in `/analytics-summary`, Google's from `GET /payload-api/analytics-google`. Sources are
  put in the same buckets on both sides (`src/lib/analytics-compare.ts`; AI assistants go with referrals, as in GA4). A developer
  sees only their own listings (GA4 filtered on `listing_id`, so that custom dimension must be registered, step 2 above).
  With GA4 not configured the Google column shows "—".

## Keyword search volume from Ubersuggest (2026-11-04)

The Keywords page shows a **Monthly searches (Sri Lanka)** column next to Search Console's numbers. The values are Google monthly search volumes for
Sri Lanka from Ubersuggest, saved in the Supabase table `keyword_volumes` (`keyword`, `monthly_searches`, `cpc`, `seo_difficulty`,
`search_intent`, `checked_at`; migration `supabase/migrations/20261104120000_keyword_volumes.sql`, read by `GET /payload-api/site-report/keyword-volumes`).
The live site cannot call Ubersuggest: a refresh is run from Claude Code with the Ubersuggest connector (`keyword_overview`, location id 2144 = Sri Lanka),
which upserts rows by keyword. The plan allows 100 lookups a day. A dash in the column means the keyword was not looked up yet; 0 means Ubersuggest
has no volume for it. First load 2026-11-04: 55 keywords (target keywords from `docs/seo-strategy.md` plus the top Search Console queries).

## Land plot events are saved too (2026-11-04)

WhatsApp, email, brochure and enquiry taps on a land plot page used to be dropped by the server (it only looked the page's slug up among projects). The `analytics`
collection now has an optional `land` link (column `payload.analytics.land_id`, migration `supabase/migrations/20261104130000_analytics_land.sql`) and `project`
may be empty. Land events appear in the admin's Analytics "By listing" table and the Today panel; they have no per-listing counters, and a developer's own
scoped views stay project-only.

Country picker (2026-11-04): `keyword_volumes` is keyed by (`keyword`, `country`, ISO alpha-2; migration `20261104140000_keyword_volumes_country.sql`, old rows are `LK`). The Keywords page has a
"Search volume country" picker (shown once more than one country is stored) that switches the Search words column, plus a "Keywords checked for {country}" table. Refresh a country with
`keyword_overview` and its Google location id (LK 2144, AU 2036, GB 2826, US 2840, AE 2784, IN 2356, CA 2124). First overseas load: 3 keywords x 6 countries.

**WhatsApp leads vs form leads (2026-11-09):** a buyer who taps WhatsApp leaves a name and number first. That creates a Leads row with source `whatsapp` (shown in the CMS and
dashboard Leads lists, with "Opened WhatsApp" when they went on). It does **not** create a `lead_submitted` event. The WhatsApp lead is counted by the `whatsapp_click` event,
logged when they continue to WhatsApp. Form leads = `lead_submitted` events (and Leads rows whose source is not `whatsapp`); Total leads = form + WhatsApp.

## Meta Pixel events (2026-11-26)

The pixel is loaded once, by `src/components/analytics/deferred-meta-pixel.tsx` (production only, never for the owner's own browser).
Events go through one helper, `src/lib/metaPixel.ts` (`trackEvent(eventName, params, eventId?)`). Every event carries its own event id
(`eventID`), so a server-side copy sent later through the Conversions API with the same id is counted once. No name, email or phone
is ever put in the parameters; search text is cleaned of emails and phone numbers.

Lead actions already go through `trackEvent` in `src/lib/ga4.ts`; `trackMetaEvent` there turns the same call into the Meta event,
so GA4, our own tables and Meta are fired from the same place.

| Action | Meta event | Parameters | Fired from |
|---|---|---|---|
| WhatsApp lead (name and number given, WhatsApp opened) | `Contact` and `Lead` | `method: whatsapp` / `lead_type: whatsapp`, `content_name` (listing slug), `content_category` | `whatsapp-capture.tsx` (`click_whatsapp`, `generate_lead`) |
| WhatsApp icon on a developer / construction company profile | `Contact` | `method: whatsapp`, `content_name` (profile slug), `content_category` | `profile-view.tsx` (`click_whatsapp_profile`) |
| Call button | `Contact` | `method: call` | mapped (`call_click`, `click_phone_profile`); the site has no call buttons on listings today |
| Brochure form sent | `Lead` | `lead_type: brochure`, `content_name`, `content_category` | `RequestInfoDialog` (`generate_lead`), after `/api/leads` answers OK |
| Contact / inquiry form sent | `Lead` | `lead_type: form`, `content_name`, `content_category` | same |
| Project page opened | `ViewContent` | `content_name`, `content_category: project`, `value` + `currency: LKR` when there is a price | `ProjectViewTracker` |
| Land page opened | `ViewContent` | `content_name`, `content_category: land` | `ProjectViewTracker` (`kind="land"`) |
| Developer / construction company page opened | `ViewContent` | `content_name`, `content_category: developer` or `construction_company` | `ProfileView` |
| Search or filter | `Search` | `search_string`, `content_category: project` or `land` | `search`, `filter_listings` |
| Account created | `CompleteRegistration` | `content_name: user` or `developer` | `auth-form.tsx`, `payload-login-form.tsx`, `facebook-finish-signup-form.tsx` |
| Any page opened | `PageView` | none | first page: pixel init; later pages: pathname change in `deferred-meta-pixel.tsx` |

Also sent, as before: `ViewContent` for blog articles (`content_category: article`) and floor plan / plot pages, `AddToWishlist` (save),
and the custom events `DownloadBrochure` (the file opening) and `FollowDeveloper`.

`content_category` is the kind of page the visitor is on (`pageContentCategory`): `/land...` = land, `/developers/...` = developer,
`/construction-companies/...` = construction_company, everything else = project.

Rules that differ from GA4: `ViewContent` is sent on every page open (GA4's `view_listing` keeps the 30-minute rule). A WhatsApp lead
is sent as `Contact` and as `Lead` with the same event id (owner, 2026-11-27: one ad goal, "Leads", covers every enquiry). Meta's own automatic PageView on history changes is switched off (`fbq.disablePushState`), ours replaces it.
`fbq.allowDuplicatePageViews` is set because Meta's script otherwise drops every PageView after the first on a page that was not reloaded
(checked on the live site, 2026-11-28).

Lead forms create the event id before posting and send it to `/api/leads` as `metaEventId` (not stored or used by the server yet). A
Conversions API route can read it there and send the same event with the same id.

Not tracked: sign-ups through Google (the browser cannot tell a new account from a returning one after the redirect), and the general
`/contact` form and its phone link (messages to LankaNewHomes itself, not developer leads).

## Facebook ad leads kept apart from other leads (2026-11-27)

Owner: "I want separate Facebook ads leads, different from other leads". `/dashboard/lead-activity` shows three tiles (leads from Facebook
and Instagram ads, other leads, all leads), a "Facebook ad" label on each ad lead and three buttons above "Every lead" (All / Facebook &
Instagram ads / Other). An ad lead is a lead whose `origin.traffic_source` is `paid_social`. That is only set when the ad's link carries
`utm_source=facebook` (or `instagram`, `meta`, `fb`, `ig`, `an`, `msg`) and a `utm_medium` containing `paid`, `cpc` or `ppc`. In Ads Manager,
URL parameters of every ad: `utm_source=facebook&utm_medium=paid&utm_campaign={{campaign.name}}`. An ad without these is filed as an
ordinary social or direct visit, because Facebook's own click id (`fbclid`) is on unpaid post links too and cannot tell them apart.

### Developer sign-up (added 2026-12-05)

| Event | Fired when | Parameters |
|---|---|---|
| `sign_up` (GA4 recommended event) | A developer account is created: the sign-up form on `/developers/register` sends the developer to `/developers/register/thank-you`, which fires it once (`src/components/auth/developer-signup-thanks.tsx`) | `method` (`email`), `role` (`developer`), `landing_page`, `traffic_source`, `utm_campaign` (when the session had one, e.g. `locked-lead` from a locked lead alert) |

- It fires only right after a real sign-up (the form leaves a flag in sessionStorage), so opening the thank-you URL by hand or refreshing never counts. The owner's own browser is never counted (`trackEvent` skips it).
- The thank-you page is also its own page view (`/developers/register/thank-you`, not indexed), so a destination-based conversion works as well.
- Counts email sign-ups only. Google and Facebook sign-ups do not pass through this page yet.
- To use it as a conversion: in GA4 Admin > Events, mark `sign_up` as a key event (it only shows there after GA has received it once). To split by campaign, register `utm_campaign`/`traffic_source` as custom dimensions if they are not already.
