/* eslint-disable @typescript-eslint/no-explicit-any -- one-off script */
// Logs the 3 land reels made 2026-12-22 (owner: "Make me some reels for the lands") and posted 12:43-1:53 PM Toronto the same day (owner: "post it") on Instagram, TikTok, the Facebook Page and the LinkedIn Page: Spice Grove Madawala Ulpotha, Blooming Garden Piliyandala, Sisil Sewana Mahawela. Facebook captions carry no web link (owner OK 2026-12-18). Media is read from the owner Desktop: Social Queue/2026-12-22 - 3 land reels/. Safe to re-run: skips rows whose permalink is already logged.
//   Run with NODE_ENV=production:  npx tsx scripts/_add-3-land-reels-2026-12-22-social.ts
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { config as loadEnv } from 'dotenv'
loadEnv({ path: path.join(process.cwd(), '.env.local') })
const cfg = ((await import('../payload.config')) as any).default
const { getPayload } = await import('payload')
const { mirrorToR2 } = await import('../src/lib/listing-import/mirror')
const payload = await getPayload({ config: cfg })
const Q = path.join(os.homedir(), 'Desktop', 'Social Queue', '2026-12-22 - 3 land reels')
const items = [
  { dir: '01 - Spice Grove Matale land reel', slug: 'spice-grove-madawala-ulpotha', type: 'land', location: 'Matale', tt_loc: 'Matale', ig: 'DhQnuYDooXn', tt: '7722186950664408326', fb: '1052091197171620', li: '7541199608694153217' },
  { dir: '02 - Blooming Garden Piliyandala land reel', slug: 'blooming-garden-piliyandala', type: 'land', location: 'Piliyandala', tt_loc: 'Piliyandala', ig: 'DhQrLLPIlMW', tt: '7722194793480064262', fb: '1230609629919834', li: '7541207368618119168' },
  { dir: '03 - Sisil Sewana Mahawela land reel', slug: 'sisil-sewana-mahawela', type: 'land', location: 'Matale', tt_loc: 'Matale', ig: 'DhQulJ7ooeg', tt: '7722202179691384084', fb: '2587136681697551', li: '7541214208743542784' },
]
for (const it of items) {
  const D = path.join(Q, it.dir)
  const coll = it.type === 'land' ? 'lands' : 'projects'
  const rec = (await payload.find({ collection: coll, where: { slug: { equals: it.slug } }, limit: 1, depth: 0, overrideAccess: true } as any)).docs[0] as any
  if (!rec) throw new Error(it.slug + ' missing')
  const caption = fs.readFileSync(path.join(D, 'caption.txt'), 'utf8').trim()
  const captionFb = fs.readFileSync(path.join(D, 'caption-fb.txt'), 'utf8').trim()
  const base = `${coll}/${it.slug}/social/${it.slug}_2026-12-22`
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
