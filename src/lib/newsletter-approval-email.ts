import { emailButton, emailHero, emailListingCard, emailPara, emailShell, emailTeamSignoff, esc } from './email-layout'
import type { NewsletterItem } from './newsletter-email'

// Design 23: the Thursday notice to the owner that this week's newsletter draft is ready (owner, 2026-11-29: "what needs to be sent,
// once I approve it, you send it"). Shows the subject, the opening line and the items exactly as subscribers would see them (the same
// listing cards), then one button to /dashboard/newsletter. Internal: no-reply@ to the owner's Gmail. Nothing goes to subscribers
// until the owner approves it there (or tells Claude to run scripts/newsletter.ts send --apply).
export type NewsletterApprovalInput = { subject: string; intro: string; items: NewsletterItem[]; weekLabel: string; subscribers: number; dashboardUrl: string }

export const newsletterApprovalSubject = (subject: string) => `Approve this week's newsletter: ${subject}`

export function renderNewsletterApprovalHTML(i: NewsletterApprovalInput): string {
  const who = i.subscribers === 1 ? '1 subscriber' : `${i.subscribers} subscribers`
  const body = [
    emailHero(`This week's newsletter is ready to approve.`, `${esc(i.weekLabel)}. Nothing is sent until you approve it. It would go to ${who}.`),
    emailPara(`<strong style="color:#1c1c20;">Subject:</strong> ${esc(i.subject)}<br><strong style="color:#1c1c20;">Opening line:</strong> ${esc(i.intro)}`),
    ...i.items.map((it) => emailListingCard({ name: esc(it.title), meta: esc(it.text), price: it.price ? esc(it.price) : undefined, href: it.href, image: it.image, imageAlt: it.title, noAccent: true, sponsored: it.featured, cta: it.cta ? esc(it.cta) : 'Read more' })),
    emailPara(i.items.length ? `${i.items.length} item${i.items.length === 1 ? '' : 's'}, shown here exactly as subscribers would see them.` : 'Nothing went live this week, so this draft has no items.', true),
    emailButton('Review and approve', i.dashboardUrl),
    emailPara('On the same page you can send yourself a test copy first, rebuild the draft with the latest listings, or skip this week.', true),
    emailTeamSignoff(),
  ].join('\n')
  return emailShell({ preheader: `Ready to approve: ${i.subject}`, title: newsletterApprovalSubject(i.subject), body, footerNote: 'Internal notice from LankaNewHomes. Sent every Thursday when the weekly newsletter draft is ready.' })
}
