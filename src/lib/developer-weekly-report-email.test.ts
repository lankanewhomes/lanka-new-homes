import { describe, expect, it } from 'vitest'
import { renderDeveloperWeeklyReportHTML, type DeveloperWeeklyReportInput } from './developer-weekly-report-email'

// Leads in the developer weekly report (owner, 2026-12-07): a developer without an account sees the buyers but not their contact details
// and is asked to register; a registered developer is sent to the dashboard. The real phone and email must never be in the email.

const lead = (n: number) => ({ name: `Buyer ${n}`, country: 'Canada', day: '3 Dec', listing: 'Palm Residences', how: 'Brochure request', contact: '+94 77 ••• ••••', status: 'New, needs a reply' })
const base: DeveloperWeeklyReportInput = {
  developerName: 'Test Developer', developerSlug: 'test-developer', hasAccount: false, verified: false,
  from: new Date('2026-11-29T00:00:00Z'), to: new Date('2026-12-05T00:00:00Z'),
  views: 12, previousViews: 8, enquiries: 3, previousEnquiries: 1, waitingForReply: 3,
  listings: [{ name: 'Palm Residences', url: 'https://www.lankanewhomes.com/projects/palm', views: 12, enquiries: 3 }],
  dashboardUrl: 'https://www.lankanewhomes.com/developers/dashboard',
}

describe('developer weekly report: leads', () => {
  it('has no leads section when there are no leads', () => {
    const html = renderDeveloperWeeklyReportHTML({ ...base, leads: [] })
    expect(html).not.toContain('Your leads this week')
    expect(html).not.toContain('Register to see')
  })

  it('locked: shows the buyers, masks the contact, asks to register, and does not repeat the Get verified block', () => {
    const html = renderDeveloperWeeklyReportHTML({ ...base, leads: [lead(1), lead(2), lead(3)], leadsLocked: true, registerEmail: 'sales@test.lk' })
    expect(html).toContain('Your leads this week')
    expect(html).toContain('Buyer 1')
    expect(html).toContain('Canada')
    expect(html).toContain('Brochure request')
    expect(html).toContain('+94 77 ••• ••••')
    expect(html).toContain('Register to see my leads')
    expect(html).toContain('sales@test.lk')
    expect(html).not.toContain('Open my leads')
    expect(html).not.toContain('Not registered yet? Get verified')
  })

  it('registered: shows the status and a button to the dashboard leads, no register box', () => {
    const html = renderDeveloperWeeklyReportHTML({ ...base, hasAccount: true, verified: true, leads: [lead(1)], leadsLocked: false })
    expect(html).toContain('Your lead this week')
    expect(html).toContain('New, needs a reply')
    expect(html).toContain('Open my leads')
    expect(html).toContain('/dashboard/leads')
    expect(html).not.toContain('Register to see')
  })

  it('lists every lead and marks older ones still waiting (owner, 2026-12-22)', () => {
    const html = renderDeveloperWeeklyReportHTML({ ...base, leads: [...Array.from({ length: 10 }, (_, i) => lead(i + 1)), { ...lead(11), earlier: true }], leadsLocked: true })
    expect(html).toContain('Buyer 11')
    expect(html).toContain('Still waiting')
    expect(html).toContain('1 earlier buyer is still waiting')
  })
})

// Engagement part (owner, 2026-12-22: "how many views, page views etc, leads"): people, actions, sources and cities.
describe('developer weekly report: engagement', () => {
  it('shows people, actions, sources and cities when set, and nothing when unset', () => {
    expect(renderDeveloperWeeklyReportHTML(base)).not.toContain('What buyers did')
    const html = renderDeveloperWeeklyReportHTML({ ...base, engagement: { visitors: 9, previousVisitors: 6, actions: [{ label: 'Tapped WhatsApp', value: 2 }], sources: [{ label: 'Google and other search engines', value: 8, percent: 67 }], cities: [{ label: 'Colombo', value: 5 }], mobilePercent: 75 } })
    expect(html).toContain('People')
    expect(html).toContain('Tapped WhatsApp')
    expect(html).toContain('67%')
    expect(html).toContain('Colombo')
    expect(html).toContain('75% of views were on a phone')
  })
})
