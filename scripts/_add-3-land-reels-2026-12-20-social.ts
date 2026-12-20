/* eslint-disable @typescript-eslint/no-explicit-any -- one-off script */
// Logs the 3 new-land reels made 2026-12-18 and posted 2026-12-20 8:47-9:59 AM Toronto (owner: "post the land reels") on Instagram, TikTok, the Facebook Page and the LinkedIn Page: Rose Wood Hapugala, Highway Corridor 2 Dodangoda, City Gate Kuliyapitiya. Facebook captions carry no web link (owner OK 2026-12-18), so Facebook rows log caption-fb.txt. TikTok found no place tag for Dodangoda, so it went without one. Media is read from the owner Desktop: Social Queue/2026-12-18 - 3 new land reels/. Safe to re-run: skips rows whose permalink is already logged.
//   Run with NODE_ENV=production:  npx tsx scripts/_add-3-land-reels-2026-12-20-social.ts
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { config as loadEnv } from 'dotenv'
loadEnv({ path: path.join(process.cwd(), '.env.local') })
const cfg = ((await import('../payload.config')) as any).default
const { getPayload } = await import('payload')
const { mirrorToR2 } = await import('../src/lib/listing-import/mirror')
const payload = await getPayload({ config: cfg })
const Q = path.join(os.homedir(), 'Desktop', 'Social Queue', '2026-12-18 - 3 new land reels')
const items = [
  { dir: '01 - Rose Wood Hapugala land reel', slug: 'rose-wood-hapugala', type: 'land', location: 'Galle', tt_loc: 'Galle', ig: 'DhLDItkoYE4', tt: '7721383907190492437', fb: '1729196642137636', li: '7540417474719068160' },
  { dir: '02 - Highway Corridor 2 Dodangoda land reel', slug: 'highway-corridor-2-dodangoda', type: 'land', location: 'Dodangoda', tt_loc: '', ig: 'DhLGlXKI2aD', tt: '7721391602207296789', fb: '3029500444075634', li: '7540422588754251776' },
  { dir: '03 - City Gate Kuliyapitiya land reel', slug: 'city-gate-kuliyapitiya', type: 'land', location: 'Kuliyapitiya', tt_loc: 'Kuliyapitiya', ig: 'DhLKCPQIqS3', tt: '7721399526006787349', fb: '2181244832751874', li: '7540430519822454784' },
]
for (const it of items) {
  const D = path.join(Q, it.dir)
  const coll = it.type === 'land' ? 'lands' : 'projects'
  const rec = (await payload.find({ collection: coll, where: { slug: { equals: it.slug } }, limit: 1, depth: 0, overrideAccess: true } as any)).docs[0] as any
  if (!rec) throw new Error(it.slug + ' missing')
  const caption = fs.readFileSync(path.join(D, 'caption.txt'), 'utf8').trim()
  const captionFb = fs.readFileSync(path.join(D, 'caption-fb.txt'), 'utf8').trim()
  const base = `${coll}/${it.slug}/social/${it.slug}_2026-12-18`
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
