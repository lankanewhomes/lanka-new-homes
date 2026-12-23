import type { Payload } from 'payload'
import { ANALYTICS_START, fromAnalyticsStart } from './analytics-start'
import { LEAD_SOURCE_OPTIONS } from '@/collections/Leads'
import { countryName } from './daily-digest'
import { developerWeeklyReportSubject, renderDeveloperWeeklyReportHTML, weeklyReportRange, type DeveloperWeeklyReportInput, type WeeklyEngagement, type WeeklyReportLead } from './developer-weekly-report-email'
import { maskEmail, maskPhone } from './lead-alert-email'
import { leadsLockedFor } from './lead-alerts'
import { PLACEMENT_LABEL, type Placement } from './featured/config'
import { supabaseAdmin } from './supabase'

// Builds and sends the developer weekly report (owner, 2026-11-22: "every sunday we need to send"). The Cloudflare worker calls
// /api/cron/developer-weekly-report on Sundays (cloudflare/worker.js). The week is the 7 full UTC days before the run: Sunday to Saturday.
// Only data from 11 Oct 2026 on is counted (owner, 2026-11-22: "only count data from october 11"), the same start as every other
// analytics screen (analytics-start.ts). That also applies to "buyers waiting": older enquiries still marked New are not counted.
// Views come from Supabase project_views, enquiries from Supabase leads, the address and account/verified status from the Payload developer.

/** Sending rule (owner, 2026-11-22): a developer gets the report only in a week with at least this many enquiries. A developer with a
 *  Featured package (paid or free trial) always gets it, because the package numbers are the point of the report. Change the number here. */
export const MIN_ENQUIRIES_TO_SEND = 1

const DAY = 86400000
const FROM = 'developers@lankanewhomes.com'
const SITE = 'https://www.lankanewhomes.com'

export type WeeklyReport = { slug: string; to: string | null; subject: string; input: DeveloperWeeklyReportInput; /** Passes the sending rule above. */ qualifies: boolean }

type Ev = { project_slug: string; developer_slug: string; event_type: string; viewed_at: string }
type Feat = { developer_slug: string | null; event: string; placement: string }
type Pkg = { developer_slug: string; start_date: string; end_date: string; note: string | null; data: { free?: boolean } | null }
type Lead = { project_slug: string; developer_slug: string; status: string; created_at: string; name?: string | null; email?: string | null; phone?: string | null; source?: string | null }

type PayloadLead = { name?: string | null; email?: string | null; phone?: string | null; source?: string | null; status?: string | null; listing_name?: string | null; createdAt: string; project?: unknown; land?: unknown; origin?: { country?: string | null } | null }
const LEAD_HOW: Record<string, string> = Object.fromEntries(LEAD_SOURCE_OPTIONS.map((o) => [o.value, o.label]))
// Plain words for the developer email (owner, 2026-12-22). Only actions that happened are shown.
const ACTION_LABELS: [string, string][] = [
  ['floor_plan_view', 'Opened a floor plan or plot page'], ['whatsapp_click', 'Tapped WhatsApp'], ['phone_click', 'Tapped your phone number'],
  ['email_click', 'Tapped your email'], ['brochure_download', 'Downloaded a brochure'], ['save', 'Saved a listing to favourites'],
  ['map_pin_click', 'Opened the map location'], ['compare_add', 'Added a listing to compare'],
]
const SOURCE_WORDS: Record<string, string> = {
  organic_search: 'Google and other search engines', ai_assistant: 'AI assistants (ChatGPT and others)', organic_social: 'Facebook, Instagram and other social media',
  paid_search: 'Google Ads', paid_social: 'Facebook and Instagram ads', referral: 'Other websites', email: 'Email', direct: 'Typed our address or a saved link',
}
type An = { developer?: unknown; land?: unknown; event_type: string; session_id?: string | null; timestamp: string; traffic_source?: string | null; city?: string | null; device_type?: string | null }

function engagementFor(rows: An[], thisWeek: (iso: string) => boolean, lastWeek: (iso: string) => boolean): WeeklyEngagement {
  const week = rows.filter((r) => thisWeek(r.timestamp))
  const views = week.filter((r) => r.event_type === 'view')
  const people = (list: An[]) => new Set(list.map((r) => r.session_id).filter(Boolean)).size
  const tally = (list: An[], key: (r: An) => string) => { const m = new Map<string, number>(); for (const r of list) { const k = key(r); if (k) m.set(k, (m.get(k) ?? 0) + 1) } return [...m].sort((a, b) => b[1] - a[1]) }
  const pct = (v: number) => (views.length ? Math.round((v / views.length) * 100) : 0)
  return {
    visitors: people(views),
    previousVisitors: people(rows.filter((r) => r.event_type === 'view' && lastWeek(r.timestamp))),
    actions: ACTION_LABELS.map(([type, label]) => ({ label, value: week.filter((r) => r.event_type === type).length })).filter((a) => a.value > 0).sort((a, b) => b.value - a.value),
    sources: tally(views, (r) => r.traffic_source || 'direct').map(([k, v]) => ({ label: SOURCE_WORDS[k] ?? k, value: v, percent: pct(v) })),
    cities: tally(views, (r) => (r.city || '').trim()).slice(0, 5).map(([label, value]) => ({ label, value })),
    mobilePercent: views.length ? pct(views.filter((r) => r.device_type === 'mobile').length) : null,
  }
}

const LEAD_STATUS: Record<string, string> = { new: 'New, needs a reply', contacted: 'Contacted', site_visit: 'Site visit', closed: 'Closed' }

// eslint-disable-next-line @typescript-eslint/no-explicit-any -- the Supabase query builder type changes with every chained call
type Query = any

async function all<T>(table: string, columns: string, filter: (q: Query) => Query): Promise<T[]> {
  const rows: T[] = []
  for (let from = 0; ; from += 1000) {
    const { data, error } = await filter(supabaseAdmin.from(table).select(columns)).range(from, from + 999)
    if (error) throw error
    rows.push(...((data ?? []) as T[]))
    if (!data || data.length < 1000) return rows
  }
}

/** One report per developer that had at least one view or enquiry in the week, most views first. `now` is only for tests and previews. */
/** `days` lets a one-off report cover a longer period, e.g. a Featured trial month (owner, 2026-12-23, Maison Ceylon); the comparison is the same number of days before. */
export async function buildDeveloperWeeklyReports(payload: Payload, now = new Date(), days = 7): Promise<WeeklyReport[]> {
  const end = new Date(now.toISOString().slice(0, 10) + 'T00:00:00.000Z') // today 00:00 UTC, exclusive
  const start = new Date(end.getTime() - days * DAY)
  const prevStart = new Date(end.getTime() - 2 * days * DAY)
  const [startIso, endIso] = [start.toISOString(), end.toISOString()]

  const [events, leads, projects, developers, featured, packages] = await Promise.all([
    all<Ev>('project_views', 'project_slug,developer_slug,event_type,viewed_at', (q) => q.eq('event_type', 'view').gte('viewed_at', fromAnalyticsStart(prevStart.toISOString())).lt('viewed_at', endIso).order('id')),
    all<Lead>('leads', 'project_slug,developer_slug,status,created_at,name,email,phone,source', (q) => q.gte('created_at', ANALYTICS_START).lt('created_at', endIso).order('created_at')),
    all<{ slug: string; name: string }>('projects', 'slug,name', (q) => q.order('slug')),
    payload.find({ collection: 'developers', limit: 1000, depth: 0, overrideAccess: true }),
    // Featured placements (paid packages): times shown, clicks and leads this week. Empty for developers without a package.
    all<Feat>('featured_events', 'developer_slug,event,placement', (q) => q.gte('at', startIso).lt('at', endIso).order('id')).catch(() => [] as Feat[]),
    // Packages running during the week. A package is a free trial when its note says "free" or data.free is true (Maison Ceylon, 2026-11-21).
    all<Pkg>('featured_packages', 'developer_slug,start_date,end_date,note,data', (q) => q.lte('start_date', endIso.slice(0, 10)).gte('end_date', startIso.slice(0, 10)).order('id')).catch(() => [] as Pkg[]),
  ])
  // Land plots (owner, 2026-11-22: "include the lands also"). Land views are not in project_views: they are in the Payload analytics list
  // with `land` set. Same exclusions as the listing counters (no duplicates, no bots). A land belongs to the developer in its `seller` field.
  const [lands, landViews, projectDocs, leadDocs, analyticsDocs] = await Promise.all([
    payload.find({ collection: 'lands' as never, limit: 2000, depth: 0, overrideAccess: true }),
    payload.find({
      collection: 'analytics' as never,
      where: { and: [{ land: { exists: true } }, { event_type: { equals: 'view' } }, { is_duplicate: { equals: false } }, { is_bot: { equals: false } }, { timestamp: { greater_than_equal: fromAnalyticsStart(prevStart.toISOString()) } }, { timestamp: { less_than: endIso } }] } as never,
      limit: 20000, depth: 0, pagination: false, overrideAccess: true,
    }),
    // Project id -> developer, to file each Payload lead under the developer who owns the listing.
    payload.find({ collection: 'projects', limit: 5000, depth: 0, pagination: false, select: { developer: true }, overrideAccess: true }),
    // This week's leads with who, where from, which listing and how (request form, brochure, WhatsApp). The leads section of the email.
    payload.find({
      collection: 'leads',
      // This week's leads plus every older one still marked New (owner, 2026-12-22: "make sure you list all the leads").
      where: { and: [{ createdAt: { greater_than_equal: ANALYTICS_START } }, { createdAt: { less_than: endIso } }, { or: [{ createdAt: { greater_than_equal: fromAnalyticsStart(startIso) } }, { status: { equals: 'new' } }] }] },
      sort: '-createdAt', limit: 5000, depth: 0, pagination: false, overrideAccess: true,
    }),
    // Every tracked event of the two weeks (views, clicks, saves, floor plans) for the engagement part of the email. No bots, no duplicates.
    payload.find({
      collection: 'analytics' as never,
      where: { and: [{ is_duplicate: { equals: false } }, { is_bot: { equals: false } }, { timestamp: { greater_than_equal: fromAnalyticsStart(prevStart.toISOString()) } }, { timestamp: { less_than: endIso } }] } as never,
      limit: 50000, depth: 0, pagination: false, overrideAccess: true,
      select: { developer: true, land: true, event_type: true, session_id: true, timestamp: true, traffic_source: true, city: true, device_type: true } as never,
    }),
  ])
  const relId = (v: unknown) => (v && typeof v === 'object' ? (v as { id: number | string }).id : (v as number | string | null | undefined))
  // `seller` is { relationTo, value }: only a developer seller gets a report (construction companies are not developers here).
  const sellerDev = (seller: unknown): string => {
    const s = seller as { relationTo?: string; value?: unknown } | null | undefined
    return s && s.relationTo === 'developers' ? devSlugById.get(String(relId(s.value))) ?? '' : ''
  }
  const devSlugById = new Map((developers.docs as unknown as { id: number | string; slug?: string }[]).map((d) => [String(d.id), d.slug ?? '']))
  const landById = new Map((lands.docs as unknown as { id: number | string; slug: string; title: string; seller?: unknown }[]).map((l) => [String(l.id), { slug: l.slug, name: l.title, developer: sellerDev(l.seller) }]))
  const landBySlug = new Map([...landById.values()].map((l) => [l.slug, l]))
  for (const v of landViews.docs as unknown as { land?: unknown; timestamp: string }[]) {
    const land = landById.get(String(relId(v.land)))
    if (land?.developer) events.push({ project_slug: `land:${land.slug}`, developer_slug: land.developer, event_type: 'view', viewed_at: new Date(v.timestamp).toISOString() })
  }
  const projectDev = new Map((projectDocs.docs as unknown as { id: number | string; developer?: unknown }[]).map((p) => [String(p.id), devSlugById.get(String(relId(p.developer))) ?? '']))
  const leadsByDev = new Map<string, WeeklyReportLead[]>()
  const seen = new Set<string>()
  for (const l of leadDocs.docs as unknown as PayloadLead[]) {
    const slug = l.project ? projectDev.get(String(relId(l.project))) : l.land ? landById.get(String(relId(l.land)))?.developer : ''
    if (!slug) continue
    const row = leadsByDev.get(slug) ?? []
    row.push({ name: (l.name || '').trim() || 'A buyer', country: countryName(l.origin?.country), day: new Date(l.createdAt).toLocaleDateString('en-GB', { timeZone: 'Asia/Colombo', day: 'numeric', month: 'short' }), listing: l.listing_name || 'Listing', how: LEAD_HOW[l.source ?? ''] ?? 'Request info', contact: l.phone ? maskPhone(l.phone) : l.email ? maskEmail(l.email) : '', status: LEAD_STATUS[l.status ?? ''] ?? 'New', earlier: new Date(l.createdAt).toISOString() < startIso })
    leadsByDev.set(slug, row)
    seen.add(`${slug}|${(l.name || '').trim().toLowerCase()}|${Math.floor(new Date(l.createdAt).getTime() / 600000)}`)
  }
  // A lead can be in Supabase but not in the Payload list (Harbour View, 9 Dec 2026, found 2026-12-22). Add those from Supabase so the
  // email lists every lead (owner: "make sure you list all the leads"). Matched by developer, name and a 10-minute window.
  const listingName = new Map(projects.map((p) => [p.slug, p.name]))
  for (const l of leads) {
    const isWeek = l.created_at >= startIso
    if (!isWeek && l.status !== 'New') continue
    const nm = (l.name || '').trim()
    const t = new Date(l.created_at).getTime()
    const k = (b: number) => `${l.developer_slug}|${nm.toLowerCase()}|${b}`
    const bucket = Math.floor(t / 600000)
    if (seen.has(k(bucket)) || seen.has(k(bucket - 1)) || seen.has(k(bucket + 1))) continue
    const row = leadsByDev.get(l.developer_slug) ?? []
    row.push({ name: nm || 'A buyer', country: countryName(null), day: new Date(l.created_at).toLocaleDateString('en-GB', { timeZone: 'Asia/Colombo', day: 'numeric', month: 'short' }), listing: listingName.get(l.project_slug) ?? landBySlug.get(l.project_slug)?.name ?? 'Listing', how: LEAD_HOW[l.source ?? ''] ?? 'Request info', contact: l.phone ? maskPhone(l.phone) : l.email ? maskEmail(l.email) : '', status: l.status === 'New' ? LEAD_STATUS.new : l.status, earlier: !isWeek })
    leadsByDev.set(l.developer_slug, row)
  }
  // Newest first; the "day" text sorts by the original order, so keep this week's first, then the earlier ones (both already newest first).
  for (const [k, row] of leadsByDev) leadsByDev.set(k, [...row.filter((r) => !r.earlier), ...row.filter((r) => r.earlier)])
  // Analytics rows per developer: the row's developer, or for a land event the land's seller.
  const analyticsByDev = new Map<string, An[]>()
  for (const a of analyticsDocs.docs as unknown as An[]) {
    const slug = a.developer ? devSlugById.get(String(relId(a.developer))) : a.land ? landById.get(String(relId(a.land)))?.developer : ''
    if (!slug) continue
    const row = analyticsByDev.get(slug) ?? []
    row.push({ ...a, timestamp: new Date(a.timestamp).toISOString() })
    analyticsByDev.set(slug, row)
  }
  const nameOf = new Map(projects.map((p) => [p.slug, p.name]))
  const thisWeek = (iso: string) => iso >= startIso
  const lastWeek = (iso: string) => iso >= prevStart.toISOString() && iso < startIso

  const reports: WeeklyReport[] = []
  for (const dev of developers.docs as unknown as { slug?: string; name: string; hide_from_site?: boolean; user?: unknown; domain_verified?: boolean; contact_email?: string | null; lead_alerts?: { email?: string | null } | null }[]) {
    const slug = dev.slug ?? ''
    if (!slug || dev.hide_from_site) continue
    const views = events.filter((e) => e.developer_slug === slug)
    const mine = leads.filter((l) => l.developer_slug === slug)
    const weekViews = views.filter((e) => thisWeek(e.viewed_at))
    const weekLeads = mine.filter((l) => thisWeek(l.created_at))
    if (!weekViews.length && !weekLeads.length && !featured.some((f) => f.developer_slug === slug)) continue
    // A lead on a land page carries the land's slug in project_slug: give it the same "land:" key the land views use.
    const key = (s: string) => (!nameOf.has(s) && landBySlug.has(s) ? `land:${s}` : s)
    const listings = [...new Set([...weekViews.map((e) => e.project_slug), ...weekLeads.map((l) => key(l.project_slug))])]
      .map((k) => {
        const land = k.startsWith('land:') ? landBySlug.get(k.slice(5)) : undefined
        const name = land ? land.name : nameOf.get(k)
        if (!name) return null
        return { name, url: land ? `${SITE}/land/${land.slug}` : `${SITE}/projects/${k}`, kind: land ? ('land' as const) : ('project' as const), views: weekViews.filter((e) => e.project_slug === k).length, enquiries: weekLeads.filter((l) => key(l.project_slug) === k).length }
      })
      .filter((l): l is NonNullable<typeof l> => l !== null)
    const byPlacement = new Map<string, { impressions: number; clicks: number; leads: number }>()
    for (const f of featured) {
      if (f.developer_slug !== slug) continue
      const row = byPlacement.get(f.placement) ?? { impressions: 0, clicks: 0, leads: 0 }
      if (f.event === 'impression') row.impressions += 1
      else if (f.event === 'click') row.clicks += 1
      else if (f.event === 'lead') row.leads += 1
      byPlacement.set(f.placement, row)
    }
    const trial = packages.find((p) => p.developer_slug === slug && (p.data?.free === true || /\bfree\b/i.test(p.note ?? '')))
    const input: DeveloperWeeklyReportInput = {
      developerName: dev.name,
      developerSlug: slug,
      hasAccount: Boolean(dev.user),
      verified: Boolean(dev.domain_verified),
      from: start,
      to: new Date(end.getTime() - DAY),
      views: weekViews.length,
      previousViews: views.filter((e) => lastWeek(e.viewed_at)).length,
      enquiries: weekLeads.length,
      previousEnquiries: mine.filter((l) => lastWeek(l.created_at)).length,
      // Counted from the same lead list the email shows, so the red box and the list always agree (owner, 2026-12-22).
      waitingForReply: (leadsByDev.get(slug) ?? []).filter((l) => l.status === LEAD_STATUS.new).length,
      listings,
      leads: leadsByDev.get(slug) ?? [],
      // Same rule as the instant lead alert (owner, 2026-12-04: "they will need to register to see the leads"): no account yet = names only, contact masked.
      leadsLocked: leadsLockedFor(dev as never, false),
      registerEmail: String(dev.lead_alerts?.email || dev.contact_email || '').trim() || null,
      featured: [...byPlacement].map(([placement, c]) => ({ label: PLACEMENT_LABEL[placement as Placement] ?? placement, ...c })).sort((a, b) => b.impressions - a.impressions),
      featuredTrial: trial ? { from: new Date(`${trial.start_date}T06:00:00Z`), to: new Date(`${trial.end_date}T06:00:00Z`) } : null,
      engagement: engagementFor(analyticsByDev.get(slug) ?? [], thisWeek, lastWeek),
      dashboardUrl: `${SITE}/developers/dashboard`,
    }
    const to = String(dev.lead_alerts?.email || dev.contact_email || '').trim() || null
    const hasPackage = packages.some((p) => p.developer_slug === slug)
    reports.push({ slug, to, subject: developerWeeklyReportSubject(input), input, qualifies: weekLeads.length >= MIN_ENQUIRIES_TO_SEND || hasPackage })
  }
  return reports.sort((a, b) => b.input.views - a.input.views)
}

/** Sends this week's report to every developer who passes the sending rule (MIN_ENQUIRIES_TO_SEND) and has an address on file. A developer who already got this week's report is skipped, so a second run sends nothing twice. */
export async function sendDeveloperWeeklyReports(payload: Payload, now = new Date()): Promise<{ sent: string[]; skipped: { slug: string; why: string }[]; failed: { slug: string; error: string }[] }> {
  const { sendMail } = await import('./mailer')
  const reports = await buildDeveloperWeeklyReports(payload, now)
  const out = { sent: [] as string[], skipped: [] as { slug: string; why: string }[], failed: [] as { slug: string; error: string }[] }
  for (const r of reports) {
    if (!r.qualifies) { out.skipped.push({ slug: r.slug, why: `fewer than ${MIN_ENQUIRIES_TO_SEND} enquiry this week` }); continue }
    if (!r.to) { out.skipped.push({ slug: r.slug, why: 'no email on file' }); continue }
    try {
      const already = await payload.count({ collection: 'email-log' as never, where: { and: [{ toEmail: { contains: r.to } }, { subject: { contains: weeklyReportRange(r.input) } }, { subject: { contains: 'Your week on LankaNewHomes' } }] } as never, overrideAccess: true })
      if (already.totalDocs > 0) { out.skipped.push({ slug: r.slug, why: 'already sent this week' }); continue }
      await sendMail({ to: r.to, from: FROM, replyTo: FROM, subject: r.subject, html: renderDeveloperWeeklyReportHTML(r.input) })
      out.sent.push(r.slug)
    } catch (error) {
      out.failed.push({ slug: r.slug, error: error instanceof Error ? error.message : String(error) })
    }
  }
  return out
}
