/* eslint-disable @typescript-eslint/no-explicit-any -- one-off script */
// Logs the Facebook GROUP posts of two reels made 2026-12-12, posted as the Page with their own group captions:
//   Tri-Zen (2026-12-15 evening): own group, Switzerland Tamil People, Sri Lankans Live in London, SLUK (pending admin approval)
//   Viman  (2026-12-17 1:56-2:41 AM Toronto): own group, Switzerland, London (SLUK still pending, its id not shown yet: log it once approved)
// Video ids read from each group's Media > Videos tab and SLUK's "Your content > Pending" on 2026-12-17.
// Media reuses the R2 copies of the 2026-12-12 reels. Safe to re-run: skips rows whose permalink is already logged.
//   Run with NODE_ENV=production:  npx tsx scripts/_add-group-reels-2026-12-17-social.ts
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { config as loadEnv } from 'dotenv'
loadEnv({ path: path.join(process.cwd(), '.env.local') })
const cfg = ((await import('../payload.config')) as any).default
const { getPayload } = await import('payload')
const payload = await getPayload({ config: cfg })

const POST = path.join(os.homedir(), 'lnh-reels', 'post')
const G = {
  own: { name: 'Sri Lanka New Homes & Land for Sale', url: 'https://www.facebook.com/groups/1676597460683522/' },
  swiss: { name: 'Switzerland Tamil People', url: 'https://www.facebook.com/groups/863242081163062/' },
  london: { name: 'Sri Lankans Live in London', url: 'https://www.facebook.com/groups/543926817697591/' },
  sluk: { name: 'SLUK (Sri Lankan Community in the UK)', url: 'https://www.facebook.com/groups/260462225303701/' },
}
const items = [
  { slug: 'tri-zen-apartments', caption: 'grp-trizen.txt', when: '2026-12-16T02:09:00Z', posts: [['own', '1514950657303782'], ['swiss', '2249360886012545'], ['london', '1474314384859004'], ['sluk', '1218932850709579', 'Pending admin approval when logged (2026-12-17)']] },
  { slug: 'viman-ja-ela-apartments', caption: 'grp-viman.txt', when: '2026-12-17T06:56:00Z', posts: [['own', '1694176185630814'], ['swiss', '1673259261163593'], ['london', '2944601045923437']] },
] as const

for (const it of items) {
  const rec = (await payload.find({ collection: 'projects', where: { slug: { equals: it.slug } }, limit: 1, depth: 0, overrideAccess: true } as any)).docs[0] as any
  if (!rec) throw new Error(it.slug + ' missing')
  // Reuse the media of the Page reel logged on 2026-12-12.
  const page = (await payload.find({ collection: 'social-posts', where: { and: [{ project: { equals: rec.id } }, { platform: { equals: 'facebook' } }, { kind: { equals: 'reel' } }] }, sort: '-createdAt', limit: 1, depth: 0, overrideAccess: true } as any)).docs[0] as any
  if (!page) throw new Error(it.slug + ' page reel row missing')
  const caption = fs.readFileSync(path.join(POST, it.caption), 'utf8').trim()
  for (const [g, id, note] of it.posts as readonly (readonly string[])[]) {
    const grp = G[g as keyof typeof G]
    const permalink = `https://www.facebook.com/lankanewhomes/videos/${id}/`
    const ex = await payload.find({ collection: 'social-posts', where: { permalink: { equals: permalink } }, limit: 1, depth: 0, overrideAccess: true })
    if (ex.docs.length) { console.log(it.slug, g, 'already logged', ex.docs[0].id); continue }
    const doc = await payload.create({
      collection: 'social-posts', overrideAccess: true,
      data: { project: rec.id, kind: 'reel', status: 'published', source: 'manual', matchedBy: 'link', triggeredBy: 'manual', platform: 'facebook', externalId: id, permalink, groupName: grp.name, groupUrl: grp.url, caption, mediaUrl: page.mediaUrl, thumbnailUrl: page.thumbnailUrl, postedAt: it.when, details: { ...(page.details ?? {}), postedAs: 'Lanka New Homes Page', ...(note ? { note } : {}) } } as any,
    })
    console.log('created', it.slug, g, doc.id)
  }
}
process.exit(0)
