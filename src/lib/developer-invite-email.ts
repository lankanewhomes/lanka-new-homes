import { emailButton, emailHero, emailListingCard, emailNumbered, emailPanel, emailPara, emailShell, emailSignoff, verifiedPill } from './email-layout'
// "Your page is live: register and get Verified" email for developers (owner, 2026-10-05). Pure rendering only:
// nothing here sends mail. scripts/generate-developer-invite-emails.ts builds one per developer into local files.
export type DeveloperInviteInput = {
  name: string
  slug: string
  projects: string[]
  lands: string[]
  phone?: string | null
  email?: string | null
  address?: string | null
  website?: string | null
  /** true when the email on file is on the company's own domain (or an approved extra one): registering with it links and verifies automatically. */
  autoVerify?: boolean
  /** The company-domain address to register with, when it differs from the contact email we show (e.g. a developer's head-office mailbox). */
  verifyEmail?: string | null
  /** The address buyer enquiries from the site go to, when it is the developer's own (not routed to an agency). */
  leadsEmail?: string | null
  /** Details we still need per listing (from the CMS to-do list), shown as "We are missing some details". */
  missing?: { listing: string; items: string[] }[]
  /** The company's live listings as cards (name, city / price line, link, photo). Without it the names are listed in a box. */
  listings?: { name: string; meta?: string; href: string; image?: string }[]
  /** Buyer enquiries already sent to them (owner, 2026-12-28: "add the leads info but blurred"). Only the date, listing and how
   *  the buyer asked are real; the buyer's name and number are never put in the email, a blurred placeholder stands in. */
  leads?: { date: string; listing: string; how: string }[]
  /** Leave out the "View your page" button (e.g. a brand whose listings sit under another company's page). */
  noPageButton?: boolean
  siteUrl?: string
}

const esc = (v: string) => v.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

export function developerInviteSubject(name: string): string {
  return `Your ${name} page on LankaNewHomes: register and get Verified`
}

export function renderDeveloperInviteHTML(input: DeveloperInviteInput): string {
  const site = input.siteUrl ?? 'https://www.lankanewhomes.com'
  const listed: string[] = []
  if (input.projects.length) listed.push(`${input.projects.length} project${input.projects.length === 1 ? '' : 's'}: ${input.projects.map(esc).join(', ')}`)
  if (input.lands.length) listed.push(`${input.lands.length} land listing${input.lands.length === 1 ? '' : 's'}: ${input.lands.map(esc).join(', ')}`)
  const contact: string[] = []
  if (input.phone) contact.push(`Phone: ${esc(input.phone)}`)
  if (input.email) contact.push(`Email: ${esc(input.email)}`)
  if (input.address) contact.push(`Address: ${esc(input.address)}`)
  if (input.website) contact.push(`Website: ${esc(input.website.replace(/^https?:\/\//, '').replace(/\/$/, ''))}`)
  const box = (title: string, lines: string[], footer = '') => lines.length || footer
    ? emailPanel({ heading: title, bodyHtml: lines.map((l) => `&bull; ${l}`).join('<br>') + (footer ? `<div style="margin-top:10px;color:#6b6a66;">${footer}</div>` : '') })
    : ''
  const missingLines = (input.missing ?? []).filter((m) => m.items.length).map((m) => `<strong>${esc(m.listing)}</strong>: ${m.items.map(esc).join('; ')}`)
  const verifyEmail = input.verifyEmail ? esc(input.verifyEmail) : input.email ? esc(input.email) : 'an email on your company website domain'
  // Tagged so a click shows up in Google Analytics as source "developer-invite" (content = the developer's slug).
  const utm = `utm_source=developer-invite&utm_medium=email&utm_campaign=verify-developer&utm_content=${encodeURIComponent(input.slug)}`
  const steps = input.autoVerify
    ? [
        { title: 'Register', body: `Register your developer account with ${verifyEmail}.` },
        { title: 'Confirm', body: 'Open the confirmation email we send to that address and confirm it.' },
        { title: 'Log in once', body: 'Your account links to this page and the Verified Developer badge turns on automatically.' },
      ]
    : [
        { title: 'Register', body: 'Register your developer account.' },
        { title: 'Reply to this email', body: `We link it to your ${esc(input.name)} page.` },
        { title: 'Add your company email', body: 'In your company profile, open "Verified Developer" and enter an email on your company website domain.' },
        { title: 'Confirm', body: 'Open the link we send you and press Confirm. Your page then shows the Verified Developer badge.' },
      ]
  // Sections (owner, 2026-12-10: "redesign the test email, make it better, have it into sections"): your listings, your enquiries, get Verified, details we still need.
  // Section heading as in the Branding artifact: 24px grey title with a one-line subtitle under it, on the section's own tinted, ruled background.
  const plainHead = (t: string) => `  <tr><td style="padding:30px 32px 6px;font-size:20px;font-weight:700;line-height:1.3;color:#1c1c20;">${t}</td></tr>`
  const head = (t: string, sub: string) => `  <tr><td style="padding:34px 32px 14px;font-family:'Avenir Next',Avenir,-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;"><div style="font-size:24px;line-height:1.25;color:#5f6876;">${t}</div><div style="margin:6px 0 0;font-size:14px;line-height:1.5;color:#5f6876;">${sub}</div></td></tr>`
  // Only the Get Verified section sits on a light background (owner, 2026-12-10: "do it like [TEST 3, sections] ... only this section needs a light color bg"); the others stay on white.
  const grid = (rgb: string, alpha: number, step: number) => `background-image:repeating-linear-gradient(0deg,rgba(${rgb},0) 0px,rgba(${rgb},0) ${step - 1}px,rgba(${rgb},${alpha}) ${step - 1}px,rgba(${rgb},${alpha}) ${step}px),repeating-linear-gradient(90deg,rgba(${rgb},0) 0px,rgba(${rgb},0) ${step - 1}px,rgba(${rgb},${alpha}) ${step - 1}px,rgba(${rgb},${alpha}) ${step}px);`
  const band = (bg: string, lines: string, rows: string[]) => (rows.length ? [`  <tr><td bgcolor="${bg}" style="background-color:${bg};${lines}padding:0 0 22px;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0">${rows.join('\n')}</table></td></tr>\n  <tr><td style="height:12px;font-size:0;line-height:0;">&nbsp;</td></tr>`] : [])
  const listingsSection = input.listings?.length
    ? [plainHead('Your listings on LankaNewHomes'), ...input.listings.map((l) => emailListingCard({ name: esc(l.name), meta: l.meta ? esc(l.meta) : undefined, href: l.href, image: l.image, imageAlt: l.name, cta: 'View listing' }))]
    : listed.length ? [plainHead('Your listings on LankaNewHomes'), box('What we have listed for you', listed)] : []
  const enquiriesSection = input.leadsEmail
    ? [plainHead('Your enquiries'), emailPanel({ heading: 'Buyer enquiries go to your inbox', bodyHtml: `When a buyer fills in the form on one of your listings, the enquiry goes to <strong style="color:#1c1c20;">${esc(input.leadsEmail)}</strong>. Register below to see each buyer's phone number and email in your dashboard.` })]
    : []
  // Blurred stand-ins: the real name/number is never in the HTML (view-source would show it). text-shadow blurs where supported; elsewhere it reads as dots.
  const blur = (t: string) => `<span style="color:transparent;text-shadow:0 0 7px rgba(28,28,32,0.55);letter-spacing:1px;">${t}</span>`
  const leadRows = (input.leads ?? []).map((l, i) => `<tr><td style="padding:8px 0;border-top:1px solid #ececea;font-size:13px;color:#6b6a66;white-space:nowrap;vertical-align:top;">${esc(l.date)}</td><td style="padding:8px 10px;border-top:1px solid #ececea;font-size:14px;color:#1c1c20;vertical-align:top;"><strong>${esc(l.listing)}</strong><br>${blur(['Nimal Perera', 'Kasun Silva', 'Dilani Fernando', 'Ruwan Jayasinghe'][i % 4])} &middot; ${blur('+94 77 123 4567')}</td><td style="padding:8px 0;border-top:1px solid #ececea;font-size:13px;color:#6b6a66;text-align:right;vertical-align:top;">${esc(l.how)}</td></tr>`).join('')
  const leadsSection = input.leads?.length
    ? [plainHead(`${input.leads.length} buyer enquir${input.leads.length === 1 ? 'y' : 'ies'} for your listings`), emailPanel({ heading: 'Buyers who asked about your listings', bodyHtml: `<table role="presentation" width="100%" cellpadding="0" cellspacing="0">${leadRows}</table><div style="margin-top:12px;color:#6b6a66;">Register below to see each buyer's name, phone number and email, and reply to them from your dashboard.</div>`, tint: '#fdeaec', rule: '#c0392b' })]
    : []
  const contactSection = contact.length > (input.email ? 1 : 0) ? [box('Contact details we show', contact, `Something wrong? Reply to this email or write to <a href="mailto:developers@lankanewhomes.com" style="color:#1c1c20;">developers@lankanewhomes.com</a>.`)] : []
  const missingSection = missingLines.length ? [plainHead('A few details we still need'), box('', missingLines, 'Reply to this email with whatever you can and we will update your listings straight away.')] : []
  const body = [
    emailHero(`Your ${esc(input.name)} page is live.`, 'Register to see your leads and get the Verified Developer badge.'),
    emailPara(`Hello ${esc(input.name)} team, we created a free developer page for your company so buyers can find your projects.`),
    emailPara('LankaNewHomes is a free website where buyers in Sri Lanka and abroad browse new homes, apartments and land, with real prices, floor plans and photos, and send enquiries straight to developers.', true),
    input.noPageButton ? '' : emailButton('View your page', `${site}/developers/${input.slug}?${utm}`, undefined, { bg: '#1c1c20', fg: '#ffffff' }),
    // Enquiries before the listings (owner, 2026-12-28: "have the enquiries before showing the listings").
    ...(leadsSection.length ? leadsSection : enquiriesSection),
    ...listingsSection,
    ...contactSection,
    ...[head('Get Verified (free)', 'Register to see your leads and show the Verified Developer badge on your page and every listing.'), `  <tr><td style="padding:0 32px 6px;">${verifiedPill()}</td></tr>`, emailNumbered(steps), emailButton('Register my developer account', `${site}/developers/register?${utm}`), emailPara('Buyers see that your company identity is confirmed, and you can edit your listings and see enquiries and views.', true)],
    ...missingSection,
    emailPara(`Any issue with your listings? Email us at <a href="mailto:developers@lankanewhomes.com" style="color:#1c1c20;">developers@lankanewhomes.com</a> and we will fix it.`),
    emailSignoff(),
  ].join('\n')
  return emailShell({ preheader: `Your ${input.name} page is live on LankaNewHomes. Register and get Verified.`, title: developerInviteSubject(input.name), body, footerPill: true })
}
