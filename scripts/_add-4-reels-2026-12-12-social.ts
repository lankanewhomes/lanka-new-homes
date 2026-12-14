/* eslint-disable @typescript-eslint/no-explicit-any -- one-off script */
// Logs the 4 reels made 2026-12-12 and posted on Instagram, TikTok, the Facebook Page and the LinkedIn Page (30 min apart, overnight 2026-12-12 to 13; Lush Grove LinkedIn retried and posted 2026-12-14): Viman (project), Tri-Zen (project), Graceland (land), Lush Grove (land). No TikTok location for Tri-Zen and Graceland (TikTok had no option; owner rule: no location if not found). Media is read from the owner Desktop: Social Queue/2026-12-12 - 4 reels (2 project + 2 land)/. Safe to re-run: skips rows whose permalink is already logged.
//   Run with NODE_ENV=production:  npx tsx scripts/_add-4-reels-2026-12-12-social.ts
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { config as loadEnv } from 'dotenv'
loadEnv({ path: path.join(process.cwd(), '.env.local') })
const cfg = ((await import('../payload.config')) as any).default
const { getPayload } = await import('payload')
const { mirrorToR2 } = await import('../src/lib/listing-import/mirror')
const payload = await getPayload({ config: cfg })
const Q = path.join(os.homedir(), 'Desktop', 'Social Queue', '2026-12-12 - 4 reels (2 project + 2 land)')
const items = [
  { dir: '01 - Viman Ja-Ela reel', slug: 'viman-ja-ela-apartments', type: 'project', location: 'Ja-Ela', tt_loc: 'Ja-Ela', ig: 'Dg3_RIcIiJI', tt: '7718637026098138420', fb: '2574674813026936', li: '7537732250566680577' },
  { dir: '02 - Tri-Zen Colombo 02 reel', slug: 'tri-zen-apartments', type: 'project', location: 'Colombo 2', tt_loc: '', ig: 'Dg4C0lzI-cH', tt: '7718645102041779476', fb: '2448306985906720', li: '7537740678517325824' },
  { dir: '03 - Graceland Karapitiya land reel', slug: 'graceland-karapitiya', type: 'land', location: 'Karapitiya', tt_loc: '', ig: 'Dg4GQKuoIbK', tt: '7718652774593907974', fb: '1194445409674022', li: '7537748092520091648' },
  { dir: '04 - Lush Grove Gampaha land reel', slug: 'lush-grove-gampaha', type: 'land', location: 'Gampaha', tt_loc: 'Gampaha', ig: 'Dg4JohTICPN', tt: '7718660396290264326', fb: '1694176982299190', li: '7538277225452838913' },
]
for (const it of items) {
  const D = path.join(Q, it.dir)
  const coll = it.type === 'land' ? 'lands' : 'projects'
  const rec = (await payload.find({ collection: coll, where: { slug: { equals: it.slug } }, limit: 1, depth: 0, overrideAccess: true } as any)).docs[0] as any
  if (!rec) throw new Error(it.slug + ' missing')
  const caption = fs.readFileSync(path.join(D, 'caption.txt'), 'utf8').trim()
  const base = `${coll}/${it.slug}/social/${it.slug}_2026-12-12`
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
