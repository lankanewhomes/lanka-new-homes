/* eslint-disable @typescript-eslint/no-explicit-any -- one-off script */
// Logs where article 10 (what-to-look-for-in-a-retirement-home-in-sri-lanka) was posted on 2026-12-15/16: the Facebook Page, our own Facebook group,
// three community groups (Switzerland Tamil People, Sri Lankans Live in London, SLUK) and the LinkedIn company page. Kind 'article', blog_slug set,
// group_name / group_url set for the groups. Ids read back from each platform on 2026-12-16. Safe to re-run: skips rows whose permalink is already logged.
//   Run with NODE_ENV=production:  npx tsx scripts/_add-article-10-social-2026-12-15.ts
import path from 'node:path'
import { config as loadEnv } from 'dotenv'
loadEnv({ path: path.join(process.cwd(), '.env.local') })
const cfg = ((await import('../payload.config')) as any).default
const { getPayload } = await import('payload')
const payload = await getPayload({ config: cfg })

const SLUG = 'what-to-look-for-in-a-retirement-home-in-sri-lanka'
const TITLE = 'What to Look for in a Retirement Home in Sri Lanka: A Checklist'
const COVER = `https://media.lankanewhomes.com/blog/${SLUG}/preview.png`
const URL_ = `https://www.lankanewhomes.com/blog/${SLUG}`
const PAGE_TEXT = `Choosing a retirement home in Sri Lanka, for yourself or for a parent? The brochure shows the best side. Here is what to test before you buy: safety on your feet, how fast help can reach you, what happens in a power or water cut, the monthly costs, and whether a care home is registered. The article ends with a checklist you can print and take on your visit.\n\n${URL_}`
const groupText = (who: string) => `For Sri Lankans in ${who}: test a retirement home in Sri Lanka before you buy. Our checklist covers safety on your feet, how fast help can reach you, power and water cuts, monthly costs, and a printable page for your visit. ${URL_}\n\nWhat is the first thing you would test when visiting a home for an older relative?\n\n– Rupan, LankaNewHomes`
const OWN_GROUP = { name: 'Sri Lanka New Homes & Land for Sale', url: 'https://www.facebook.com/groups/1676597460683522/' }

const rows: any[] = [
  { platform: 'facebook', externalId: '122130325971482984', permalink: 'https://www.facebook.com/lankanewhomes/posts/pfbid02jGZagpNpwiZF8rF3De8WxGRPgeHFeymz2AJQvXkKGZ5FRqWBDxCZUoPK7EkgC1qxl', caption: PAGE_TEXT },
  { platform: 'facebook', externalId: '1687203539622914', permalink: 'https://www.facebook.com/groups/1676597460683522/posts/1687203539622914/', groupName: OWN_GROUP.name, groupUrl: OWN_GROUP.url, caption: groupText('Sri Lanka and abroad') },
  { platform: 'facebook', externalId: '2348087579345164', permalink: 'https://www.facebook.com/groups/863242081163062/posts/2348087579345164/', groupName: 'Switzerland Tamil People', groupUrl: 'https://www.facebook.com/groups/863242081163062/', caption: groupText('Switzerland') },
  { platform: 'facebook', externalId: '1501147341975529', permalink: 'https://www.facebook.com/groups/543926817697591/posts/1501147341975529/', groupName: 'Sri Lankans Live in London', groupUrl: 'https://www.facebook.com/groups/543926817697591/', caption: groupText('the UK') },
  { platform: 'facebook', externalId: '1636763717673538', permalink: 'https://www.facebook.com/groups/260462225303701/posts/1636763717673538/', groupName: 'SLUK (Sri Lankan Community in the UK)', groupUrl: 'https://www.facebook.com/groups/260462225303701/', caption: groupText('the UK'), note: 'Pending admin approval when logged (2026-12-16)' },
  { platform: 'linkedin', externalId: '7538773656970223616', permalink: 'https://www.linkedin.com/feed/update/urn:li:activity:7538773656970223616/', caption: PAGE_TEXT },
]
for (const r of rows) {
  const ex = await payload.find({ collection: 'social-posts', where: { permalink: { equals: r.permalink } }, limit: 1, depth: 0, overrideAccess: true })
  if (ex.docs.length) { console.log(r.platform, r.groupName ?? 'page', 'already logged', ex.docs[0].id); continue }
  const { note, ...data } = r
  const doc = await payload.create({
    collection: 'social-posts', overrideAccess: true,
    data: { ...data, kind: 'article', status: 'published', source: 'manual', matchedBy: 'link', triggeredBy: 'manual', blogSlug: SLUG, mediaUrl: COVER, thumbnailUrl: COVER, postedAt: new Date().toISOString(), details: { articleTitle: TITLE, articleUrl: URL_, listingType: 'business', topic: `Article: ${TITLE}`, ...(note ? { note } : {}) } } as any,
  })
  console.log('created', r.platform, r.groupName ?? 'page', doc.id)
}
process.exit(0)
