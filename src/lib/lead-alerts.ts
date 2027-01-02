// Instant lead alerts — the moment a lead is created in Payload (Request
// info, brochure request, or added by hand in /cms), email the project's
// developer and, when the WhatsApp Business API is connected, send them a
// WhatsApp template message too. Both carry the project (and floor plan,
// when the buyer asked from a plan page), the buyer's details and one-tap
// reply links. Failures are logged, never thrown — a lead must never be
// lost because an alert could not be delivered.
//
// Recipients come from the developer record: Lead alerts → Alert email
// (fallback: Contact Email, then the linked account's login email) and
// Lead alerts → Alert WhatsApp number (fallback: Social Links → WhatsApp).
//
// Test routing — so a trial inquiry can never reach a real developer
// (resolveLeadAlertRouting): the email is redirected to the test inbox and
// WhatsApp is skipped when
//   • this isn't the production deployment (local dev, Vercel preview;
//     VERCEL_ENV !== 'production', unless LEAD_ALERTS_LIVE=true),
//   • the admin switch Lead alert settings → Mode is "Test",
//   • the lead's email belongs to an admin account, or is on a known test
//     domain (resend.dev, example.com, …),
//   • LEAD_ALERTS_OVERRIDE_TO is set (goes there instead; overrides all).
// The test inbox is Lead alert settings → Test inbox, else
// LEAD_ALERTS_TEST_INBOX, else delivered@resend.dev (accepts + discards).

import type { Payload, PayloadRequest } from 'payload'
import { maskEmail, maskPhone, renderLeadAlertEmailHTML } from '@/lib/lead-alert-email'
import { leadNoticeSubject, renderLeadNoticeHTML } from '@/lib/lead-notice-email'
import { renderLeadConfirmationEmailHTML } from '@/lib/lead-confirmation-email'
import { leadReplyUrl } from '@/lib/lead-reply-links'
import { loadLeadListing } from '@/lib/lead-listing'
import { buyerWhatsAppMessage, toWhatsAppNumber, whatsappChatHref } from '@/lib/whatsapp'
import { isWhatsAppCloudConfigured, sendWhatsAppTemplate } from '@/lib/whatsapp-cloud'

type AnyDoc = Record<string, unknown>

export type LeadLike = {
  id: string | number
  project?: unknown
  land?: unknown
  name?: unknown
  email?: unknown
  phone?: unknown
  message?: unknown
  source?: unknown
  preferred_contact_method?: unknown
  floor_plan?: unknown
  createdAt?: unknown
}

export type LeadAlertOutcome = {
  email: 'sent' | 'skipped' | 'failed'
  whatsapp: 'sent' | 'skipped' | 'failed'
  /** The buyer's own "your request was sent to …" confirmation. */
  buyer: 'sent' | 'skipped' | 'failed'
  to: { email: string | null; whatsapp: string | null }
  /** 'live' = the developer; otherwise why the alert was redirected. */
  routing: LeadAlertRouting['reason']
  detail?: string
}

export type LeadAlertRouting =
  | { mode: 'live'; reason: 'live' }
  | { mode: 'test'; reason: 'non-production' | 'settings-test-mode' | 'test-email' | 'admin-email' | 'env-override'; testInbox: string }

const TEST_EMAIL_DOMAINS = new Set(['resend.dev', 'example.com', 'example.org', 'example.net', 'test.com', 'mailinator.com', 'localhost'])
export const DEFAULT_TEST_INBOX = 'delivered@resend.dev'

// Shared with src/lib/follower-digest.ts — any outbound email channel added
// to this codebase routes through this same non-production guard, not just
// lead alerts, so a local/preview test run can never reach a real inbox.
export function isProductionDeployment(): boolean {
  // LEAD_ALERTS_LIVE=false is a kill switch that forces test routing everywhere; =true forces live (used by one-off scripts).
  if (process.env.LEAD_ALERTS_LIVE === 'false') return false
  if (process.env.LEAD_ALERTS_LIVE === 'true') return true
  // The site now runs on Cloudflare Workers (2026-10-07), where VERCEL_ENV does not exist, so every live email (lead alerts,
  // developer verification, contact form, outreach) was being treated as a test and sent to the test inbox. The Workers
  // runtime only ever serves the live site; local dev and CI are plain Node.
  const onWorkers = typeof navigator !== 'undefined' && navigator.userAgent === 'Cloudflare-Workers'
  return process.env.VERCEL_ENV === 'production' || onWorkers
}

/** Decide whether this lead's alert may reach the real developer. */
export async function resolveLeadAlertRouting(payload: Payload, buyerEmail: string | null): Promise<LeadAlertRouting> {
  const settings = (await payload.findGlobal({ slug: 'lead-alert-settings', depth: 0, overrideAccess: true }).catch(() => null)) as AnyDoc | null
  const testInbox = process.env.LEAD_ALERTS_OVERRIDE_TO || text(settings?.testInbox) || process.env.LEAD_ALERTS_TEST_INBOX || DEFAULT_TEST_INBOX

  if (process.env.LEAD_ALERTS_OVERRIDE_TO) return { mode: 'test', reason: 'env-override', testInbox }
  if (!isProductionDeployment()) return { mode: 'test', reason: 'non-production', testInbox }
  if (settings?.mode === 'test') return { mode: 'test', reason: 'settings-test-mode', testInbox }

  const email = (buyerEmail ?? '').trim().toLowerCase()
  if (email) {
    const domain = email.split('@')[1] ?? ''
    if (TEST_EMAIL_DOMAINS.has(domain)) return { mode: 'test', reason: 'test-email', testInbox }
    const admins = await payload.find({ collection: 'users', where: { and: [{ email: { equals: email } }, { role: { equals: 'admin' } }] }, limit: 1, depth: 0, overrideAccess: true })
    if (admins.totalDocs > 0) return { mode: 'test', reason: 'admin-email', testInbox }
  }
  return { mode: 'live', reason: 'live' }
}

const SOURCE_LABEL: Record<string, string> = {
  request_info: 'New inquiry',
  brochure_request: 'Brochure request',
  whatsapp: 'New WhatsApp enquiry',
  manual: 'New lead',
}

function relId(value: unknown): string | number | undefined {
  if (value && typeof value === 'object' && 'id' in value) return (value as { id: string | number }).id
  return value as string | number | undefined
}

const text = (value: unknown): string => (typeof value === 'string' ? value.trim() : '')

/** Owner 2026-12-04: "they will need to register to see the leads". A developer with no linked account gets the alert with the buyer's phone and
 * email masked and a "Register and get Verified" button instead of the reply buttons. Not applied to an agency that handles the sale (it has no
 * developer account to register). LEAD_ALERTS_LOCK=false switches this off everywhere (kill switch). */
export const LOCKED_FROM = 'developers@lankanewhomes.com'
/** Owner 2027-01-02: "the leads from now, I want to run it for 2 weeks ... send it without blur". Until this time every developer gets the
 * full contact details; after it the register-to-see rule comes back by itself. */
export const LEADS_UNLOCKED_UNTIL = Date.parse('2027-01-17T05:00:00Z') // end of Sat 16 Jan 2027, Toronto time
export function leadsLockedFor(developerDoc: AnyDoc, viaAgency: boolean, now: number = Date.now()): boolean {
  if (process.env.LEAD_ALERTS_LOCK === 'false') return false
  if (now < LEADS_UNLOCKED_UNTIL) return false
  return !viaAgency && !relId(developerDoc.user)
}

/** The register link and the address to register with, for the locked alert and reminder. */
export function lockedLeadFor(serverURL: string, developerDoc: AnyDoc, registerEmail: string) {
  const utm = `utm_source=lead-alert&utm_medium=email&utm_campaign=locked-lead${text(developerDoc.slug) ? `&utm_content=${encodeURIComponent(text(developerDoc.slug))}` : ''}`
  return { registerUrl: `${serverURL}/developers/register?${utm}`, registerEmail: registerEmail || null }
}

// `req` matters when called from the Leads afterChange hook: the lead row is
// still inside that request's transaction, so the alert-log write below
// must ride the same request or it can't see the row (Postgres).
export async function sendLeadAlerts(payload: Payload, lead: LeadLike, opts: { req?: PayloadRequest; skipBuyer?: boolean } = {}): Promise<LeadAlertOutcome> {
  const routing = await resolveLeadAlertRouting(payload, text(lead.email) || null)
  const outcome: LeadAlertOutcome = { email: 'skipped', whatsapp: 'skipped', buyer: 'skipped', to: { email: null, whatsapp: null }, routing: routing.reason }

  const listing = await loadLeadListing(payload, lead)
  if (!listing) return { ...outcome, detail: 'lead has no listing' }
  const project = listing.doc
  const projectId = listing.id
  const developerId = relId(project.developer)
  const developerDoc = developerId ? ((await payload.findByID({ collection: 'developers', id: developerId, depth: 0, overrideAccess: true })) as unknown as AnyDoc | null) : null
  if (!developerDoc) return { ...outcome, detail: 'project has no developer' }

  // "Leads go to" (docs/lead-routing.md): an agency that handles the sale (e.g. Invoke) receives the enquiry instead of the
  // developer. Falls back to the developer when the setting is blank or the linked company has no contact email.
  const leadsTo = text(project.leadsTo)
  const companyCollection = leadsTo === 'Marketing company' ? 'marketing-companies' : leadsTo === 'Sales company' ? 'sales-companies' : null
  const companyId = relId(leadsTo === 'Marketing company' ? project.marketing_company : leadsTo === 'Sales company' ? project.sales_company : null)
  const companyDoc = companyCollection && companyId ? ((await payload.findByID({ collection: companyCollection, id: companyId, depth: 0, overrideAccess: true }).catch(() => null)) as unknown as AnyDoc | null) : null
  // Everything below reads "the developer" — that is the enquiry's recipient: the agency when routed, otherwise the developer.
  const developer = companyDoc && text(companyDoc.contact_email) ? companyDoc : developerDoc

  const alerts = (developer.lead_alerts as AnyDoc | undefined) ?? {}
  if (alerts.enabled === false) return { ...outcome, detail: 'alerts disabled for developer' }

  // Recipients.
  let alertEmail = text(alerts.email) || text(developer.contact_email)
  if (!alertEmail) {
    const userId = relId(developer.user)
    if (userId) {
      const user = (await payload.findByID({ collection: 'users', id: userId, depth: 0, overrideAccess: true }).catch(() => null)) as AnyDoc | null
      alertEmail = text(user?.email)
    }
  }
  const social = (developer.socialLinks as AnyDoc | undefined) ?? {}
  let alertWhatsApp = toWhatsAppNumber(text(alerts.whatsapp) || text(social.whatsapp))
  // Test routing: the developer's address is replaced by the test inbox and
  // WhatsApp is dropped (a WhatsApp override number is the one exception).
  if (routing.mode === 'test') {
    alertEmail = routing.testInbox
    alertWhatsApp = process.env.LEAD_ALERTS_OVERRIDE_WHATSAPP ? toWhatsAppNumber(process.env.LEAD_ALERTS_OVERRIDE_WHATSAPP) : null
  }
  // Copies of the alert email. Never in test mode. Owner rule (2026-10-13): every enquiry also reaches the developer, plus the
  // listing's own contact email when it differs ("for any listing always send developers, and if there is any other email for the
  // listing also send"), plus the developer's own "CC on lead alerts" addresses.
  const developerEmail = text((developerDoc.lead_alerts as AnyDoc | undefined)?.email) || text(developerDoc.contact_email)
  const listingEmail = text((project.contact as AnyDoc | undefined)?.email)
  // Team members who handle this listing (confirmed accounts only, so an unconfirmed address never receives buyer details).
  const teamEmails: string[] =
    routing.mode === 'test' || listing.kind === 'land'
      ? []
      : (
          await payload
            .find({ collection: 'team-members' as never, where: { and: [{ listings: { contains: projectId } }, { status: { equals: 'active' } }] } as never, limit: 50, depth: 0, overrideAccess: true })
            .catch(() => ({ docs: [] as AnyDoc[] }))
        ).docs.map((row) => text((row as AnyDoc).email))
  const ccEmails =
    routing.mode === 'test'
      ? []
      : Array.from(new Map(
          [developerEmail, listingEmail, ...teamEmails, ...(Array.isArray(alerts.cc) ? (alerts.cc as unknown[]) : []).map(text)]
            .map((address) => address.trim())
            .filter((address) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(address) && address.toLowerCase() !== alertEmail.toLowerCase())
            .map((address) => [address.toLowerCase(), address] as const),
        ).values())
  outcome.to = { email: alertEmail || null, whatsapp: alertWhatsApp }
  const subjectPrefix = routing.mode === 'test' ? `[TEST — not sent to ${text(developer.name) || 'the developer'}] ` : ''

  // Content shared by both channels.
  const projectName = text(project.name) || 'your project'
  const planName = text(lead.floor_plan) || null
  const sourceLabel = SOURCE_LABEL[text(lead.source)] ?? SOURCE_LABEL.request_info
  const buyerName = text(lead.name) || 'A buyer'
  const buyerPhone = text(lead.phone) || null
  const buyerEmail = text(lead.email) || null
  const preferred = text(lead.preferred_contact_method) || null
  const message = text(lead.message) || null
  const receivedAt = typeof lead.createdAt === 'string' ? new Date(lead.createdAt) : new Date()
  const serverURL = payload.config.serverURL || process.env.NEXT_PUBLIC_SITE_URL || 'https://www.lankanewhomes.com'
  const brochureRequest = text(lead.source) === 'brochure_request'
  const brochure = brochureRequest ? { requested: true, sent: Boolean(text(project.brochureUrl)) } : null
  const projectUrl = `${serverURL}${listing.basePath}/${text(project.slug)}`
  const dashboardPath = `collections/leads/${lead.id}`
  const dashboardUrl = `${serverURL}/cms/${dashboardPath}`
  // One-tap reply links: tapping marks the lead answered, then forwards
  // (src/lib/lead-reply-links.ts + /api/leads/reply).
  const replyLinks = {
    whatsapp: toWhatsAppNumber(buyerPhone) ? leadReplyUrl(serverURL, lead.id, 'whatsapp') : null,
    call: buyerPhone ? leadReplyUrl(serverURL, lead.id, 'call') : null,
    email: buyerEmail ? leadReplyUrl(serverURL, lead.id, 'email') : null,
  }
  // Developer not registered yet: the buyer's phone and email never leave this server in the alert (email or WhatsApp).
  const locked = leadsLockedFor(developerDoc, developer !== developerDoc) ? lockedLeadFor(serverURL, developerDoc, developerEmail || alertEmail) : null

  // Email.
  if (alertEmail) {
    try {
      await payload.sendEmail({
        to: alertEmail,
        ...(ccEmails.length ? { cc: ccEmails } : {}),
        // A locked alert asks the developer to register, so it comes from a mailbox we read and a reply reaches us (owner, 2026-12-04).
        from: locked ? LOCKED_FROM : process.env.EMAIL_FROM,
        ...(locked ? { replyTo: LOCKED_FROM } : {}),
        subject: `${subjectPrefix}${brochure && !brochure.sent ? 'Brochure requested, please send it' : sourceLabel}: ${planName ? `${planName} · ` : ''}${projectName} — ${buyerName}${buyerPhone && !locked ? ` (${buyerPhone})` : ''}`,
        html: renderLeadAlertEmailHTML({ projectName, planName, sourceLabel, buyerName, buyerPhone, buyerEmail, preferredContact: preferred, message, receivedAt, replyLinks, dashboardUrl, brochure, projectUrl, locked }),
        text: [
          `${sourceLabel}: ${planName ? `${planName} · ` : ''}${projectName}`,
          ...(brochure ? ['', brochure.sent ? `${buyerName} asked for the brochure. We emailed them the brochure we hold. Please follow up.` : `${buyerName} asked for the brochure. We do not have a brochure for this listing, so none was sent. Please send it to them directly.`] : []),
          '',
          `Name: ${buyerName}`,
          buyerPhone ? `Phone: ${locked ? maskPhone(buyerPhone) : buyerPhone}` : null,
          buyerEmail ? `Email: ${locked ? maskEmail(buyerEmail) : buyerEmail}` : null,
          preferred ? `Preferred contact: ${preferred}` : null,
          message ? `Message: ${message}` : null,
          `Listing: ${projectUrl}`,
          '',
          ...(locked
            ? [`Register and get Verified to see this lead${locked.registerEmail ? ` (register with ${locked.registerEmail})` : ''}: ${locked.registerUrl}`]
            : [`View in dashboard: ${dashboardUrl}`]),
        ].filter(Boolean).join('\n'),
      })
      outcome.email = 'sent'
      // Note the send on the lead straight away (2026-11-15). The full trail is written at the end of this function, but on Cloudflare the
      // request was sometimes cut off before reaching it, so the 10-minute sweep saw "no alert recorded" and emailed the developer again.
      await payload
        .update({ collection: 'leads', id: lead.id, data: { alert_summary: `Email sent → ${alertEmail}${routing.mode === 'test' ? ` (TEST: ${routing.reason})` : ''}${locked ? ' (locked: developer not registered)' : ''}` } as never, overrideAccess: true, context: { skipLeadHooks: true, skipSupabaseSync: true }, req: opts.req })
        .catch(() => undefined)
    } catch (error) {
      outcome.email = 'failed'
      payload.logger.error({ err: error, leadId: lead.id }, 'Lead alert email failed')
    }
  }

  // Owner notice (2026-10-18): a short "you got a lead" email for the LankaNewHomes owner, separate from the developer's alert. Live leads only.
  if (routing.mode !== 'test') {
    try {
      const notice = { buyerName, buyerPhone, buyerEmail, preferredContact: preferred, message, sourceLabel, projectName, planName, projectUrl, developerName: text(developer.name) || 'the developer', sentTo: [alertEmail, ...ccEmails].filter(Boolean), brochure, receivedAt, dashboardUrl }
      await payload.sendEmail({ to: process.env.LEAD_NOTICE_TO || 'developers@lankanewhomes.com', from: process.env.EMAIL_FROM, subject: leadNoticeSubject(notice), html: renderLeadNoticeHTML(notice) })
    } catch (error) {
      payload.logger.error({ err: error, leadId: lead.id }, 'Lead notice email failed')
    }
  }

  // WhatsApp (template message — see docs/design.md "Lead alerts").
  if (alertWhatsApp && isWhatsAppCloudConfigured()) {
    const result = await sendWhatsAppTemplate({
      to: alertWhatsApp,
      bodyParams: [
        planName ? `${planName} at ${projectName}` : projectName,
        buyerName,
        locked ? (buyerPhone ? maskPhone(buyerPhone) : buyerEmail ? maskEmail(buyerEmail) : '-') : (buyerPhone ?? buyerEmail ?? '-'),
        preferred ?? 'Any',
        message ?? buyerWhatsAppMessage(projectName, planName),
      ],
      buttonUrlSuffix: dashboardPath,
    })
    if (result.ok) {
      outcome.whatsapp = 'sent'
    } else {
      outcome.whatsapp = 'failed'
      payload.logger.error({ leadId: lead.id, error: result.error }, 'Lead alert WhatsApp failed')
    }
  }

  // The buyer's own copy: "your request was sent to <developer>", with the
  // developer's direct contacts. Always to the address the buyer typed —
  // test routing only concerns the developer's side. Brochure requests
  // already get the brochure email from /api/leads, so they skip this.
  const brochureHandledByRoute = text(lead.source) === 'brochure_request' && Boolean(text(project.brochureUrl))
  if (buyerEmail && !brochureHandledByRoute && !opts.skipBuyer) {
    const developerPhone = text(developer.contact_phone) || text((project.contact as AnyDoc | undefined)?.phone) || null
    const developerEmail = text(developer.contact_email) || text((project.contact as AnyDoc | undefined)?.email) || null
    try {
      await payload.sendEmail({
        to: buyerEmail,
        from: process.env.EMAIL_FROM,
        // A reply from the buyer goes straight to the developer.
        ...(developerEmail ? { replyTo: developerEmail } : {}),
        subject: `Your request about ${planName ? `${planName} at ` : ''}${projectName} was sent to ${text(developer.name) || 'the developer'}`,
        html: renderLeadConfirmationEmailHTML({
          buyerName,
          projectName,
          planName,
          projectUrl: `${serverURL}${listing.basePath}/${text(project.slug)}`,
          developerName: text(developer.name) || 'the developer',
          developerPhone,
          developerEmail,
          developerWhatsAppHref: whatsappChatHref(text(social.whatsapp), buyerWhatsAppMessage(projectName, planName)),
          preferredContact: preferred,
          buyerPhone,
          buyerEmail,
          message,
          enquiriesUrl: `${serverURL}/account/enquiries`,
        }),
        text: [
          `Hi ${buyerName},`,
          '',
          `Your request about ${planName ? `${planName} at ` : ''}${projectName} was sent to ${text(developer.name) || 'the developer'}.`,
          developerPhone ? `Phone: ${developerPhone}` : null,
          developerEmail ? `Email: ${developerEmail}` : null,
          '',
          `View the listing: ${serverURL}${listing.basePath}/${text(project.slug)}`,
          `Your enquiries: ${serverURL}/account/enquiries`,
        ].filter(Boolean).join('\n'),
      })
      outcome.buyer = 'sent'
    } catch (error) {
      outcome.buyer = 'failed'
      payload.logger.error({ err: error, leadId: lead.id }, 'Buyer confirmation email failed')
    }
  }

  // Leave a trail on the lead for the admin "Lead activity" page.
  const at = new Date().toISOString()
  const alertLog = [
    { channel: 'email', to: alertEmail ? `${alertEmail}${ccEmails.length ? ` (cc ${ccEmails.join(', ')})` : ''}` : '-', status: alertEmail ? outcome.email : 'skipped (no address)', routing: routing.reason, at },
    ...(alertWhatsApp ? [{ channel: 'whatsapp', to: alertWhatsApp, status: isWhatsAppCloudConfigured() ? outcome.whatsapp : 'skipped (API not configured)', routing: routing.reason, at }] : []),
    ...(buyerEmail ? [{ channel: 'buyer confirmation', to: buyerEmail, status: brochureHandledByRoute ? 'skipped (brochure email sent instead)' : outcome.buyer, routing: 'buyer', at }] : []),
  ]
  const summary = alertEmail
    ? `Email ${outcome.email} → ${alertEmail}${routing.mode === 'test' ? ` (TEST: ${routing.reason})` : ''}${locked ? ' (locked: developer not registered)' : ''}${alertWhatsApp && outcome.whatsapp === 'sent' ? ' · WhatsApp sent' : ''}`
    : 'No alert — developer has no email'
  try {
    await payload.update({
      collection: 'leads',
      id: lead.id,
      data: { alert_log: alertLog, alert_summary: summary } as never,
      overrideAccess: true,
      context: { skipLeadHooks: true, skipSupabaseSync: true },
      req: opts.req,
    })
  } catch (error) {
    payload.logger.error({ err: error, leadId: lead.id }, 'Could not record lead alert log')
  }

  payload.logger.info({ leadId: lead.id, routing: routing.reason, to: outcome.to.email, email: outcome.email, whatsapp: outcome.whatsapp, buyer: outcome.buyer }, 'Lead alert')
  return outcome
}

// Has the developer already been emailed about this lead? Looks in the email log (written the moment the mail provider accepts a message)
// for an alert sent since the lead came in whose subject carries this listing and buyer. The sweep asks this before sending, so a lead
// whose alert went out but was never noted on the lead is not emailed a second time. Reminder subjects never match ("Reminder: …").
export async function findSentLeadAlert(payload: Payload, lead: LeadLike): Promise<{ to: string } | null> {
  const listing = await loadLeadListing(payload, lead)
  if (!listing) return null
  const projectName = text(listing.doc.name) || 'your project'
  const buyerName = text(lead.name) || 'A buyer'
  const since = new Date((typeof lead.createdAt === 'string' ? new Date(lead.createdAt) : new Date()).getTime() - 60_000).toISOString()
  const found = await payload
    .find({ collection: 'email-log' as never, where: { and: [{ sentAt: { greater_than: since } }, { subject: { contains: `${projectName} — ${buyerName}` } }] } as never, sort: 'sentAt', limit: 1, depth: 0, overrideAccess: true })
    .catch(() => null)
  const row = found?.docs[0] as AnyDoc | undefined
  return row ? { to: text(row.toEmail) } : null
}
