import { emailButtonRow, emailDataTable, emailHero, emailListingCard, emailPara, emailSectionLabel, emailShell, emailStatTiles, esc } from './email-layout'
import { ANALYTICS_EVENT_TYPES } from '@/collections/Analytics'
import { CONTACT_CLICKS, leadCount, summarizeEvents, windowLabel, type DigestData, type DigestLead, type EventLike } from './daily-digest'

// Design 24: the daily report to the owner, every morning at 9:00 am Toronto time (owner, 2026-12-04). Headline tiles, the new leads
// (name, country, listing, developer, how they asked), every key event with yesterday beside it, the busiest listings and developers,
// where the visitors came from. Internal: from no-reply@ to the owner only. Built only from the shared helpers in email-layout.ts.
const MUTED = '#6b6a66'
const n = (v: number) => v.toLocaleString('en-US')
const plural = (v: number, one: string, many = `${one}s`) => `${n(v)} ${v === 1 ? one : many}`
const diff = (now: number, before: number) => (now === before ? `<span style="color:${MUTED};">same</span>` : now > before ? `<span style="color:#1a6b2f;font-weight:700;">+${n(now - before)}</span>` : `<span style="color:#c0392b;font-weight:700;">-${n(before - now)}</span>`)
const tallyLine = (rows: { label: string; count: number }[], max = 5) => rows.slice(0, max).map((r) => `${esc(r.label)} <strong>${n(r.count)}</strong>`).join(' &nbsp;·&nbsp; ')

function leadsSection(d: DigestData): string {
  const total = leadCount(d)
  const out = [emailSectionLabel(`New leads (${total})`)]
  if (!total) {
    out.push(emailPara('No new leads in the last 24 hours.', true))
  } else {
    out.push(emailPara(`<strong style="color:#1c1c20;">How they asked:</strong> ${tallyLine(d.leadsByHow)}<br><strong style="color:#1c1c20;">Country:</strong> ${tallyLine(d.leadsByCountry)}<br><strong style="color:#1c1c20;">Developer:</strong> ${tallyLine(d.leadsByDeveloper)}`))
    for (const l of d.leads) {
      const where = [l.country, l.city].filter(Boolean).join(' · ')
      const lines = [
        `<strong>How:</strong> ${esc(l.how)}`,
        `<strong>Listing:</strong> ${esc(l.listing)}${l.floorPlan ? ` (${esc(l.floorPlan)})` : ''}`,
        `<strong>Developer:</strong> ${esc(l.developer)}`,
        ...(l.phone ? [`<strong>Phone:</strong> ${esc(l.phone)}`] : []),
        ...(l.email ? [`<strong>Email:</strong> ${esc(l.email)}`] : []),
        ...(l.prefers ? [`<strong>Prefers:</strong> ${esc(l.prefers)}`] : []),
        ...(l.message ? [`<strong>Message:</strong> &ldquo;${esc(l.message)}&rdquo;`] : []),
      ]
      out.push(emailListingCard({ name: esc(l.name), meta: `${esc(where)} · ${esc(l.at)}`, lines }))
    }
    if (d.leadsHidden) out.push(emailPara(`${plural(d.leadsHidden, 'more lead')} not shown here. Open lead activity to see all of them.`, true))
  }
  const w = d.waiting
  out.push(emailPara(w.total ? `<strong style="color:#1c1c20;">${plural(w.total, 'lead')} still waiting for a first reply</strong> from the developer (${n(w.olderThanWindow)} older than a day).` : 'Every lead has had a first reply.', true))
  return out.join('\n')
}

export function renderDailyDigestHTML(d: DigestData): string {
  const leads = leadCount(d)
  const body = [
    emailHero('Your daily report.', esc(d.label)),
    emailStatTiles([
      { label: 'Page views', value: d.now.views, before: d.before.views },
      { label: 'Visitors', value: d.now.visitors, before: d.before.visitors },
      { label: 'New leads', value: leads, before: d.leadsBefore },
      { label: 'Contact clicks', value: d.now.contactClicks, before: d.before.contactClicks },
    ]),
    emailPara(`Contact clicks are ${CONTACT_CLICKS.map((c) => c.replace('_click', '').replace('brochure_download', 'brochure').replace('_', ' ')).join(', ')}. Duplicates, bots and data-centre traffic are not counted.`, true),
    leadsSection(d),
    emailSectionLabel('Key events'),
    emailDataTable(
      [{ label: 'Event' }, { label: 'Last 24 hours', align: 'right' }, { label: 'Before', align: 'right' }, { label: 'Change', align: 'right' }],
      d.events.map((e) => [esc(e.label), `<strong>${n(e.count)}</strong>`, n(e.before), diff(e.count, e.before)]),
    ),
    emailSectionLabel('Busiest listings'),
    d.now.listings.length
      ? emailDataTable([{ label: 'Listing' }, { label: 'Views', align: 'right' }, { label: 'Contacts', align: 'right' }], d.now.listings.map((l) => [`<strong>${esc(l.name)}</strong>${l.kind === 'land' ? ' <span style="color:#3D5A35;font-size:12px;">Land</span>' : ''}<br><span style="font-size:12px;color:${MUTED};">${esc(l.developer || 'Developer not recorded')}</span>`, n(l.views), n(l.contacts)]))
      : emailPara('No listing activity in the last 24 hours.', true),
    emailSectionLabel('Busiest developers'),
    d.now.developers.length
      ? emailDataTable([{ label: 'Developer' }, { label: 'Views', align: 'right' }, { label: 'Contacts', align: 'right' }, { label: 'Leads', align: 'right' }], d.now.developers.map((x) => [`<strong>${esc(x.name)}</strong>`, n(x.views), n(x.contacts), n(d.leadsByDeveloper.find((l) => l.label === x.name)?.count ?? 0)]))
      : emailPara('No developer activity in the last 24 hours.', true),
    emailSectionLabel('Where visitors came from'),
    d.now.sources.length
      ? emailDataTable([{ label: 'Source' }, { label: 'Events', align: 'right' }, { label: 'Share', align: 'right' }], d.now.sources.slice(0, 8).map((s) => [esc(s.label), n(s.count), `${s.percent}%`]))
      : emailPara('No visits in the last 24 hours.', true),
    emailPara(`<strong style="color:#1c1c20;">Devices:</strong> ${d.now.devices.length ? tallyLine(d.now.devices.map((x) => ({ label: x.label, count: x.count })), 4) : 'none'}<br><strong style="color:#1c1c20;">Top cities (page views):</strong> ${d.now.cities.length ? tallyLine(d.now.cities) : 'none'}`),
    emailButtonRow([{ label: 'Open lead activity', href: `${d.siteUrl}/dashboard/lead-activity` }, { label: 'Open analytics', href: `${d.siteUrl}/dashboard/analytics`, bg: '#1c1c20', fg: '#ffffff' }]),
    `  <tr><td style="padding:0 0 22px;"></td></tr>`,
  ].join('\n')
  return emailShell({
    preheader: `${n(d.now.views)} views, ${plural(leads, 'lead')}, ${plural(d.now.contactClicks, 'contact click')} in the last 24 hours.`,
    title: 'Your daily report',
    body,
    footerNote: 'Internal report from LankaNewHomes. Sent every morning at 9:00 am Toronto time.',
  })
}

/** Sample data for the test-email script (scripts/send-all-test-emails.ts): no database. */
export function sampleDailyDigest(): DigestData {
  const ev = (event_type: string, extra: Partial<EventLike> = {}): EventLike => ({ event_type, session_id: `s${Math.random()}`, traffic_source: 'organic_search', device_type: 'mobile', city: 'Colombo', project: { id: 1, name: 'Sample Residences', slug: 'sample-residences' }, developer: { id: 1, name: 'Sample Developer' }, ...extra })
  const events = [...Array.from({ length: 42 }, () => ev('view')), ...Array.from({ length: 9 }, () => ev('view', { traffic_source: 'organic_social', device_type: 'desktop', city: 'Dubai' })), ev('brochure_download'), ev('whatsapp_click'), ev('whatsapp_click'), ev('lead_submitted'), ev('save')]
  const lead = (name: string, how: string, country: string, extra: Partial<DigestLead> = {}): DigestLead => ({ name, country, city: '', at: '9:12 am', how, listing: 'Sample Residences', developer: 'Sample Developer', floorPlan: '', email: '', phone: '', prefers: '', message: '', status: 'new', ...extra })
  const leads = [
    lead('Test Buyer', 'Brochure request', 'Sri Lanka', { city: 'Colombo', email: 'buyer@example.com', phone: '+94 11 000 0000', prefers: 'WhatsApp', floorPlan: '2 Bedroom, Type A', message: 'Please send the brochure and the payment plan.' }),
    lead('Sample Reader', 'Request info', 'Canada', { city: 'Toronto', at: '11:40 pm', developer: 'Sample Heights Ltd', listing: 'Sample Heights', email: 'reader@example.com' }),
    lead('Another Buyer', 'WhatsApp', 'United Arab Emirates', { at: '2:05 am', phone: '+971 00 000 0000' }),
  ]
  const tally = (items: string[]) => [...items.reduce((m, i) => m.set(i, (m.get(i) ?? 0) + 1), new Map<string, number>())].map(([label, count]) => ({ label, count }))
  const to = new Date('2026-12-04T14:00:00Z')
  const from = new Date(to.getTime() - 24 * 3600000)
  const now = summarizeEvents(events)
  const before = summarizeEvents(events.slice(0, 40))
  return {
    from: from.toISOString(), to: to.toISOString(), label: windowLabel(from, to), now, before,
    events: ANALYTICS_EVENT_TYPES.map((t) => ({ value: t.value, label: t.label, count: now.byType[t.value] ?? 0, before: before.byType[t.value] ?? 0 })),
    leads, leadsBefore: 2, leadsByHow: tally(leads.map((l) => l.how)), leadsByCountry: tally(leads.map((l) => l.country)), leadsByDeveloper: tally(leads.map((l) => l.developer)), leadsHidden: 0,
    waiting: { total: 6, olderThanWindow: 3 }, siteUrl: 'https://www.lankanewhomes.com',
  }
}
