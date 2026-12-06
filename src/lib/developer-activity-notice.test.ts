import { describe, expect, it } from 'vitest'
import { activityNoticeSubject, renderActivityNoticeHTML, tallyFrom } from './developer-activity-notice'

const at = new Date('2026-12-04T05:00:00Z')
describe('developer activity notice', () => {
  it('names the developer who opened an email', () => {
    const n = { what: 'opened' as const, developer: 'Blue Ocean Group', subject: 'Your week on LankaNewHomes', sentTo: 'info@blueocean.lk', at }
    expect(activityNoticeSubject(n)).toBe('Blue Ocean Group opened your email')
    const html = renderActivityNoticeHTML(n)
    expect(html).toContain('Your week on LankaNewHomes')
    expect(html).toContain('info@blueocean.lk')
  })
  it('names the developer, the button and the buyer for a reply', () => {
    const n = { what: 'replied' as const, developer: 'Kelsey Developments PLC', buyer: 'Piyumi', listing: 'Kelsey Palace', via: 'whatsapp', at }
    expect(activityNoticeSubject(n)).toBe('Kelsey Developments PLC tapped Reply on WhatsApp for Piyumi')
    expect(renderActivityNoticeHTML(n)).toContain('Kelsey Palace')
  })
  it('shows the developer\'s responded and not responded leads', () => {
    const n = { what: 'opened' as const, developer: 'Blue Ocean Group', at, tally: tallyFrom(30, 7, 2) }
    const html = renderActivityNoticeHTML(n)
    expect(html).toContain('5 of 7 leads responded, 2 not responded yet')
    expect(html).toContain('/dashboard/lead-activity')
  })
  it('never counts more waiting than leads', () => {
    expect(tallyFrom(30, 1, 3).responded).toBe(0)
  })
})
