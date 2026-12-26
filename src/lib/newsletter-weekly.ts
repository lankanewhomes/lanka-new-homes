import type { Payload } from 'payload'
import type { Land, Project } from '@/types'
import { blogPosts, type BlogPost } from './blog'
import { formatLkr } from './format'
import { formatLkrShort } from './natural-search'
import { renderNewsletter, type NewsletterItem } from './newsletter-email'
import { isSoldOutProject } from './status-badge'
import { loadSendableRecipients } from './subscribers'

// The weekly newsletter (owner, 2026-11-29: "you need to send weekly emails newsletter ... what needs to be sent, once I approve it,
// you send it"). Every Thursday at 9:00 am Sri Lanka time the cron (/api/cron/newsletter-draft, cloudflare/worker.js) builds this
// week's draft from what went live on the site in the last 7 days (new projects, new land, new articles), saves it as a
// newsletter-issues row and emails the owner a "ready to approve" notice (design 23). Nothing reaches a subscriber until the owner
// approves it: the Approve button in /dashboard/newsletter, or `npx tsx scripts/newsletter.ts send --apply`. Recipients always come
// from loadSendableRecipients (status "subscribed" only, src/lib/subscribers.ts). One issue per week; a sent or skipped issue is final.

export const SITE = 'https://www.lankanewhomes.com'
export const NEWSLETTER_FROM = 'no-reply@lankanewhomes.com'
/** Where the "ready to approve" notice and test copies go: the owner's business Gmail (owner-preferences.md, "My gmail"). */
export const NEWSLETTER_APPROVER = process.env.NEWSLETTER_APPROVER_EMAIL || 'lankanewhomes@gmail.com'
const DAY = 86400000
const MAX_PROJECTS = 24
const MAX_LANDS = 4
const MAX_ARTICLES = 4
const FALLBACK_LISTINGS = 4
const ISSUES = 'newsletter-issues' as const

export type WeeklyContent = {
  subject: string
  intro: string
  items: NewsletterItem[]
  counts: { projects: number; lands: number; articles: number }
  /** True when nothing new went live: the items are recently updated listings instead, so the owner can still decide to send or skip. */
  empty: boolean
}

export type Issue = {
  id: number | string
  weekOf: string
  subject: string
  intro?: string | null
  items?: unknown
  status: 'draft' | 'sent' | 'skipped'
  noticeSentAt?: string | null
  testSentAt?: string | null
  sentAt?: string | null
  sentCount?: number | null
  failedCount?: number | null
  failedTo?: string | null
  notes?: string | null
  createdAt: string
  updatedAt: string
}

/** Monday 00:00 UTC of the week that contains `now` (weeks run Monday to Sunday). */
export function weekOf(now: Date): Date {
  const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()))
  d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7))
  return d
}

export const weekLabel = (monday: Date) => `Week of ${monday.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' })}`

const inLastDays = (iso: string | undefined, now: Date, days: number) => {
  if (!iso) return false
  const t = new Date(iso).getTime()
  return Number.isFinite(t) && t <= now.getTime() && t > now.getTime() - days * DAY
}
const newestFirst = (a?: string, b?: string) => (b ?? '').localeCompare(a ?? '')
const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`

export type ProjectLite = Pick<Project, 'slug' | 'name' | 'city' | 'developerName' | 'startingPriceLkr' | 'createdAt' | 'publishedAt' | 'updatedAt'> & { heroImage?: string; location?: string; status?: string; availabilityBadge?: string; isMoveInNow?: boolean; completionYear?: number; bedrooms?: string; floorAreaRange?: string; paymentPlanBadge?: string }
export type LandLite = Pick<Land, 'slug' | 'title' | 'city' | 'sellerName' | 'priceLkr' | 'createdAt'> & { heroImage?: string; location?: string; landSizePerches?: number; landSizePerchesMax?: number; landUse?: string[]; plotCount?: number }
export type PostLite = Pick<BlogPost, 'title' | 'excerpt' | 'path' | 'publishDate' | 'draft'> & { heroImage?: string }

/** Absolute https URL for an email image, or undefined. */
const emailImage = (src?: string) => (src ? (src.startsWith('https://') || src.startsWith('http://') ? src : src.startsWith('/') ? `${SITE}${src}` : undefined) : undefined)

/** The pill on the website card's photo (same rules as statusPillLabel in listing-page.tsx). */
function statusLabel(p: ProjectLite, now = new Date()): string | undefined {
  if (p.status === 'Sold Out') return 'Sold Out'
  if (p.status === 'Coming Soon' || p.status === 'Launching Soon') return 'Preconstruction'
  if (p.isMoveInNow) return 'Move In Now'
  if (p.completionYear && p.completionYear >= now.getFullYear()) return `Move In ${p.completionYear}`
  return p.status
}
const withUnit = (range: string) => (/sq\.?\s*ft/i.test(range) ? range : `${range} SqFt`)
const projectItem = (p: ProjectLite): NewsletterItem => ({
  title: p.name,
  text: [p.city, p.developerName].filter(Boolean).join(' · '),
  price: p.startingPriceLkr > 0 ? `From ${formatLkr(p.startingPriceLkr)}` : 'Contact for pricing',
  shortPrice: p.startingPriceLkr > 0 ? `from ${formatLkrShort(p.startingPriceLkr)}` : undefined,
  developer: p.developerName || undefined,
  location: p.city || undefined,
  facts: p.floorAreaRange && p.floorAreaRange !== '-' ? [{ icon: 'area', text: withUnit(p.floorAreaRange) }] : [],
  kind: 'project',
  badge: statusLabel(p),
  badge2: p.paymentPlanBadge || undefined,
  href: `${SITE}/projects/${p.slug}`,
  image: emailImage(p.heroImage),
  cta: 'View listing',
})
const landItem = (l: LandLite): NewsletterItem => ({
  title: l.title,
  text: [l.city, l.sellerName].filter(Boolean).join(' · '),
  price: l.landSizePerches ? `From ${l.landSizePerches}${l.landSizePerchesMax && l.landSizePerchesMax !== l.landSizePerches ? ` to ${l.landSizePerchesMax}` : ''} perches` : l.priceLkr > 0 ? formatLkr(l.priceLkr) : 'Contact for pricing',
  shortPrice: l.priceLkr > 0 ? formatLkrShort(l.priceLkr) : undefined,
  developer: l.sellerName || undefined,
  location: l.city || undefined,
  facts: [...(l.plotCount ? [{ icon: 'plots' as const, text: `${l.plotCount} plots` }] : []), ...((l.landUse ?? []).length ? [{ icon: 'home' as const, text: (l.landUse ?? []).join(' / ') }] : [])],
  kind: 'land',
  badge: 'Now Selling',
  href: `${SITE}/land/${l.slug}`,
  image: emailImage(l.heroImage),
  cta: 'View land',
})
const postItem = (a: PostLite): NewsletterItem => ({
  title: a.title,
  text: a.excerpt.length > 150 ? `${a.excerpt.slice(0, 147).trimEnd()}...` : a.excerpt,
  href: `${SITE}${a.path}`,
  kind: 'article',
  badge: 'Guide',
  image: emailImage(a.heroImage),
  cta: 'Read more',
})

/** Pure: picks this week's items. New = went live in the last 7 days (articles: 14 days, they are rare). Only real counts, nothing invented. */
/** Since 2026-12-26 (owner: "we don't want to send the same thing ... everybody's email should look the same"): `since` = when the last
 *  issue went out, so everything new since then is in, and `exclude` = the links that issue already had, so nothing is sent twice. */
export type PickOptions = { since?: Date | null; exclude?: Set<string> }

export function pickWeeklyContent(allProjects: ProjectLite[], lands: LandLite[], posts: PostLite[], now = new Date(), featured?: ProjectLite, opts: PickOptions = {}): WeeklyContent {
  // Sold-out listings never go in the email (owner, 2026-12-17: "if it's sold out ... it shouldn't be in the emails").
  const projects = allProjects.filter((p) => !isSoldOutProject(p))
  const base = pickBase(projects, lands, posts, now, opts)
  if (!featured || isSoldOutProject(featured)) return base
  // An Elite developer's featured listing goes first, once (if it is also new this week, the plain card is dropped).
  const href = `${SITE}/projects/${featured.slug}`
  return { ...base, items: [{ ...projectItem(featured), featured: true, badge: undefined }, ...base.items.filter((it) => it.href !== href)] }
}

function pickBase(projects: ProjectLite[], lands: LandLite[], posts: PostLite[], now: Date, opts: PickOptions = {}): WeeklyContent {
  const liveAt = (p: ProjectLite) => p.publishedAt ?? p.createdAt
  // Window: since the last issue went out (at least 7 days), else the last 7 days. Links already sent in that issue are left out.
  const days = opts.since ? Math.max(7, Math.ceil((now.getTime() - opts.since.getTime()) / DAY)) : 7
  const fresh = (href: string) => !opts.exclude?.has(href)
  const window = opts.since ? 'since our last email' : 'in the last 7 days'
  const newProjects = projects.filter((p) => inLastDays(liveAt(p), now, days) && fresh(`${SITE}/projects/${p.slug}`)).sort((a, b) => newestFirst(liveAt(a), liveAt(b))).slice(0, MAX_PROJECTS)
  const newLands = lands.filter((l) => inLastDays(l.createdAt, now, days) && fresh(`${SITE}/land/${l.slug}`)).sort((a, b) => newestFirst(a.createdAt, b.createdAt)).slice(0, MAX_LANDS)
  const newPosts = posts.filter((a) => !a.draft && inLastDays(a.publishDate, now, Math.max(14, days)) && fresh(`${SITE}${a.path}`)).sort((a, b) => newestFirst(a.publishDate, b.publishDate)).slice(0, MAX_ARTICLES)
  const counts = { projects: newProjects.length, lands: newLands.length, articles: newPosts.length }
  const listings = counts.projects + counts.lands
  if (listings > 0) {
    const parts = [counts.projects ? plural(counts.projects, 'new project') : '', counts.lands ? plural(counts.lands, 'new land listing') : ''].filter(Boolean)
    const articles = counts.articles ? (counts.articles === 1 ? ', plus a new article' : ', plus new articles') : ''
    return {
      subject: `New on LankaNewHomes this week: ${plural(listings, 'new listing')}`,
      intro: `${parts.join(' and ')} went live on LankaNewHomes ${window}${articles}. Here is what is new.`,
      items: [...newProjects.map(projectItem), ...newLands.map(landItem), ...newPosts.map(postItem)],
      counts,
      empty: false,
    }
  }
  if (counts.articles) {
    return { subject: 'New on LankaNewHomes this week', intro: 'No new listings went live this week, but there is a new article for you.', items: newPosts.map(postItem), counts, empty: false }
  }
  const recent = [...projects].sort((a, b) => newestFirst(a.updatedAt ?? a.createdAt, b.updatedAt ?? b.createdAt)).slice(0, FALLBACK_LISTINGS)
  return { subject: 'This week on LankaNewHomes', intro: 'No new listings went live this week. Here are a few listings that were updated recently.', items: recent.map(projectItem), counts, empty: true }
}

/** Loads the live listings (published projects, all lands) and the blog, and picks this week's content. */
export async function buildWeeklyContent(now = new Date(), opts: PickOptions = {}): Promise<WeeklyContent> {
  const [{ getAllProjects }, { getAllLands }] = await Promise.all([import('./project-store'), import('./land-store')])
  const [projects, lands] = await Promise.all([getAllProjects(), getAllLands()])
  let featured: ProjectLite | undefined
  try {
    const [{ getFeaturedData }, { eliteNewsletterFeature }] = await Promise.all([import('./featured/store'), import('./featured/engine')])
    const { state, projects: all } = await getFeaturedData()
    featured = eliteNewsletterFeature(state, all, now)?.project
  } catch {
    featured = undefined // the newsletter never fails because of the packages
  }
  return pickWeeklyContent(projects, lands, Object.values(blogPosts), now, featured, opts)
}

export const issueItems = (issue: Issue): NewsletterItem[] => (Array.isArray(issue.items) ? (issue.items as NewsletterItem[]) : [])

/** The issue of the week that contains `now`, whatever its status, or null. */
export async function findWeeklyIssue(payload: Payload, now = new Date()): Promise<Issue | null> {
  const monday = weekOf(now)
  const next = new Date(monday.getTime() + 7 * DAY)
  const res = await payload.find({ collection: ISSUES, where: { and: [{ weekOf: { greater_than_equal: monday.toISOString() } }, { weekOf: { less_than: next.toISOString() } }] }, limit: 1, depth: 0, overrideAccess: true })
  return (res.docs[0] as unknown as Issue | undefined) ?? null
}

/** Creates this week's draft from the current listings, or rebuilds it while it is still a draft. A sent or skipped issue is left alone. */
export async function prepareWeeklyIssue(payload: Payload, now = new Date()): Promise<{ issue: Issue; action: 'created' | 'rebuilt' | 'unchanged' }> {
  const existing = await findWeeklyIssue(payload, now)
  if (existing && existing.status !== 'draft') return { issue: existing, action: 'unchanged' }
  const content = await buildWeeklyContent(now, await lastSentIssue(payload, now))
  const data = { weekOf: weekOf(now).toISOString(), subject: content.subject, intro: content.intro, items: content.items, status: 'draft' as const }
  if (existing) return { issue: (await payload.update({ collection: ISSUES, id: existing.id, data, overrideAccess: true })) as unknown as Issue, action: 'rebuilt' }
  return { issue: (await payload.create({ collection: ISSUES, data, overrideAccess: true })) as unknown as Issue, action: 'created' }
}

/** The most recent issue sent before `now`: when it went out and the links it had (so the next issue skips them). */
export async function lastSentIssue(payload: Payload, now = new Date()): Promise<PickOptions> {
  const res = await payload.find({ collection: ISSUES, where: { and: [{ status: { equals: 'sent' } }, { sentAt: { less_than: now.toISOString() } }] }, sort: '-sentAt', limit: 1, depth: 0, overrideAccess: true })
  const last = res.docs[0] as unknown as Issue | undefined
  if (!last?.sentAt) return {}
  return { since: new Date(last.sentAt), exclude: new Set(issueItems(last).map((it) => it.href).filter((h): h is string => Boolean(h))) }
}

export async function getIssue(payload: Payload, id: number | string): Promise<Issue | null> {
  return (await payload.findByID({ collection: ISSUES, id, depth: 0, overrideAccess: true }).catch(() => null)) as unknown as Issue | null
}

export async function listIssues(payload: Payload, limit = 12): Promise<Issue[]> {
  const res = await payload.find({ collection: ISSUES, sort: '-weekOf', limit, depth: 0, overrideAccess: true })
  return res.docs as unknown as Issue[]
}

/** Thursday cron: build or rebuild the draft, then tell the owner once that it is ready to approve. Safe to run twice. */
export async function runWeeklyNewsletterDraft(payload: Payload, now = new Date()): Promise<{ issueId: number | string; action: string; status: string; items: number; noticeSentTo: string | null }> {
  const { issue, action } = await prepareWeeklyIssue(payload, now)
  let noticeSentTo: string | null = null
  if (issue.status === 'draft' && !issue.noticeSentAt) {
    const { sendMail } = await import('./mailer')
    const { newsletterApprovalSubject, renderNewsletterApprovalHTML } = await import('./newsletter-approval-email')
    const recipients = await loadSendableRecipients(payload)
    const html = renderNewsletterApprovalHTML({ subject: issue.subject, intro: issue.intro ?? '', items: issueItems(issue), weekLabel: weekLabel(new Date(issue.weekOf)), subscribers: recipients.length, dashboardUrl: `${SITE}/dashboard/newsletter` })
    await sendMail({ to: NEWSLETTER_APPROVER, from: NEWSLETTER_FROM, subject: newsletterApprovalSubject(issue.subject), html })
    await payload.update({ collection: ISSUES, id: issue.id, data: { noticeSentAt: now.toISOString() }, overrideAccess: true })
    noticeSentTo = NEWSLETTER_APPROVER
  }
  return { issueId: issue.id, action, status: issue.status, items: issueItems(issue).length, noticeSentTo }
}

/** One copy of the issue to the owner (or another address), marked as a test copy in the subject. Does not change the issue's status. */
export async function sendNewsletterTest(payload: Payload, id: number | string, to = NEWSLETTER_APPROVER): Promise<{ to: string; subject: string }> {
  const issue = await getIssue(payload, id)
  if (!issue) throw new Error('Newsletter issue not found')
  const { sendMail } = await import('./mailer')
  const mail = await renderNewsletter({ subject: issue.subject, intro: issue.intro ?? '', items: issueItems(issue), email: to })
  const subject = `[TEST COPY] ${mail.subject}`
  await sendMail({ to, from: NEWSLETTER_FROM, subject, html: mail.html, text: mail.text, headers: mail.headers })
  await payload.update({ collection: ISSUES, id: issue.id, data: { testSentAt: new Date().toISOString() }, overrideAccess: true })
  return { to, subject }
}

export type SendResult = { mode: 'live' | 'test' | 'nothing'; recipients: number; sent: number; failed: { to: string; error: string }[]; testInbox?: string; why?: string }

/** The real send, after the owner approved. Live only on the live site (or LEAD_ALERTS_LIVE=true, set by scripts/newsletter.ts --apply);
 *  anywhere else one sample goes to the test inbox and the issue stays a draft, the same guard every other email channel uses. */
export async function sendNewsletterIssue(payload: Payload, id: number | string): Promise<SendResult> {
  const issue = await getIssue(payload, id)
  if (!issue) throw new Error('Newsletter issue not found')
  if (issue.status !== 'draft') return { mode: 'nothing', recipients: 0, sent: 0, failed: [], why: `this issue was already ${issue.status}` }
  const recipients = await loadSendableRecipients(payload)
  if (!recipients.length) return { mode: 'nothing', recipients: 0, sent: 0, failed: [], why: 'nobody is subscribed' }
  const { sendMail } = await import('./mailer')
  const { DEFAULT_TEST_INBOX, isProductionDeployment } = await import('./lead-alerts')
  const input = { subject: issue.subject, intro: issue.intro ?? '', items: issueItems(issue) }
  if (!isProductionDeployment()) {
    const testInbox = process.env.LEAD_ALERTS_OVERRIDE_TO || process.env.LEAD_ALERTS_TEST_INBOX || DEFAULT_TEST_INBOX
    const mail = await renderNewsletter({ ...input, email: testInbox })
    await sendMail({ to: testInbox, from: NEWSLETTER_FROM, subject: `[TEST — would go to ${recipients.length} subscribers] ${mail.subject}`, html: mail.html, text: mail.text, headers: mail.headers })
    return { mode: 'test', recipients: recipients.length, sent: 0, failed: [], testInbox }
  }
  const failed: { to: string; error: string }[] = []
  let sent = 0
  for (const to of recipients) {
    try {
      const mail = await renderNewsletter({ ...input, email: to })
      await sendMail({ to, from: NEWSLETTER_FROM, subject: mail.subject, html: mail.html, text: mail.text, headers: mail.headers })
      sent++
    } catch (error) {
      failed.push({ to, error: error instanceof Error ? error.message : String(error) })
    }
    if (recipients.length > 1) await new Promise((r) => setTimeout(r, 600)) // Resend allows two requests a second
  }
  await payload.update({ collection: ISSUES, id: issue.id, data: { status: 'sent', sentAt: new Date().toISOString(), sentCount: sent, failedCount: failed.length, failedTo: failed.map((f) => `${f.to}: ${f.error}`).join('\n') || null }, overrideAccess: true })
  return { mode: 'live', recipients: recipients.length, sent, failed }
}

/** The owner decided not to send this week. Final: the Thursday cron will not rebuild a skipped issue. */
export async function skipNewsletterIssue(payload: Payload, id: number | string): Promise<Issue> {
  return (await payload.update({ collection: ISSUES, id, data: { status: 'skipped' }, overrideAccess: true })) as unknown as Issue
}
