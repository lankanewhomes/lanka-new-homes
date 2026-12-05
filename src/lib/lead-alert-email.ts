import { WHATSAPP_BUTTON, emailButton, emailButtonRow, emailFacts, emailHero, emailPanel, emailShell, esc } from './email-layout'

// The instant "new lead" alert sent to a developer. Restyled 2026-10-18 (owner: "let's be consistent with the design of the emails") to the
// shared email layout (src/lib/email-layout.ts): dark logo header with the orange rule, the buyer's details in a card, one-tap reply buttons
// (WhatsApp in green, Call and Email in dark), and the dashboard link. Content and reply links are unchanged.

export type LeadAlertEmailInput = {
  projectName: string
  planName?: string | null
  sourceLabel: string
  buyerName: string
  buyerPhone?: string | null
  buyerEmail?: string | null
  preferredContact?: string | null
  message?: string | null
  receivedAt: Date
  /** Set for a brochure request: whether we had a brochure to email the buyer. Drives the banner and the plain-language line. */
  brochure?: { requested: boolean; sent: boolean } | null
  projectUrl?: string | null
  /** Signed one-tap links (src/lib/lead-reply-links.ts): tapping one marks the lead answered and forwards to WhatsApp / the dialer / mail.
   * Null when the buyer left no number / address for that channel. */
  replyLinks: { whatsapp: string | null; call: string | null; email: string | null }
  dashboardUrl: string
  /** Locked version (owner, 2026-12-04: "blur out the numbers ... they have to register"): for a developer who has not registered yet.
   * The buyer's phone and email are masked here, in the HTML itself, so the real values are never in the email; the reply buttons are
   * replaced by one "Register to see this lead" button. Unset = the normal alert. */
  locked?: { registerUrl: string; /** The address the developer must register with so the account links to their page and Verified turns on (their own contact email). */ registerEmail?: string | null } | null
}

/** "+94 77 123 4567" -> "+94 77 ••• ••••" (keeps only the country code and the first two digits). */
export function maskPhone(v: string): string {
  const plus = v.trim().startsWith('+')
  return `${plus ? '+' : ''}${v.replace(/\D/g, '').slice(0, plus ? 4 : 2)} ••• ••••`
}
/** "kasun.perera@gmail.com" -> "k•••••@•••••.com" (first letter and the ending only). */
export function maskEmail(v: string): string {
  const [local = '', domain = ''] = v.split('@')
  return `${local.slice(0, 1)}•••••@•••••.${domain.split('.').pop() ?? 'com'}`
}
export const blurred = (text: string) => `<span style="display:inline-block;padding:1px 10px;background:#ecebe6;color:#9a9893;border-radius:3px;letter-spacing:1px;">${esc(text)}</span>`

const INK = '#1c1c20'

export type LockedLead = NonNullable<LeadAlertEmailInput['locked']>

/** The "Register and get Verified" box and button shown instead of the reply buttons (also used by the reminder email). */
export function lockedLeadRows(locked: LockedLead): string {
  return [
    emailPanel({
      heading: 'Register and get Verified to see this lead',
      pill: true,
      bodyHtml: `Register your free developer account${locked.registerEmail ? ' with this email address:' : '.'}${locked.registerEmail ? `<div style="margin:8px 0;font-size:17px;font-weight:700;color:${INK};">${esc(locked.registerEmail)}</div>` : ''}We then link the account to your page, turn on your Verified Developer badge and show you the buyer's phone number and email. It is free and takes about two minutes.`,
    }),
    emailButton('Register to get your leads', locked.registerUrl),
    `  <tr><td align="center" style="padding:0 32px 4px;font-size:12px;color:#6b6a66;">Questions? Just reply to this email and our team will help.</td></tr>`,
  ].join('\n')
}

export function renderLeadAlertEmailHTML(input: LeadAlertEmailInput): string {
  const what = input.planName ? `${esc(input.planName)} · ${esc(input.projectName)}` : esc(input.projectName)
  const { replyLinks, locked } = input
  const when = input.receivedAt.toLocaleString('en-GB', { timeZone: 'Asia/Colombo', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })
  const asked = input.brochure?.requested
    ? input.brochure.sent
      ? `${esc(input.buyerName)} asked for the <strong>brochure</strong> of ${what}. We emailed them the brochure we hold on LankaNewHomes. Please follow up with them.`
      : `${esc(input.buyerName)} asked for the <strong>brochure</strong> of ${what}. <strong>We do not have a brochure for this listing, so none was sent.</strong> Please send it to them directly using the details below.`
    : ''
  const buttons = locked ? [] : [
    replyLinks.whatsapp ? { label: 'Reply on WhatsApp', href: replyLinks.whatsapp, ...WHATSAPP_BUTTON } : null,
    replyLinks.call ? { label: 'Call', href: replyLinks.call, bg: INK, fg: '#ffffff' } : null,
    replyLinks.email ? { label: 'Email', href: replyLinks.email, bg: INK, fg: '#ffffff' } : null,
  ].filter((b): b is { label: string; href: string; bg: string; fg: string } => b !== null)
  const facts: [string, string][] = [
    ['Requested', input.brochure?.requested ? 'The brochure' : ''],
    ['Name', esc(input.buyerName)],
    ['Phone', input.buyerPhone && locked ? blurred(maskPhone(input.buyerPhone)) : input.buyerPhone ? (replyLinks.call ? `<a href="${esc(replyLinks.call)}" style="color:${INK};">${esc(input.buyerPhone)}</a>` : esc(input.buyerPhone)) : ''],
    ['Email', input.buyerEmail && locked ? blurred(maskEmail(input.buyerEmail)) : input.buyerEmail ? (replyLinks.email ? `<a href="${esc(replyLinks.email)}" style="color:${INK};">${esc(input.buyerEmail)}</a>` : esc(input.buyerEmail)) : ''],
    ['Prefers', input.preferredContact ? esc(input.preferredContact) : ''],
    ['Floor plan', input.planName ? esc(input.planName) : ''],
    ['Listing', input.projectUrl ? `<a href="${esc(input.projectUrl)}" style="color:${INK};">${esc(input.projectUrl.replace(/^https?:\/\//, ''))}</a>` : ''],
    ['Message', input.message ? `“${esc(input.message).replace(/\n/g, '<br>')}”` : ''],
    ['Received', `${esc(when)} (Sri Lanka time)`],
  ]
  const body = [
    emailHero(`You have a new lead.`, `${esc(input.sourceLabel)} on ${what}`),
    asked ? emailPanel({ heading: input.brochure?.sent ? 'Brochure requested' : 'Brochure requested: please send it', bodyHtml: asked, tint: '#fff7ed' }) : '',
    emailFacts(facts),
    locked ? lockedLeadRows(locked) : '',
    !locked && buttons.length ? emailButtonRow(buttons) : '',
    !locked && buttons.length ? `  <tr><td align="center" style="padding:0 32px 4px;font-size:12px;color:#6b6a66;">Tapping a reply button marks this lead as contacted for you.</td></tr>` : '',
    locked ? '' : `  <tr><td align="center" style="padding:14px 32px 6px;"><a href="${esc(input.dashboardUrl)}" style="font-size:14px;font-weight:700;color:${INK};text-decoration:underline;">Open this lead in your dashboard</a></td></tr>`,
    `  <tr><td style="padding:14px 32px 26px;font-size:13px;line-height:1.6;color:#6b6a66;">Buyers usually go with the first developer who answers. Your reply time shows on your LankaNewHomes profile.</td></tr>`,
  ].filter(Boolean).join('\n')
  return emailShell({ preheader: locked ? `${input.buyerName} asked about ${input.projectName}. Register and get Verified to see their contact details.` : `${input.buyerName} asked about ${input.projectName}${input.buyerPhone ? `: ${input.buyerPhone}` : ''}.`, title: `New lead: ${input.projectName}`, body })
}
