import { describe, expect, it } from 'vitest'
import { maskEmail, maskPhone, renderLeadAlertEmailHTML } from './lead-alert-email'
import { renderLeadReminderEmailHTML } from './lead-reminder-email'
import { leadsLockedFor } from './lead-alerts'

const base = {
  projectName: 'Sample Residences', planName: '2 Bedroom', buyerName: 'Kasun', buyerPhone: '+94 77 123 4567', buyerEmail: 'kasun.perera@gmail.com',
  preferredContact: 'WhatsApp', message: 'Is it available?', receivedAt: new Date('2026-12-04T05:00:00Z'),
  replyLinks: { whatsapp: 'https://x.test/w', call: 'https://x.test/c', email: 'https://x.test/e' }, dashboardUrl: 'https://x.test/cms/leads/1',
}
const locked = { registerUrl: 'https://x.test/developers/register', registerEmail: 'sales@dev.lk' }

describe('masking', () => {
  it('keeps only the start of a phone number and the first letter of an email', () => {
    expect(maskPhone('+94 77 123 4567')).toBe('+9477 ••• ••••')
    expect(maskEmail('kasun.perera@gmail.com')).toBe('k•••••@•••••.com')
  })
})

describe('locked lead alert (developer not registered)', () => {
  const html = renderLeadAlertEmailHTML({ ...base, sourceLabel: 'Enquiry', projectUrl: 'https://x.test/p', locked })
  it('never contains the buyer phone or email, or a reply link', () => {
    expect(html).not.toContain('123 4567')
    expect(html).not.toContain('kasun.perera')
    expect(html).not.toContain('https://x.test/w')
    expect(html).not.toContain('https://x.test/cms/leads/1')
  })
  it('asks the developer to register with their email and links to the register page', () => {
    expect(html).toContain('Register to get your leads')
    expect(html).toContain('sales@dev.lk')
    expect(html).toContain('https://x.test/developers/register')
  })
  it('keeps the normal alert unchanged when not locked', () => {
    const open = renderLeadAlertEmailHTML({ ...base, sourceLabel: 'Enquiry', projectUrl: 'https://x.test/p' })
    expect(open).toContain('+94 77 123 4567')
    expect(open).toContain('Reply on WhatsApp')
  })
})

describe('locked reminder', () => {
  it('hides the buyer contact details too', () => {
    const html = renderLeadReminderEmailHTML({ ...base, number: 1, hoursWaiting: 12, locked })
    expect(html).not.toContain('123 4567')
    expect(html).not.toContain('kasun.perera')
    expect(html).toContain('Register to get your leads')
  })
})

describe('who is locked', () => {
  it('locks a developer with no linked account, not a registered one, not an agency', () => {
    const later = Date.parse('2027-02-01T00:00:00Z')
    expect(leadsLockedFor({ name: 'A' }, false, later)).toBe(true)
    expect(leadsLockedFor({ name: 'A', user: 5 }, false, later)).toBe(false)
    expect(leadsLockedFor({ name: 'A', user: { id: 5 } }, false, later)).toBe(false)
    expect(leadsLockedFor({ name: 'A' }, true, later)).toBe(false)
  })
  it('sends every lead unblurred during the two-week open window (owner 2027-01-02)', () => {
    expect(leadsLockedFor({ name: 'A' }, false, Date.parse('2027-01-05T00:00:00Z'))).toBe(false)
  })
})
