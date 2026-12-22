import { emailButton, emailCompactList, emailHero, emailPanel, emailSectionLabel, emailShell, emailSignoff, esc, lightOnDark, verifiedPill } from './email-layout'
import { blurred } from './lead-alert-email'

// Sender (owner, 2026-11-22): send from developers@lankanewhomes.com, not no-reply@, because the email invites replies.
// Weekly report for a developer: how their listings did on LankaNewHomes in the last 7 days (owner, 2026-11-22: "weekly report email i want to
// send it to developers"). Same shell as every other email (emailShell, the lead-notice look). Never contains a buyer's phone or email. Since 2026-12-07 it lists the week's leads (name, country, listing, how); a developer without an account sees the contact masked and is asked to register (leadsSection below).
// Views and enquiries come from project_views and leads. Since 2026-12-22 the "engagement" part (people, actions, sources, cities) comes
// from the Payload analytics list, which does hold clicks, saves and brochure downloads; an action with 0 this week is not shown. No automatic schedule yet: render with scripts/preview-developer-weekly-report-email.ts, send by hand with scripts/send-developer-weekly-reports.ts.

export type WeeklyReportListing = { name: string; url: string; views: number; enquiries: number; /** Land plots are counted too (owner, 2026-11-22) and get a small green "Land" tag. */ kind?: 'project' | 'land' }

/** One enquiry of the week (owner, 2026-12-07: "mention if got any leads, include that also, they need to register to see the leads").
 *  Everything is already formatted. The buyer's phone and email are never in here: `contact` is the masked phone or email, and only for a
 *  developer without an account. */
export type WeeklyReportLead = { name: string; country: string; day: string; listing: string; how: string; contact: string; status: string; /** Sent before this week and still marked New (owner, 2026-12-22: "make sure you list all the leads"). */ earlier?: boolean }

export type WeeklyEngagement = {
  visitors: number
  previousVisitors: number
  /** Only the actions that happened this week, most first. */
  actions: { label: string; value: number }[]
  /** Share of this week's page views per source, most first. */
  sources: { label: string; value: number; percent: number }[]
  /** Top cities by page views. */
  cities: { label: string; value: number }[]
  /** Share of page views on a phone (0-100), or null with no views. */
  mobilePercent: number | null
}

export type DeveloperWeeklyReportInput = {
  developerName: string
  developerSlug: string
  /** A developer account is linked to this company. Without one there is no dashboard to open, so the buttons point to the public page and to Register. */
  hasAccount: boolean
  /** The company already shows the Verified Developer badge. When false, a "Get verified" section is added at the bottom (owner, 2026-11-22). */
  verified: boolean
  /** First and last day covered, both inclusive. */
  from: Date
  to: Date
  views: number
  previousViews: number
  enquiries: number
  previousEnquiries: number
  /** Enquiries still marked New (no reply recorded), all time. */
  waitingForReply: number
  listings: WeeklyReportListing[]
  /** This week's enquiries, then older ones still waiting for a reply, newest first. All are listed (owner, 2026-12-22). Empty or unset = no leads section. */
  leads?: WeeklyReportLead[]
  /** The developer has no account yet, so the leads list shows names but masks the contact details and asks them to register (same rule as the instant lead alert, lead-alerts.ts leadsLockedFor). */
  leadsLocked?: boolean
  /** The address to register with so the account links to this company (their contact email). */
  registerEmail?: string | null
  /** Paid Featured placements this week (times shown, clicks, leads), one row per placement. The section is left out when empty (owner, 2026-11-22: "if there is featured data also include that"). */
  featured?: { label: string; impressions: number; clicks: number; leads: number }[]
  /** Set when the developer's Featured package is a free trial, not paid: the section says so and gives the trial dates (owner, 2026-11-22, Maison Ceylon). */
  featuredTrial?: { from: Date; to: Date } | null
  /** More of what we track (owner, 2026-12-22: "how many views, page views etc, leads"): people (unique visitors), what they did on the
   *  listing pages (floor plans, WhatsApp, phone, saves...), how they found the listings and where they were. From the Payload analytics
   *  list (no bots, no duplicates). Left out when unset. */
  engagement?: WeeklyEngagement
  dashboardUrl: string
  siteUrl?: string
}

const INK = '#1c1c20'
const MUTED = '#6b6a66'
const LINE = '#e4e2db'
const GREEN = '#1a7f4b'
const RED = '#b3261e'

const day = (d: Date, withYear = false) => d.toLocaleDateString('en-GB', { timeZone: 'Asia/Colombo', day: 'numeric', month: 'short', ...(withYear ? { year: 'numeric' } : {}) })
const n = (v: number) => v.toLocaleString('en-US')

export const weeklyReportRange = (i: Pick<DeveloperWeeklyReportInput, 'from' | 'to'>) => `${day(i.from)} to ${day(i.to, true)}`

export function developerWeeklyReportSubject(i: DeveloperWeeklyReportInput): string {
  return `Your week on LankaNewHomes: ${n(i.views)} ${i.views === 1 ? 'view' : 'views'}, ${n(i.enquiries)} ${i.enquiries === 1 ? 'enquiry' : 'enquiries'} (${weeklyReportRange(i)})`
}

/** "+12% vs last week" in green, a drop in red, and plain grey words when there is nothing to compare with. */
function change(now: number, before: number): string {
  if (before === 0) return `<span style="color:${MUTED};">${now === 0 ? 'Same as last week' : 'New this week'}</span>`
  const pct = Math.round(((now - before) / before) * 100)
  if (pct === 0) return `<span style="color:${MUTED};">Same as last week</span>`
  return `<span style="color:${pct > 0 ? GREEN : RED};font-weight:700;">${pct > 0 ? '&#9650; +' : '&#9660; '}${pct}%</span> <span style="color:${MUTED};">vs last week</span>`
}

function tiles(items: { label: string; value: number; before: number }[]): string {
  const cells = items.map((t, idx) => `<td width="${Math.floor(100 / items.length)}%" valign="top" style="padding:16px 12px;background:#faf7f2;border:1px solid ${LINE};${idx ? 'border-left:0;' : ''}text-align:center;">
        <div style="font-size:30px;line-height:1.1;font-weight:700;color:${INK};">${n(t.value)}</div>
        <div style="margin:6px 0 6px;font-size:12px;font-weight:700;letter-spacing:0.06em;text-transform:uppercase;color:${INK};">${t.label}</div>
        <div style="font-size:12px;line-height:1.4;">${change(t.value, t.before)}</div>
      </td>`).join('')
  return `  <tr><td style="padding:18px 32px 6px;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-top:4px solid #f47b36;"><tr>${cells}</tr></table></td></tr>`
}

function listingTable(listings: WeeklyReportListing[]): string {
  const th = `padding:9px 12px;font-size:11px;font-weight:700;letter-spacing:0.06em;text-transform:uppercase;color:${MUTED};background:#faf7f2;border-bottom:1px solid ${LINE};`
  const td = `padding:11px 12px;font-size:14px;color:${INK};border-bottom:1px solid ${LINE};`
  const rows = listings.map((l) => `<tr><td style="${td}"><a href="${esc(l.url)}" style="color:${INK};font-weight:700;text-decoration:underline;">${esc(l.name)}</a>${l.kind === 'land' ? ` <span style="display:inline-block;background:#e8ede2;color:#3D5A35;font-size:10px;font-weight:700;letter-spacing:0.06em;text-transform:uppercase;padding:2px 6px;vertical-align:middle;">Land</span>` : ''}</td><td align="right" style="${td}">${n(l.views)}</td><td align="right" style="${td}">${n(l.enquiries)}</td></tr>`).join('')
  return `  <tr><td style="padding:0 32px 6px;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border:1px solid ${LINE};border-bottom:0;"><tr><th align="left" style="${th}">Listing</th><th align="right" style="${th}">Views</th><th align="right" style="${th}">Enquiries</th></tr>${rows}</table></td></tr>`
}

/** "Your leads this week": who asked, from which country, about which listing and how (request form, brochure, WhatsApp). A developer with
 *  no account sees the contact column masked, then a Register box and button; a registered developer sees each lead's status and a button
 *  to open them. The buyer's real phone and email are never in this email either way. */
function leadsSection(i: DeveloperWeeklyReportInput, site: string, utm: string): string {
  const leads = i.leads ?? []
  if (!leads.length) return ''
  const locked = Boolean(i.leadsLocked)
  const shown = leads
  const th = `padding:9px 12px;font-size:11px;font-weight:700;letter-spacing:0.06em;text-transform:uppercase;color:${MUTED};background:#faf7f2;border-bottom:1px solid ${LINE};`
  const td = `padding:11px 12px;font-size:14px;line-height:1.4;color:${INK};border-bottom:1px solid ${LINE};vertical-align:top;`
  const sub = `font-size:12px;color:${MUTED};`
  const rows = shown.map((l) => `<tr><td style="${td}"><strong>${esc(l.name)}</strong><div style="${sub}">${esc(l.country)} &middot; ${esc(l.day)}${l.earlier ? ` &middot; <span style="color:#c0392b;font-weight:700;">Still waiting</span>` : ''}</div></td><td style="${td}">${esc(l.listing)}<div style="${sub}">${esc(l.how)}</div></td><td style="${td}">${locked ? blurred(l.contact || 'Contact hidden') : esc(l.status)}</td></tr>`).join('')
  const count = leads.length
  const older = leads.filter((l) => l.earlier).length
  const fresh = count - older
  const said = [fresh ? `${fresh === 1 ? 'A buyer' : `${n(fresh)} buyers`} asked about your listings this week.` : '', older ? `${n(older)} earlier ${older === 1 ? 'buyer is' : 'buyers are'} still waiting for a reply.` : ''].filter(Boolean).join(' ')
  const lead = locked
    ? `  <tr><td style="padding:4px 32px 10px;font-size:14px;line-height:1.6;color:${MUTED};">${said} You can see who and about what below. <strong style="color:${INK};">Register to see their phone number and email.</strong></td></tr>`
    : `  <tr><td style="padding:4px 32px 10px;font-size:14px;line-height:1.6;color:${MUTED};">${said} Their phone numbers and emails are in your dashboard.</td></tr>`
  const table = `  <tr><td style="padding:0 32px 6px;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border:1px solid ${LINE};border-bottom:0;"><tr><th align="left" style="${th}">Buyer</th><th align="left" style="${th}">Asked about</th><th align="left" style="${th}">${locked ? 'Contact' : 'Status'}</th></tr>${rows}</table></td></tr>`
  const action = locked
    ? [
        emailPanel({
          heading: `Register to see ${count === 1 ? 'this lead' : 'your leads'}`,
          pill: true,
          bodyHtml: `Register your free developer account${i.registerEmail ? ' with this email address:' : '.'}${i.registerEmail ? `<div style="margin:8px 0;font-size:17px;font-weight:700;color:${INK};">${esc(i.registerEmail)}</div>` : ' '}We then link the account to your page, turn on your Verified Developer badge and show you the buyer's phone number and email. It is free and takes about two minutes.`,
        }),
        emailButton('Register to see my leads', `${site}/developers/register?${utm}`, { label: 'Already registered? Log in', href: `${site}/developers/login?${utm}` }),
      ].join('\n')
    : emailButton('Open my leads', `${site}/dashboard/leads?${utm}`)
  return [emailSectionLabel(older ? (count === 1 ? 'Your lead' : 'Your leads') : count === 1 ? 'Your lead this week' : 'Your leads this week'), lead, table, action].filter(Boolean).join('\n')
}

/** "What buyers did", "How buyers found you" and "Where they were": three small tables under the listing table. Each is left out when empty. */
function engagementSection(i: DeveloperWeeklyReportInput): string {
  const e = i.engagement
  if (!e) return ''
  const th = `padding:9px 12px;font-size:11px;font-weight:700;letter-spacing:0.06em;text-transform:uppercase;color:${MUTED};background:#faf7f2;border-bottom:1px solid ${LINE};`
  const td = `padding:10px 12px;font-size:14px;color:${INK};border-bottom:1px solid ${LINE};`
  const table = (head: [string, string], rows: [string, string][]) => `  <tr><td style="padding:0 32px 6px;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border:1px solid ${LINE};border-bottom:0;"><tr><th align="left" style="${th}">${head[0]}</th><th align="right" style="${th}">${head[1]}</th></tr>${rows.map(([a, b]) => `<tr><td style="${td}">${a}</td><td align="right" style="${td}font-weight:700;">${b}</td></tr>`).join('')}</table></td></tr>`
  const out: string[] = []
  if (e.actions.length) out.push(emailSectionLabel('What buyers did on your listings'), table(['Action', 'Times'], e.actions.map((a) => [esc(a.label), n(a.value)])))
  if (e.sources.length) out.push(emailSectionLabel('How buyers found your listings'), table(['Came from', 'Share of views'], e.sources.map((s) => [esc(s.label), `${s.percent}%`])))
  if (e.cities.length) {
    out.push(emailSectionLabel('Where buyers were'), table(['City', 'Views'], e.cities.map((c) => [esc(c.label), n(c.value)])))
    if (e.mobilePercent !== null) out.push(`  <tr><td style="padding:4px 32px 0;font-size:12px;color:${MUTED};">${e.mobilePercent}% of views were on a phone, ${100 - e.mobilePercent}% on a computer or tablet.</td></tr>`)
  }
  return out.join('\n')
}

/** Bottom section for companies without the badge: the steps to get Verified, and one button. Same steps as the invite email (developer-invite-email.ts). */
function getVerified(i: DeveloperWeeklyReportInput, site: string, utm: string): string {
  if (i.verified) return ''
  const steps = i.hasAccount
    ? [
        { title: 'Open your company profile', body: 'Log in and open "Verified Developer".' },
        { title: 'Add your company email', body: 'Enter an email on your company website domain.' },
        { title: 'Confirm', body: 'Open the link we send you and press Confirm. Your page then shows the badge.' },
      ]
    : [
        { title: 'Register', body: 'Create your free developer account.' },
        { title: 'Add your company email', body: 'In your company profile, open "Verified Developer" and enter an email on your company website domain.' },
        { title: 'Confirm', body: 'Open the link we send you and press Confirm. Your page then shows the badge.' },
      ]
  return [
    `  <tr><td style="padding:30px 32px 0;"><div style="border-top:1px solid ${LINE};padding-top:26px;">${verifiedPill()}</div></td></tr>`,
    `  <tr><td style="padding:12px 32px 2px;font-size:21px;font-weight:700;line-height:1.3;color:${INK};">${i.hasAccount ? 'Get the Verified Developer badge. It is free.' : 'Not registered yet? Get verified. It is free.'}</td></tr>`,
    `  <tr><td style="padding:6px 32px 4px;font-size:14px;line-height:1.6;color:${MUTED};">Buyers see that your company identity is confirmed${i.hasAccount ? '.' : ', and you can edit your listings and see your enquiries and views in one place.'}</td></tr>`,
    emailCompactList(steps),
    i.hasAccount ? emailButton('Get verified', `${i.dashboardUrl}`) : emailButton('Register my developer account', `${site}/developers/register?${utm}`, { label: 'Already registered? Log in', href: `${site}/developers/login?${utm}` }),
  ].join('\n')
}

/** Featured placements, in their own box below the normal listing numbers so the two are never mixed up. Says clearly when it is a free trial. */
function featuredSection(i: DeveloperWeeklyReportInput): string {
  const rows = i.featured ?? []
  if (!rows.length) return ''
  const th = `padding:9px 12px;font-size:11px;font-weight:700;letter-spacing:0.06em;text-transform:uppercase;color:${MUTED};border-bottom:1px solid ${LINE};`
  const td = `padding:10px 12px;font-size:14px;color:${INK};border-bottom:1px solid ${LINE};`
  const body = rows.map((r) => `<tr><td style="${td}font-weight:700;">${esc(r.label)}</td><td align="right" style="${td}">${n(r.impressions)}</td><td align="right" style="${td}">${n(r.clicks)}</td><td align="right" style="${td}">${n(r.leads)}</td></tr>`).join('')
  const trial = i.featuredTrial
  const tag = trial ? `<span style="display:inline-block;background:#f47b36;color:${INK};font-size:11px;font-weight:700;letter-spacing:0.06em;text-transform:uppercase;padding:3px 8px;">Free trial</span>` : ''
  const intro = trial
    ? `Your listings are being shown in our Featured placements <strong style="color:#ffffff;">free of charge, as a trial</strong> from ${day(trial.from)} to ${day(trial.to, true)}. You have not been charged for this.`
    : 'Your Featured package puts your listings in the top spots on LankaNewHomes.'
  // Dark ink box with the site's faint grid lines so it stands apart from the normal numbers (owner, 2026-11-22). The last gradient layer
  // is the solid colour again, so the box stays dark in the Gmail app's dark mode (see darkBg / lightOnDark in email-layout.ts). Mail apps that drop the
  // gradient (Outlook) still get the solid dark background.
  const grid = 'background-color:#1c1c20;background-image:linear-gradient(rgba(255,255,255,0.07) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,0.07) 1px,transparent 1px),linear-gradient(#1c1c20,#1c1c20);background-size:32px 32px,32px 32px,auto;'
  return `  <tr><td style="padding:30px 32px 6px;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="#1c1c20" style="${grid}border-top:4px solid #f47b36;"><tr><td style="padding:22px 20px 18px;">
    ${tag ? `<div style="margin:0 0 10px;">${tag}</div>` : ''}
    ${lightOnDark(`<div style="margin:0 0 8px;font-size:20px;font-weight:700;line-height:1.3;color:#ffffff;">Your Featured placements this week</div>
    <div style="margin:0 0 16px;font-size:14px;line-height:1.6;color:#e7e5df;">${intro}</div>`)}
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="#ffffff" style="background:#ffffff;border:1px solid ${LINE};border-bottom:0;"><tr><th align="left" style="${th}">Placement</th><th align="right" style="${th}">Shown</th><th align="right" style="${th}">Clicks</th><th align="right" style="${th}">Leads</th></tr>${body}</table>
    ${lightOnDark(`<div style="margin:12px 0 0;font-size:12px;line-height:1.5;color:#b9b8b2;">Shown is how many times buyers saw your Featured placement. These numbers are counted separately from the listing views above.</div>`)}
  </td></tr></table></td></tr>`
}

export function renderDeveloperWeeklyReportHTML(i: DeveloperWeeklyReportInput): string {
  const site = i.siteUrl ?? 'https://www.lankanewhomes.com'
  // Tagged so a click shows up in Google Analytics as source "weekly-report" (content = the developer's slug).
  const utm = `utm_source=weekly-report&utm_medium=email&utm_campaign=developer-weekly-report&utm_content=${encodeURIComponent(i.developerSlug)}`
  const pageUrl = `${site}/developers/${i.developerSlug}?${utm}`
  const top = [...i.listings].sort((a, b) => b.views - a.views || b.enquiries - a.enquiries).slice(0, 8)
  const hidden = i.listings.length - top.length
  const body = [
    emailHero('Your week on LankaNewHomes.', `${esc(i.developerName)} &nbsp;·&nbsp; ${esc(weeklyReportRange(i))}`),
    tiles([
      { label: 'Listing views', value: i.views, before: i.previousViews },
      ...(i.engagement ? [{ label: 'People', value: i.engagement.visitors, before: i.engagement.previousVisitors }] : []),
      { label: 'Enquiries', value: i.enquiries, before: i.previousEnquiries },
    ]),
    i.waitingForReply > 0
      ? emailPanel({
          heading: `<span style="color:#c0392b;">${n(i.waitingForReply)} ${i.waitingForReply === 1 ? 'buyer is' : 'buyers are'} waiting for your reply</span>`,
          // Red so it stands out from the other boxes (owner, 2026-12-22: "should be in different color"); the site's Sold Out red and its pill tint.
          tint: '#fdeaec',
          rule: '#c0392b',
          bodyHtml: `${i.waitingForReply === 1 ? 'This enquiry is' : 'These enquiries are'} still marked New. Buyers usually go with the first developer who answers, and your reply time shows on your profile.${i.hasAccount ? `<div style="margin:12px 0 0;"><a href="${esc(i.dashboardUrl)}" style="font-weight:700;color:${INK};text-decoration:underline;">Open your enquiries &rarr;</a></div>` : ''}`,
        })
      : '',
    leadsSection(i, site, utm),
    top.length ? emailSectionLabel('Your listings this week') : '',
    top.length ? listingTable(top) : '',
    hidden > 0 ? `  <tr><td style="padding:4px 32px 0;font-size:12px;color:${MUTED};">Plus ${hidden} more ${hidden === 1 ? 'listing' : 'listings'} had views this week.</td></tr>` : '',
    engagementSection(i),
    featuredSection(i),
    i.hasAccount ? emailButton('Open your dashboard', i.dashboardUrl) : emailButton('View your page', pageUrl, undefined, { bg: INK, fg: '#ffffff' }),
    `  <tr><td style="padding:14px 32px 0;font-size:15px;line-height:1.65;color:#2b2b29;">Is a price, unit or photo out of date? Reply to this email and we will update your listing.</td></tr>`,
    // The leads box above already asks an unregistered developer to register and get Verified, so the same ask is not repeated here.
    i.leadsLocked && i.leads?.length ? '' : getVerified(i, site, utm),
    emailSignoff(),
  ].filter(Boolean).join('\n')
  return emailShell({
    preheader: `${n(i.views)} ${i.views === 1 ? 'view' : 'views'} and ${n(i.enquiries)} ${i.enquiries === 1 ? 'enquiry' : 'enquiries'} on your listings, ${weeklyReportRange(i)}.`,
    title: 'Your week on LankaNewHomes',
    body,
    footerNote: 'You are receiving this weekly report because your company or project is listed on LankaNewHomes.',
  })
}
