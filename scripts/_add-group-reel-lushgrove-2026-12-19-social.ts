/* eslint-disable @typescript-eslint/no-explicit-any -- one-off script */
// Logs the Facebook GROUP posts of the Lush Grove Gampaha land reel, posted as the Page 2026-12-19 9:01-9:45 AM Toronto by the
// one-off task: own group, Switzerland Tamil People, Sri Lankans Live in London (SLUK pending admin approval, its id not shown yet: log it once approved).
// Caption has no web link (Facebook's free link limit used up). Ids from each group's Media > Videos tab. Safe to re-run.
//   Run with NODE_ENV=production:  npx tsx scripts/_add-group-reel-lushgrove-2026-12-19-social.ts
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
  { slug: 'lush-grove-gampaha', caption: 'grp-lushgrove.txt', when: '2026-12-19T14:01:00Z', posts: [['own', '29456048827369940'], ['swiss', '2264984577773168'], ['london', '1709729653985128']] },
] as const

for (const it of items) {
  const rec = (await payload.find({ collection: 'lands', where: { slug: { equals: it.slug } }, limit: 1, depth: 0, overrideAccess: true } as any)).docs[0] as any
  if (!rec) throw new Error(it.slug + ' missing')
  // Reuse the media of the Page reel logged on 2026-12-12.
  const page = (await payload.find({ collection: 'social-posts', where: { and: [{ land: { equals: rec.id } }, { platform: { equals: 'facebook' } }, { kind: { equals: 'reel' } }] }, sort: '-createdAt', limit: 1, depth: 0, overrideAccess: true } as any)).docs[0] as any
  if (!page) throw new Error(it.slug + ' page reel row missing')
  const caption = fs.readFileSync(path.join(POST, it.caption), 'utf8').trim()
  for (const [g, id, note] of it.posts as readonly (readonly string[])[]) {
    const grp = G[g as keyof typeof G]
    const permalink = `https://www.facebook.com/lankanewhomes/videos/${id}/`
    const ex = await payload.find({ collection: 'social-posts', where: { permalink: { equals: permalink } }, limit: 1, depth: 0, overrideAccess: true })
    if (ex.docs.length) { console.log(it.slug, g, 'already logged', ex.docs[0].id); continue }
    const doc = await payload.create({
      collection: 'social-posts', overrideAccess: true,
      data: { land: rec.id, kind: 'reel', status: 'published', source: 'manual', matchedBy: 'link', triggeredBy: 'manual', platform: 'facebook', externalId: id, permalink, groupName: grp.name, groupUrl: grp.url, caption, mediaUrl: page.mediaUrl, thumbnailUrl: page.thumbnailUrl, postedAt: it.when, details: { ...(page.details ?? {}), postedAs: 'Lanka New Homes Page', ...(note ? { note } : {}) } } as any,
    })
    console.log('created', it.slug, g, doc.id)
  }
}
process.exit(0)
