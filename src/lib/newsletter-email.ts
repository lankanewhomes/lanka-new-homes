import { emailHero, emailListingCard, emailShell, emailSignoff, esc, emailNoteRow } from './email-layout'
import { listUnsubscribeHeaders, unsubscribeUrl } from './unsubscribe'

// The newsletter / updates email (owner, 2026-11-18: "when I send that newsletter it should have the unsubscribe link for sure, all the way
// to the end"). Every marketing email is built here so the unsubscribe line is always the very last thing, and the mail app's own
// Unsubscribe button is switched on through the headers. Only send to people whose status is "subscribed" in Contacts & subscribers.
//
// Design (owner, 2026-12-10: "i really like the design you send me first email b4" = "[TEST COPY 2, small photo]"): a flat list of listing cards,
// each with a small photo (116x90) on the left and the name, "city · developer · from Rs. …" and a "View listing →" link beside it, then the sign-off,
// the unsubscribe note and the shared footer. The later experiments (sections, coloured bands, website-style cards) are kept in
// C:\LNH\artifacts\2026-12-09 newsletter images\newsletter-email.artifact-design.ts.txt.
export type NewsletterFact = { icon: 'area' | 'plots' | 'home'; text: string }
export type NewsletterItem = {
  title: string
  text: string
  /** Which kind of item it is (project, land or article). */
  kind?: 'project' | 'land' | 'article'
  /** Price line, e.g. "From Rs. 36,100,000" (used by the approval notice). */
  price?: string
  /** Short price for the newsletter card line, e.g. "from Rs. 15.7M". */
  shortPrice?: string
  href?: string
  cta?: string
  /** Photo for the card (absolute https URL). */
  image?: string
  badge?: string
  badge2?: string
  developer?: string
  location?: string
  facts?: NewsletterFact[]
  /** An Elite developer's featured listing: shown first, tinted, with a Featured tag (owner, 2026-12-16). */
  featured?: boolean
}
export type NewsletterInput = { subject: string; intro: string; items: NewsletterItem[]; email: string }

/** The line under the name: older saved drafts carry the price inside `text`; newer items keep it apart in `shortPrice`. */
const meta = (it: NewsletterItem) => [it.text, it.shortPrice].filter(Boolean).join(' · ')

export async function renderNewsletter(i: NewsletterInput): Promise<{ subject: string; html: string; text: string; headers: Record<string, string> }> {
  const url = await unsubscribeUrl(i.email)
  const body = [
    emailHero(esc(i.subject), esc(i.intro)),
    `  <tr><td style="padding:14px 32px 0;"></td></tr>`,
    ...i.items.map((it) => emailListingCard({ name: esc(it.title), meta: esc(meta(it)), href: it.href, image: it.image, imageAlt: it.title, cta: it.cta ? esc(it.cta) : 'Read more', sponsored: it.featured })),
    emailSignoff(),
  ].join('\n')
  const lastRow = emailNoteRow(`You are receiving this email because you asked for updates from LankaNewHomes.<br><a href="${url}" style="color:#6b6b6b;text-decoration:underline;">Unsubscribe from all emails</a>`)
  const html = emailShell({ preheader: i.intro, title: i.subject, body, footerNote: '', lastRow })
  const text = `${i.subject}\n\n${i.intro}\n\n${i.items.map((it) => `${it.title}\n${meta(it)}${it.href ? `\n${it.href}` : ''}`).join('\n\n')}\n\nLankaNewHomes Team\n\nYou are receiving this because you asked for updates from LankaNewHomes. Unsubscribe from all emails: ${url}\n`
  return { subject: i.subject, html, text, headers: await listUnsubscribeHeaders(i.email) }
}

export const SAMPLE_NEWSLETTER: Omit<NewsletterInput, 'email'> = {
  subject: 'New homes this month (sample)',
  intro: 'This is a sample newsletter, so you can see where the unsubscribe link sits.',
  items: [
    { title: 'New listings and price drops', text: 'A short line about a new project or a price change goes here.', href: 'https://www.lankanewhomes.com/projects', cta: 'See listings' },
    { title: 'Latest news', text: 'A short line about the Sri Lanka property market goes here.', href: 'https://www.lankanewhomes.com/blog', cta: 'Read more' },
  ],
}
