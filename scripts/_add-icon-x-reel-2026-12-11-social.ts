/* eslint-disable @typescript-eslint/no-explicit-any -- one-off script */
// Logs the ICON X Hikkaduwa reel, made and posted 2026-12-11 from the Windows PC on Instagram, TikTok, the Facebook Page (no location chip: Facebook greys it out for reels, but the place is set) and the LinkedIn Page. Plain developer footage between our cover and end card. Media is read from the owner Desktop: Social Queue/2026-12-11 - Icon X reel/01 - Icon X Hikkaduwa reel/. Safe to re-run: skips rows whose permalink is already logged.
//   Run with NODE_ENV=production:  npx tsx scripts/_add-icon-x-reel-2026-12-11-social.ts
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { config as loadEnv } from 'dotenv'
loadEnv({ path: path.join(process.cwd(), '.env.local') })
const cfg = ((await import('../payload.config')) as any).default
const { getPayload } = await import('payload')
const { mirrorToR2 } = await import('../src/lib/listing-import/mirror')
const payload = await getPayload({ config: cfg })
const D = path.join(os.homedir(), 'Desktop', 'Social Queue', '2026-12-11 - Icon X reel', '01 - Icon X Hikkaduwa reel')
const slug = 'icon-x-hikkaduwa', ig = 'Dg1PtkYIsb8', tt = '7718241491214241044', fb = '2554983411653306', li = '7537347151887085568'
const rec = (await payload.find({ collection: 'projects', where: { slug: { equals: slug } }, limit: 1, depth: 0, overrideAccess: true } as any)).docs[0] as any
if (!rec) throw new Error(slug + ' missing')
const caption = fs.readFileSync(path.join(D, 'caption.txt'), 'utf8').trim()
const base = `projects/${slug}/social/${slug}_2026-12-11`
const mediaUrl = await mirrorToR2(`${base}_reel.mp4`, fs.readFileSync(path.join(D, 'reel.mp4')), 'video/mp4')
const thumb = await mirrorToR2(`${base}_reel-cover.png`, fs.readFileSync(path.join(D, 'cover.png')), 'image/png')
const details: any = { format: 'reel 20.2s, our cover and end card (George voice) around plain footage from the developer, no text or voice over the footage', location: 'Hikkaduwa', tiktokLocation: 'Hikkaduwa', cover: thumb, listingType: 'project' }
const rows = [
  { platform: 'instagram', externalId: ig, permalink: `https://www.instagram.com/lankanewhomes/reel/${ig}/` },
  { platform: 'tiktok', externalId: tt, permalink: `https://www.tiktok.com/@lankanewhomes/video/${tt}` },
  { platform: 'facebook', externalId: fb, permalink: `https://www.facebook.com/reel/${fb}` },
  { platform: 'linkedin', externalId: li, permalink: `https://www.linkedin.com/feed/update/urn:li:activity:${li}/` },
]
for (const r of rows) {
  const ex = await payload.find({ collection: 'social-posts', where: { permalink: { equals: r.permalink } }, limit: 1, depth: 0, overrideAccess: true })
  if (ex.docs.length) { console.log(r.platform, 'already logged', ex.docs[0].id); continue }
  const doc = await payload.create({ collection: 'social-posts', overrideAccess: true, data: { project: rec.id, kind: 'reel', status: 'published', source: 'manual', matchedBy: 'link', triggeredBy: 'manual', mediaUrl, thumbnailUrl: thumb, postedAt: new Date().toISOString(), details, caption, ...r } as any })
  console.log('created', slug, r.platform, doc.id)
}
process.exit(0)
