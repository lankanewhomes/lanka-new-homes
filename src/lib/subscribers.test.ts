import { describe, expect, it } from 'vitest'
import { sendableRecipients } from './subscribers'

const rows = [
  { email: 'A@x.com', status: 'subscribed', interests: 'newsletter, news' },
  { email: 'b@x.com', status: 'contact_only', interests: '' },
  { email: 'c@x.com', status: 'unsubscribed', interests: 'newsletter' },
  { email: 'a@x.com', status: 'subscribed', interests: 'newsletter' },
  { email: 'd@x.com', status: 'subscribed', interests: 'listings' },
]
describe('sendableRecipients', () => {
  it('only subscribed people, once each', () => expect(sendableRecipients(rows).sort()).toEqual(['a@x.com', 'd@x.com']))
  it('never contact_only or unsubscribed', () => expect(sendableRecipients(rows)).not.toContain('b@x.com'))
  it('can be limited to one choice', () => expect(sendableRecipients(rows, 'listings')).toEqual(['d@x.com']))
})
import { describe as describeWa, expect as expectWa, it as itWa } from 'vitest'
import { sendableRecipients as emailList, whatsAppRecipients } from './subscribers'

// The WhatsApp box (owner, 2026-12-27) is separate: it never adds anyone to the email list, and only people who ticked it get WhatsApp.
describeWa('WhatsApp updates box', () => {
  const rows = [
    { email: 'both@x.com', status: 'subscribed', interests: 'newsletter, news, listings, launches, whatsapp', phone: '+94 77 123 4567', whatsappOptInAt: '2026-12-27T00:00:00Z' },
    { email: null, status: 'subscribed', interests: 'whatsapp', phone: '+44 7700 900123', whatsappOptInAt: '2026-12-27T00:00:00Z' },
    { email: 'waonly@x.com', status: 'subscribed', interests: 'whatsapp', phone: '+1 416 555 0100', whatsappOptInAt: '2026-12-27T00:00:00Z' },
    { email: 'emailonly@x.com', status: 'subscribed', interests: 'newsletter, news, listings, launches', phone: '+94 71 000 0000' },
    { email: 'gone@x.com', status: 'unsubscribed', interests: 'whatsapp', phone: '+94 72 000 0000', whatsappOptInAt: '2026-12-27T00:00:00Z' },
  ]
  itWa('emails only people who ticked the email box', () => {
    expectWa(emailList(rows).sort()).toEqual(['both@x.com', 'emailonly@x.com'])
  })
  itWa('WhatsApps only people who ticked the WhatsApp box and are still subscribed', () => {
    expectWa(whatsAppRecipients(rows).sort()).toEqual(['14165550100', '447700900123', '94771234567'])
  })
})
