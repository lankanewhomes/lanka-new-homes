import type { Payload, Where } from 'payload'
import { ANALYTICS_EVENT_TYPES } from '@/collections/Analytics'
import { LEAD_SOURCE_OPTIONS } from '@/collections/Leads'
import { TRAFFIC_SOURCE_LABELS } from './analytics-summary'
import { fromAnalyticsStart } from './analytics-start'
import { isDatacenterCity } from './datacenter-traffic'

// The daily report to the owner (owner, 2026-12-04: "send me an email everyday about the analytics, all the key events and also the
// leads info: lead name, country, developers... how: brochure, request form... at 9am every day, Canada time"). Every morning at 9:00 am
// Toronto time the Cloudflare cron (/api/cron/daily-digest, cloudflare/worker.js) builds the last 24 hours (9:00 am yesterday to 9:00 am
// today) from Payload's analytics events and leads and emails them to the owner (design 24, src/lib/daily-digest-email.ts).
// Same counting rules as the dashboard: no duplicates, no bots, no data-centre traffic, nothing before the analytics start date.

export const DIGEST_TZ = 'America/Toronto'
export const DIGEST_TO = process.env.DAILY_DIGEST_EMAIL || 'lankanewhomes@gmail.com'
export const DIGEST_FROM = 'no-reply@lankanewhomes.com'
const HOUR = 3600000
const DAY = 24 * HOUR
/** Events that mean a buyer reached out (the lead form itself is counted as a lead, not here). */
export const CONTACT_CLICKS = ['whatsapp_click', 'phone_click', 'email_click', 'brochure_download'] as const
const CONTACT_EVENTS: string[] = ['lead_submitted', ...CONTACT_CLICKS]
const SOURCE_LABELS: Record<string, string> = Object.fromEntries(LEAD_SOURCE_OPTIONS.map((o) => [o.value, o.label]))
const MAX_LEADS_SHOWN = 15

/** The hour (0 to 23) it is in Toronto at this instant. */
export function torontoHour(now: Date): number {
  return Number(new Intl.DateTimeFormat('en-US', { timeZone: DIGEST_TZ, hour: 'numeric', hour12: false }).format(now)) % 24
}

/** True during the 9 o'clock hour in Toronto. The cron fires at 13:00 and 14:00 UTC; exactly one of them is 9 am Toronto, summer or winter. */
export const isDigestHour = (now: Date) => torontoHour(now) === 9

/** The 24 hours before the top of the current hour, and the 24 hours before that (for the comparison). */
export function digestWindow(now: Date): { from: Date; to: Date; prevFrom: Date } {
  const to = new Date(Math.floor(now.getTime() / HOUR) * HOUR)
  return { from: new Date(to.getTime() - DAY), to, prevFrom: new Date(to.getTime() - 2 * DAY) }
}

const dayFmt = new Intl.DateTimeFormat('en-US', { timeZone: DIGEST_TZ, weekday: 'short', day: 'numeric', month: 'short' })
const timeFmt = new Intl.DateTimeFormat('en-US', { timeZone: DIGEST_TZ, hour: 'numeric', minute: '2-digit', hour12: true })
export const torontoTime = (iso: string | Date) => timeFmt.format(new Date(iso)).replace(/\s/g, ' ').toLowerCase()
export const windowLabel = (from: Date, to: Date) => `${dayFmt.format(from)}, ${torontoTime(from)} to ${dayFmt.format(to)}, ${torontoTime(to)} (Toronto time)`

let regionNames: Intl.DisplayNames | null = null
/** "LK" becomes "Sri Lanka". Unknown or missing codes come back as-is or as "Country not recorded". */
export function countryName(code?: string | null): string {
  const c = String(code ?? '').trim().toUpperCase()
  if (!c) return 'Country not recorded'
  try { regionNames ??= new Intl.DisplayNames(['en'], { type: 'region' }); return regionNames.of(c) ?? c } catch { return c }
}

type Ref = { id?: string | number; name?: string; title?: string; slug?: string } | string | number | null | undefined
export type EventLike = {
  event_type?: string | null
  session_id?: string | null
  traffic_source?: string | null
  device_type?: string | null
  city?: string | null
  project?: Ref
  land?: Ref
  developer?: Ref
}
const obj = (r: Ref) => (r && typeof r === 'object' ? r : null)
const refId = (r: Ref) => (obj(r) ? obj(r)?.id : r) as string | number | undefined

export type EventSummary = {
  views: number
  visitors: number
  contactClicks: number
  byType: Record<string, number>
  sources: { key: string; label: string; count: number; percent: number }[]
  devices: { label: string; count: number; percent: number }[]
  cities: { label: string; count: number }[]
  listings: { name: string; kind: 'project' | 'land'; slug: string; developer: string; views: number; contacts: number }[]
  developers: { name: string; views: number; contacts: number }[]
}

const pct = (n: number, total: number) => (total ? Math.round((n / total) * 1000) / 10 : 0)

/** Pure: turns the raw events of one window into the numbers the email shows. */
export function summarizeEvents(docs: EventLike[]): EventSummary {
  const byType: Record<string, number> = {}
  const viewers = new Set<string>()
  const sources = new Map<string, number>()
  const devices = new Map<string, number>()
  const cities = new Map<string, number>()
  const listings = new Map<string, EventSummary['listings'][number]>()
  const developers = new Map<string, EventSummary['developers'][number]>()
  let views = 0
  let contactClicks = 0
  docs.forEach((d, i) => {
    const type = String(d.event_type ?? 'unknown')
    byType[type] = (byType[type] ?? 0) + 1
    const isView = type === 'view'
    const isContact = CONTACT_EVENTS.includes(type)
    if (isView) { views++; viewers.add(d.session_id ? `s:${d.session_id}` : `e:${i}`) }
    if ((CONTACT_CLICKS as readonly string[]).includes(type)) contactClicks++
    const source = d.traffic_source || 'direct'
    sources.set(source, (sources.get(source) ?? 0) + 1)
    const device = d.device_type || 'unknown'
    devices.set(device, (devices.get(device) ?? 0) + 1)
    if (isView && d.city) cities.set(d.city, (cities.get(d.city) ?? 0) + 1)

    const dev = obj(d.developer)
    const devName = dev?.name ?? ''
    const project = obj(d.project)
    const land = obj(d.land)
    const subject = project ?? land
    if (subject && (isView || isContact)) {
      const kind: 'project' | 'land' = project ? 'project' : 'land'
      const key = `${kind}:${refId(project ?? land)}`
      const row = listings.get(key) ?? { name: (project?.name ?? land?.title ?? 'Untitled') as string, kind, slug: subject.slug ?? '', developer: devName, views: 0, contacts: 0 }
      if (isView) row.views++
      else row.contacts++
      listings.set(key, row)
    }
    if (dev && devName && (isView || isContact)) {
      const row = developers.get(devName) ?? { name: devName, views: 0, contacts: 0 }
      if (isView) row.views++
      else row.contacts++
      developers.set(devName, row)
    }
  })
  const total = docs.length
  return {
    views,
    visitors: viewers.size,
    contactClicks,
    byType,
    sources: [...sources].map(([key, count]) => ({ key, label: TRAFFIC_SOURCE_LABELS[key] ?? key, count, percent: pct(count, total) })).sort((a, b) => b.count - a.count),
    devices: [...devices].map(([label, count]) => ({ label: label[0].toUpperCase() + label.slice(1), count, percent: pct(count, total) })).sort((a, b) => b.count - a.count),
    cities: [...cities].map(([label, count]) => ({ label, count })).sort((a, b) => b.count - a.count).slice(0, 5),
    listings: [...listings.values()].sort((a, b) => b.views + b.contacts * 5 - (a.views + a.contacts * 5)).slice(0, 8),
    developers: [...developers.values()].sort((a, b) => b.views + b.contacts * 5 - (a.views + a.contacts * 5)).slice(0, 8),
  }
}

export type DigestLead = {
  name: string
  country: string
  city: string
  at: string
  how: string
  listing: string
  developer: string
  floorPlan: string
  email: string
  phone: string
  prefers: string
  message: string
  status: string
}
type LeadDoc = {
  name?: string | null; email?: string | null; phone?: string | null; message?: string | null; source?: string | null; status?: string | null
  listing_name?: string | null; developer_name?: string | null; floor_plan?: string | null; preferred_contact_method?: string | null; createdAt: string
  origin?: { country?: string | null; city?: string | null } | null
}

/** Pure: one lead document into the fields the email shows. */
export function toDigestLead(l: LeadDoc): DigestLead {
  return {
    name: l.name || 'No name',
    country: countryName(l.origin?.country),
    city: l.origin?.city || '',
    at: torontoTime(l.createdAt),
    how: SOURCE_LABELS[l.source ?? ''] ?? (l.source || 'Request info'),
    listing: l.listing_name || 'Listing not recorded',
    developer: l.developer_name || 'Developer not recorded',
    floorPlan: l.floor_plan || '',
    email: l.email || '',
    phone: l.phone || '',
    prefers: l.preferred_contact_method || '',
    message: (l.message || '').replace(/\s+/g, ' ').trim().slice(0, 160),
    status: l.status || 'new',
  }
}

const tally = (items: string[]) => {
  const m = new Map<string, number>()
  items.forEach((i) => m.set(i, (m.get(i) ?? 0) + 1))
  return [...m].map(([label, count]) => ({ label, count })).sort((a, b) => b.count - a.count)
}

export type DigestData = {
  from: string
  to: string
  label: string
  now: EventSummary
  before: EventSummary
  events: { value: string; label: string; count: number; before: number }[]
  leads: DigestLead[]
  leadsBefore: number
  leadsByHow: { label: string; count: number }[]
  leadsByCountry: { label: string; count: number }[]
  leadsByDeveloper: { label: string; count: number }[]
  leadsHidden: number
  waiting: { total: number; olderThanWindow: number }
  siteUrl: string
}

async function loadEvents(payload: Payload, from: Date, to: Date, depth: 0 | 1): Promise<EventLike[]> {
  const where: Where = {
    is_duplicate: { equals: false },
    is_bot: { equals: false },
    timestamp: { greater_than_equal: fromAnalyticsStart(from.toISOString()), less_than: to.toISOString() },
  }
  const { docs } = await payload.find({ collection: 'analytics', where, limit: 20000, depth, overrideAccess: true, pagination: false })
  return (docs as unknown as EventLike[]).filter((d) => !isDatacenterCity(d.city))
}

async function loadLeads(payload: Payload, from: Date, to: Date): Promise<LeadDoc[]> {
  const { docs } = await payload.find({
    collection: 'leads',
    where: { and: [{ createdAt: { greater_than_equal: from.toISOString() } }, { createdAt: { less_than: to.toISOString() } }] },
    sort: '-createdAt', limit: 500, depth: 0, overrideAccess: true, pagination: false,
  })
  return docs as unknown as LeadDoc[]
}

/** Builds everything the daily email shows for the 24 hours before `now`. Read-only. */
export async function buildDailyDigest(payload: Payload, now = new Date()): Promise<DigestData> {
  const { from, to, prevFrom } = digestWindow(now)
  const [events, prevEvents, leadDocs, prevLeadCount, waitingTotal, waitingOld] = await Promise.all([
    loadEvents(payload, from, to, 1),
    loadEvents(payload, prevFrom, from, 0),
    loadLeads(payload, from, to),
    payload.count({ collection: 'leads', where: { and: [{ createdAt: { greater_than_equal: prevFrom.toISOString() } }, { createdAt: { less_than: from.toISOString() } }] }, overrideAccess: true }),
    payload.count({ collection: 'leads', where: { status: { equals: 'new' } }, overrideAccess: true }),
    payload.count({ collection: 'leads', where: { and: [{ status: { equals: 'new' } }, { createdAt: { less_than: from.toISOString() } }] }, overrideAccess: true }),
  ])
  const now24 = summarizeEvents(events)
  const before = summarizeEvents(prevEvents)
  const leads = leadDocs.map(toDigestLead)
  return {
    from: from.toISOString(),
    to: to.toISOString(),
    label: windowLabel(from, to),
    now: now24,
    before,
    events: ANALYTICS_EVENT_TYPES.map((t) => ({ value: t.value, label: t.label, count: now24.byType[t.value] ?? 0, before: before.byType[t.value] ?? 0 })),
    leads: leads.slice(0, MAX_LEADS_SHOWN),
    leadsBefore: prevLeadCount.totalDocs,
    leadsByHow: tally(leads.map((l) => l.how)),
    leadsByCountry: tally(leads.map((l) => l.country)),
    leadsByDeveloper: tally(leads.map((l) => l.developer)),
    leadsHidden: Math.max(0, leads.length - MAX_LEADS_SHOWN),
    waiting: { total: waitingTotal.totalDocs, olderThanWindow: waitingOld.totalDocs },
    siteUrl: process.env.NEXT_PUBLIC_SITE_URL || 'https://www.lankanewhomes.com',
  }
}

export const leadCount = (d: DigestData) => d.leads.length + d.leadsHidden

/** The subject: the headline numbers, so the owner sees them without opening it. */
export function dailyDigestSubject(d: DigestData): string {
  const leads = leadCount(d)
  const day = dayFmt.format(new Date(d.to)).replace(/^\w+, /, '')
  return `Daily report ${day}: ${d.now.views.toLocaleString('en-US')} views, ${leads} ${leads === 1 ? 'lead' : 'leads'}, ${d.now.contactClicks} contact ${d.now.contactClicks === 1 ? 'click' : 'clicks'}`
}

/** Builds and sends the daily report. Returns what was sent. */
export async function sendDailyDigest(payload: Payload, now = new Date(), to = DIGEST_TO): Promise<{ to: string; subject: string; views: number; leads: number }> {
  const { renderDailyDigestHTML } = await import('./daily-digest-email')
  const { sendMail } = await import('./mailer')
  const data = await buildDailyDigest(payload, now)
  const subject = dailyDigestSubject(data)
  await sendMail({ to, from: DIGEST_FROM, subject, html: renderDailyDigestHTML(data) })
  return { to, subject, views: data.now.views, leads: leadCount(data) }
}
