/* eslint-disable @typescript-eslint/no-explicit-any -- one-off script */
// Logs the 4 reels made and posted 2026-12-17 on Instagram, TikTok, the Facebook Page and the LinkedIn Page: Mantra Kandy and Ru Residencies Nugegoda (projects), The Kingdom Matara and The Highway Kottawa (lands). Facebook captions carry no web link (Facebook's free limit of 8 links a month was used up), so Facebook rows log caption-fb.txt. Several Facebook/LinkedIn posts and The Highway's Instagram were redone by hand after the paced run stopped; each was checked live once. Media is read from the owner Desktop: Social Queue/2026-12-17 - 4 reels (2 project + 2 land)/. Safe to re-run: skips rows whose permalink is already logged.
//   Run with NODE_ENV=production:  npx tsx scripts/_add-4-reels-2026-12-17-social.ts
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { config as loadEnv } from 'dotenv'
loadEnv({ path: path.join(process.cwd(), '.env.local') })
const cfg = ((await import('../payload.config')) as any).default
const { getPayload } = await import('payload')
const { mirrorToR2 } = await import('../src/lib/listing-import/mirror')
const payload = await getPayload({ config: cfg })
const Q = path.join(os.homedir(), 'Desktop', 'Social Queue', '2026-12-17 - 4 reels (2 project + 2 land)')
const items = [
  { dir: '01 - Mantra Kandy reel', slug: 'mantra-kandy', type: 'project', location: 'Digana', tt_loc: 'Digana', ig: 'DhDmCRlICOv', tt: '7720309620350323989', fb: '1901236247696201', li: '7539366249215131648' },
  { dir: '02 - Ru Residencies Nugegoda reel', slug: 'ru-residencies-nugegoda', type: 'project', location: 'Nugegoda', tt_loc: 'Nugegoda', ig: 'DhDpdBmoOy5', tt: '7720317208076881204', fb: '1490918749118598', li: '7539376281751052289' },
  { dir: '03 - The Kingdom Matara land reel', slug: 'the-kingdom-matara', type: 'land', location: 'Matara', tt_loc: 'Matara', ig: 'DhDs7aLoDqh', tt: '7720325083088391445', fb: '2853205221742410', li: '7539382475073114112' },
  { dir: '04 - The Highway Kottawa land reel', slug: 'the-highway', type: 'land', location: 'Kottawa', tt_loc: 'Kottawa Town', ig: 'DhDyPEJoI6u', tt: '7720336942776372500', fb: '1047478237627943', li: '7539392902255247360' },
]
for (const it of items) {
  const D = path.join(Q, it.dir)
  const coll = it.type === 'land' ? 'lands' : 'projects'
  const rec = (await payload.find({ collection: coll, where: { slug: { equals: it.slug } }, limit: 1, depth: 0, overrideAccess: true } as any)).docs[0] as any
  if (!rec) throw new Error(it.slug + ' missing')
  const caption = fs.readFileSync(path.join(D, 'caption.txt'), 'utf8').trim()
  const captionFb = fs.readFileSync(path.join(D, 'caption-fb.txt'), 'utf8').trim()
  const base = `${coll}/${it.slug}/social/${it.slug}_2026-12-17`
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
