import { emailFacts, emailHero, emailShell, esc } from './email-layout'

// A short note to the owner the moment a developer opens one of our emails (first open of each email only) or taps a reply button in a
// lead alert (owner, 2026-12-04: "send me a reminder when the developers opened a email or they clicked a reply button").
// Called from /e/<id>/open (src/app/(frontend)/e/[id]/open/route.ts) and /api/leads/reply. Never throws and never blocks the
// page or pixel it is called from. Not sent outside the live site. ACTIVITY_NOTICE=false switches it off.

export type ActivityNotice = {
  what: 'opened' | 'replied'
  developer: string
  /** Subject of the email that was opened. */
  subject?: string
  /** Where the email went. */
  sentTo?: string
  /** Replied: the buyer, the listing and the button (whatsapp, call or email). */
  buyer?: string
  listing?: string
  via?: string
  at: Date
}

const VIA: Record<string, string> = { whatsapp: 'Reply on WhatsApp', call: 'Call', email: 'Email' }

export const activityNoticeSubject = (n: ActivityNotice) =>
  n.what === 'opened' ? `${n.developer} opened your email` : `${n.developer} tapped ${VIA[n.via ?? ''] ?? 'a reply button'}${n.buyer ? ` for ${n.buyer}` : ''}`

export function renderActivityNoticeHTML(n: ActivityNotice): string {
  const when = n.at.toLocaleString('en-GB', { timeZone: 'Asia/Colombo', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })
  const body = [
    emailHero(n.what === 'opened' ? `${esc(n.developer)} opened your email.` : `${esc(n.developer)} replied to a lead.`, n.what === 'opened' ? 'First time they opened this email.' : 'They tapped a reply button in the lead alert, so the lead is now marked as contacted.'),
    emailFacts([
      ['Developer', esc(n.developer)],
      ['Email', n.subject ? esc(n.subject) : ''],
      ['Sent to', n.sentTo ? esc(n.sentTo) : ''],
      ['Button', n.what === 'replied' ? esc(VIA[n.via ?? ''] ?? n.via ?? '') : ''],
      ['Buyer', n.buyer ? esc(n.buyer) : ''],
      ['Listing', n.listing ? esc(n.listing) : ''],
      ['When', `${esc(when)} (Sri Lanka time)`],
    ]),
    `  <tr><td style="padding:14px 32px 26px;font-size:13px;line-height:1.6;color:#6b6a66;">Opens are approximate: Apple Mail can count an open before the person reads the email.</td></tr>`,
  ].join('\n')
  return emailShell({ preheader: activityNoticeSubject(n), title: activityNoticeSubject(n), body })
}

export async function sendActivityNotice(n: ActivityNotice): Promise<void> {
  try {
    if (process.env.ACTIVITY_NOTICE === 'false') return
    const { isProductionDeployment } = await import('./lead-alerts')
    if (!isProductionDeployment()) return
    const { sendMail } = await import('./mailer')
    await sendMail({
      to: process.env.ACTIVITY_NOTICE_TO || process.env.DAILY_DIGEST_EMAIL || 'lankanewhomes@gmail.com',
      from: 'no-reply@lankanewhomes.com',
      subject: activityNoticeSubject(n),
      html: renderActivityNoticeHTML(n),
    })
  } catch (error) {
    console.error('activity notice not sent:', error instanceof Error ? error.message : error)
  }
}
