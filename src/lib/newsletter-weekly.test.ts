import { describe, expect, it } from 'vitest'
import { pickWeeklyContent, weekOf, type LandLite, type PostLite, type ProjectLite } from './newsletter-weekly'

const NOW = new Date('2026-11-29T04:00:00.000Z') // a Sunday
const daysAgo = (n: number) => new Date(NOW.getTime() - n * 86400000).toISOString()
const project = (over: Partial<ProjectLite> & { slug: string }): ProjectLite => ({ name: over.slug, city: 'Colombo 5', developerName: 'Sample Developer', startingPriceLkr: 48_500_000, createdAt: daysAgo(30), ...over })
const land = (over: Partial<LandLite> & { slug: string }): LandLite => ({ title: over.slug, city: 'Negombo', sellerName: 'Sample Seller', priceLkr: 12_000_000, createdAt: daysAgo(30), ...over })
const post = (over: Partial<PostLite> & { title: string }): PostLite => ({ excerpt: 'Short excerpt.', path: '/blog/x', publishDate: '2026-09-29', ...over })

describe('weekOf', () => {
  it('is the Monday of the week, Monday to Sunday, in UTC', () => {
    expect(weekOf(new Date('2026-11-29T23:00:00Z')).toISOString()).toBe('2026-11-23T00:00:00.000Z') // Sunday
    expect(weekOf(new Date('2026-11-23T00:00:00Z')).toISOString()).toBe('2026-11-23T00:00:00.000Z') // Monday itself
    expect(weekOf(new Date('2026-11-26T03:30:00Z')).toISOString()).toBe('2026-11-23T00:00:00.000Z') // Thursday, the cron day
    expect(weekOf(new Date('2026-11-30T00:00:00Z')).toISOString()).toBe('2026-11-30T00:00:00.000Z') // next Monday
  })
})

describe('pickWeeklyContent', () => {
  it('lists the projects and lands that went live in the last 7 days, newest first, with real counts in the words', () => {
    const c = pickWeeklyContent(
      [project({ slug: 'old' }), project({ slug: 'new-a', publishedAt: daysAgo(2) }), project({ slug: 'new-b', createdAt: daysAgo(5), startingPriceLkr: 0 })],
      [land({ slug: 'plot', createdAt: daysAgo(1) })],
      [post({ title: 'Old article' })],
      NOW,
    )
    expect(c.empty).toBe(false)
    expect(c.counts).toEqual({ projects: 2, lands: 1, articles: 0 })
    expect(c.subject).toBe('New on LankaNewHomes this week: 3 new listings')
    expect(c.intro).toBe('2 new projects and 1 new land listing went live on LankaNewHomes in the last 7 days. Here is what is new.')
    expect(c.items.map((i) => i.title)).toEqual(['new-a', 'new-b', 'plot'])
    expect(c.items[0]).toMatchObject({ title: 'new-a', text: 'Colombo 5 · Sample Developer', price: 'From Rs. 48,500,000', kind: 'project', href: 'https://www.lankanewhomes.com/projects/new-a', cta: 'View listing' })
    expect(c.items[1].text).toBe('Colombo 5 · Sample Developer') // no price, no "from"
    expect(c.items[2]).toMatchObject({ title: 'plot', text: 'Negombo · Sample Seller', price: 'Rs. 12,000,000', kind: 'land', href: 'https://www.lankanewhomes.com/land/plot', cta: 'View land' })
  })

  it('caps the lists and adds a fresh article at the end, never a draft one', () => {
    const projects = Array.from({ length: 27 }, (_, i) => project({ slug: `p${i}`, publishedAt: daysAgo(i * 0.2) }))
    const c = pickWeeklyContent(projects, [], [post({ title: 'Fresh', publishDate: daysAgo(3).slice(0, 10) }), post({ title: 'Draft', publishDate: daysAgo(1).slice(0, 10), draft: true })], NOW)
    expect(c.counts).toEqual({ projects: 24, lands: 0, articles: 1 })
    expect(c.items).toHaveLength(25)
    expect(c.items.at(-1)).toMatchObject({ title: 'Fresh', cta: 'Read more', href: 'https://www.lankanewhomes.com/blog/x' })
    expect(c.intro).toContain('plus a new article')
  })

  it('falls back to recently updated listings when nothing new went live, and says so', () => {
    const c = pickWeeklyContent([project({ slug: 'a', updatedAt: daysAgo(10) }), project({ slug: 'b', updatedAt: daysAgo(3) })], [land({ slug: 'old-plot' })], [], NOW)
    expect(c.empty).toBe(true)
    expect(c.counts).toEqual({ projects: 0, lands: 0, articles: 0 })
    expect(c.subject).toBe('This week on LankaNewHomes')
    expect(c.items.map((i) => i.title)).toEqual(['b', 'a'])
  })

  it('ignores listings dated in the future or without a date', () => {
    const c = pickWeeklyContent([project({ slug: 'future', publishedAt: new Date(NOW.getTime() + 86400000).toISOString() }), project({ slug: 'undated', createdAt: undefined })], [], [], NOW)
    expect(c.counts.projects).toBe(0)
  })
})

describe('pickWeeklyContent: Elite featured listing', () => {
  it('puts the featured listing first with the featured flag, and drops its duplicate card', () => {
    const feat = project({ slug: 'elite-one', publishedAt: daysAgo(2) })
    const c = pickWeeklyContent([feat, project({ slug: 'other', publishedAt: daysAgo(1) })], [], [], NOW, feat)
    expect(c.items.map((i) => i.title)).toEqual(['elite-one', 'other'])
    expect(c.items[0].featured).toBe(true)
    expect(c.items[1].featured).toBeUndefined()
  })
  it('is unchanged when nobody is Elite', () => {
    const c = pickWeeklyContent([project({ slug: 'a', publishedAt: daysAgo(1) })], [], [], NOW)
    expect(c.items.some((i) => i.featured)).toBe(false)
  })
})

describe('pickWeeklyContent: sold-out listings', () => {
  it('leaves sold-out listings out of every part of the email, whether marked by status or by the Availability Badge (owner, 2026-12-17)', () => {
    const badge = project({ slug: 'aquaria', availabilityBadge: 'Sold Out', publishedAt: daysAgo(1), updatedAt: daysAgo(0) })
    const status = project({ slug: 'gone', status: 'Sold Out', publishedAt: daysAgo(1) })
    const open = project({ slug: 'open', publishedAt: daysAgo(2) })
    expect(pickWeeklyContent([badge, status, open], [], [], NOW, badge).items.map((i) => i.title)).toEqual(['open'])
    const fallback = pickWeeklyContent([{ ...badge, publishedAt: daysAgo(30) }, project({ slug: 'old' })], [], [], NOW)
    expect(fallback.items.map((i) => i.title)).toEqual(['old'])
  })
})

describe('pickWeeklyContent since the last issue (owner, 2026-12-26)', () => {
  it('takes everything since the last send and skips links that issue already had', () => {
    const projects = [project({ slug: 'old-sent', publishedAt: daysAgo(9) }), project({ slug: 'new-a', publishedAt: daysAgo(9) }), project({ slug: 'new-b', publishedAt: daysAgo(2) })]
    const c = pickWeeklyContent(projects, [], [], NOW, undefined, { since: new Date(NOW.getTime() - 10 * 86400000), exclude: new Set(['https://www.lankanewhomes.com/projects/old-sent']) })
    expect(c.items.map((i) => i.href)).toEqual(['https://www.lankanewhomes.com/projects/new-b', 'https://www.lankanewhomes.com/projects/new-a'])
    expect(c.intro).toContain('since our last email')
  })
})
