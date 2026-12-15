/* eslint-disable @typescript-eslint/no-explicit-any -- one-off script */
// Logs the 2 reels made and posted 2026-12-15 on Instagram, TikTok, the Facebook Page and the LinkedIn Page: Skyhaus Colombo 07 (project) and Isla Hokandara (land). Skyhaus Facebook was re-posted by hand after the first attempt did not publish. TikTok location for Skyhaus was not checked after posting (logged empty); Isla had no TikTok option. Media is read from the owner Desktop: Social Queue/2026-12-15 - 2 reels (1 project + 1 land)/. Safe to re-run: skips rows whose permalink is already logged.
//   Run with NODE_ENV=production:  npx tsx scripts/_add-2-reels-2026-12-15-social.ts
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { config as loadEnv } from 'dotenv'
loadEnv({ path: path.join(process.cwd(), '.env.local') })
const cfg = ((await import('../payload.config')) as any).default
const { getPayload } = await import('payload')
const { mirrorToR2 } = await import('../src/lib/listing-import/mirror')
const payload = await getPayload({ config: cfg })
const Q = path.join(os.homedir(), 'Desktop', 'Social Queue', '2026-12-15 - 2 reels (1 project + 1 land)')
const items = [
  { dir: '01 - Skyhaus Colombo 07 reel', slug: 'skyhaus-colombo-07', type: 'project', location: 'Colombo 7', tt_loc: '', ig: 'Dg_Fd4Bomi-', tt: '7719659787474013460', fb: '2106816616705618', li: '7538731621043089409' },  { dir: '02 - Isla Hokandara land reel', slug: 'isla-hokandara', type: 'land', location: 'Hokandara', tt_loc: '', ig: 'Dg_I395IvBl', tt: '7719667520013094196', fb: '3150906861907455', li: '7538739058785824768' },
]
for (const it of items) {
  const D = path.join(Q, it.dir)
  const coll = it.type === 'land' ? 'lands' : 'projects'
  const rec = (await payload.find({ collection: coll, where: { slug: { equals: it.slug } }, limit: 1, depth: 0, overrideAccess: true } as any)).docs[0] as any
  if (!rec) throw new Error(it.slug + ' missing')
  const caption = fs.readFileSync(path.join(D, 'caption.txt'), 'utf8').trim()
  const base = `${coll}/${it.slug}/social/${it.slug}_2026-12-15`
  const mediaUrl = await mirrorToR2(`${base}_reel.mp4`, fs.readFileSync(path.join(D, 'reel.mp4')), 'video/mp4')
  const thumb = await mirrorToR2(`${base}_reel-cover.png`, fs.readFileSync(path.join(D, 'cover.png')), 'image/png')
  const details: any = { format: 'reel, brand-guide look, George voice', location: it.location, tiktokLocation: it.tt_loc, cover: thumb, listingType: it.type }
  const rows = [
    { platform: 'instagram', externalId: it.ig, permalink: `https://www.instagram.com/lankanewhomes/reel/${it.ig}/` },
    { platform: 'tiktok', externalId: it.tt, permalink: `https://www.tiktok.com/@lankanewhomes/video/${it.tt}` },
    { platform: 'facebook', externalId: it.fb, permalink: `https://www.facebook.com/reel/${it.fb}` },
    { platform: 'linkedin', externalId: it.li, permalink: `https://www.linkedin.com/feed/update/urn:li:activity:${it.li}/` },
  ]
  for (const r of rows) {
    const ex = await payload.find({ collection: 'social-posts', where: { permalink: { equals: r.permalink } }, limit: 1, depth: 0, overrideAccess: true })
    if (ex.docs.length) { console.log(r.platform, 'already logged', ex.docs[0].id); continue }
    const rel = it.type === 'land' ? { land: rec.id } : { project: rec.id }
    const doc = await payload.create({ collection: 'social-posts', overrideAccess: true, data: { ...rel, kind: 'reel', status: 'published', source: 'manual', matchedBy: 'link', triggeredBy: 'manual', mediaUrl, thumbnailUrl: thumb, postedAt: new Date().toISOString(), details, caption, ...r } as any })
    console.log('created', it.slug, r.platform, doc.id)
  }
}
process.exit(0)
