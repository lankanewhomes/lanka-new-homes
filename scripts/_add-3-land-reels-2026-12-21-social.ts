/* eslint-disable @typescript-eslint/no-explicit-any -- one-off script */
// Logs the 3 land reels made and posted 2026-12-20/21 11:26 PM-12:36 AM Toronto (owner: "create 3 more reels for lands and post it") on Instagram, TikTok, the Facebook Page and the LinkedIn Page: Nature Grove Udugampola, Lake Vistas Bathalagoda, Green Vistas Panagoda. Facebook captions carry no web link (owner OK 2026-12-18). TikTok found no place tag for any of the three, so they went without one. Media is read from the owner Desktop: Social Queue/2026-12-21 - 3 land reels/. Safe to re-run: skips rows whose permalink is already logged.
//   Run with NODE_ENV=production:  npx tsx scripts/_add-3-land-reels-2026-12-21-social.ts
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { config as loadEnv } from 'dotenv'
loadEnv({ path: path.join(process.cwd(), '.env.local') })
const cfg = ((await import('../payload.config')) as any).default
const { getPayload } = await import('payload')
const { mirrorToR2 } = await import('../src/lib/listing-import/mirror')
const payload = await getPayload({ config: cfg })
const Q = path.join(os.homedir(), 'Desktop', 'Social Queue', '2026-12-21 - 3 land reels')
const items = [
  { dir: '01 - Nature Grove Udugampola land reel', slug: 'nature-grove-udugampola', type: 'land', location: 'Udugampola', tt_loc: '', ig: 'DhMnvpgoOdi', tt: '7721610505613315349', fb: '1044253398045251', li: '7540636617460367360' },
  { dir: '02 - Lake Vistas Bathalagoda land reel', slug: 'lake-vistas-bathalagoda', type: 'land', location: 'Ibbagamuwa', tt_loc: '', ig: 'DhMrJA1o03i', tt: '7721618150055283989', fb: '1971686860658079', li: '7540644004711895040' },
  { dir: '03 - Green Vistas Panagoda land reel', slug: 'green-vistas-panagoda', type: 'land', location: 'Panagoda', tt_loc: '', ig: 'DhMunNio4T5', tt: '7721625790995123457', fb: '1728100845501387', li: '7540651311265062914' },
]
for (const it of items) {
  const D = path.join(Q, it.dir)
  const coll = it.type === 'land' ? 'lands' : 'projects'
  const rec = (await payload.find({ collection: coll, where: { slug: { equals: it.slug } }, limit: 1, depth: 0, overrideAccess: true } as any)).docs[0] as any
  if (!rec) throw new Error(it.slug + ' missing')
  const caption = fs.readFileSync(path.join(D, 'caption.txt'), 'utf8').trim()
  const captionFb = fs.readFileSync(path.join(D, 'caption-fb.txt'), 'utf8').trim()
  const base = `${coll}/${it.slug}/social/${it.slug}_2026-12-21`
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
    const doc = await payload.create({ collection: 'social-posts', overrideAccess: true, data: { ...rel, kind: 'reel', status: 'published', source: 'manual', matchedBy: 'link', triggeredBy: 'manual', mediaUrl, thumbnailUrl: thumb, postedAt: new Date().toISOString(), details, caption: r.platform === 'facebook' ? captionFb : caption, ...r } as any })
    console.log('created', it.slug, r.platform, doc.id)
  }
}
process.exit(0)
