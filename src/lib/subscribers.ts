import type { Payload } from 'payload'

// The one rule for who may get a newsletter or any marketing email (owner, 2026-11-18): only people whose status is "subscribed" in
// Contacts & subscribers (they ticked a box). "contact_only" (just wrote to us) and "unsubscribed" are never emailed. A send can also be
// limited to one choice (newsletter, news, listings, launches). Any future sender must get its recipients from here.
export type SubscriberRow = { email?: string | null; status?: string | null; interests?: string | null; phone?: string | null; whatsappOptInAt?: string | null }
// The email box's choices. A row that only ticked the WhatsApp box (interest "whatsapp") is never emailed (owner, 2026-12-27).
const EMAIL_INTERESTS = ['newsletter', 'news', 'listings', 'launches']

export function sendableRecipients(rows: SubscriberRow[], interest?: string): string[] {
  const seen = new Set<string>()
  for (const r of rows) {
    if (r.status !== 'subscribed' || !r.email) continue
    const mine = (r.interests ?? '').split(',').map((v) => v.trim()).filter(Boolean)
    // Older rows saved before the WhatsApp box have the email choices; a row with no choices recorded is still emailed as before.
    if (mine.length && !mine.some((v) => EMAIL_INTERESTS.includes(v))) continue
    if (interest && !mine.includes(interest)) continue
    seen.add(r.email.trim().toLowerCase())
  }
  return [...seen]
}

/** Loads the list from the database and applies the rule. `payload` is a Payload instance (getPayload). Used by the weekly newsletter (src/lib/newsletter-weekly.ts). */
export async function loadSendableRecipients(payload: Pick<Payload, 'find'>, interest?: string): Promise<string[]> {
  const rows: SubscriberRow[] = []
  for (let page = 1; ; page++) {
    const res = await payload.find({ collection: 'subscribers', where: { status: { equals: 'subscribed' } }, limit: 500, page, depth: 0, overrideAccess: true })
    rows.push(...res.docs.map((d) => ({ email: d.email, status: d.status, interests: d.interests, phone: d.phone, whatsappOptInAt: d.whatsappOptInAt })))
    if (!res.hasNextPage) break
  }
  return sendableRecipients(rows, interest)
}

/** Who may get the new-listings WhatsApp message: status subscribed, ticked the WhatsApp box (interest "whatsapp", date in whatsappOptInAt),
 *  and a phone number. Returns international digits (e.g. 94771234567), one per person. Nobody else is ever messaged on WhatsApp. */
export function whatsAppRecipients(rows: SubscriberRow[]): string[] {
  const seen = new Set<string>()
  for (const r of rows) {
    if (r.status !== 'subscribed' || !r.whatsappOptInAt) continue
    if (!(r.interests ?? '').split(',').map((v) => v.trim()).includes('whatsapp')) continue
    const digits = String(r.phone ?? '').replace(/\D/g, '')
    if (digits.length >= 8) seen.add(digits)
  }
  return [...seen]
}

export async function loadWhatsAppRecipients(payload: Pick<Payload, 'find'>): Promise<string[]> {
  const rows: SubscriberRow[] = []
  for (let page = 1; ; page++) {
    const res = await payload.find({ collection: 'subscribers', where: { status: { equals: 'subscribed' } }, limit: 500, page, depth: 0, overrideAccess: true })
    rows.push(...res.docs.map((d) => ({ email: d.email, status: d.status, interests: d.interests, phone: d.phone, whatsappOptInAt: d.whatsappOptInAt })))
    if (!res.hasNextPage) break
  }
  return whatsAppRecipients(rows)
}
