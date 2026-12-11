import { describe, expect, it } from 'vitest'
import type { Developer } from '@/types'
import { hasPrivateContact, withPrivateContact } from './private-contact-developers'

const dev = (slug: string) => ({ slug, name: 'X', website: 'https://x.example/', phone: '+94 71 000 0000', email: 'info@x.example', socialLinks: { whatsapp: 'https://wa.me/94710000000', instagram: 'https://instagram.com/x' } }) as unknown as Developer

describe('private contact developers', () => {
  it('blanks the phone, website and WhatsApp link for a listed developer, keeping the email and other links', () => {
    const d = withPrivateContact(dev('access-residencies'))
    expect(d.phone).toBe('')
    expect(d.website).toBe('')
    expect(d.socialLinks?.whatsapp).toBeUndefined()
    expect(d.email).toBe('info@x.example')
    expect(d.socialLinks?.instagram).toBe('https://instagram.com/x')
  })
  it('leaves every other developer untouched', () => {
    const d = dev('someone-else')
    expect(withPrivateContact(d)).toBe(d)
    expect(hasPrivateContact('someone-else')).toBe(false)
    expect(hasPrivateContact(undefined)).toBe(false)
  })
})
