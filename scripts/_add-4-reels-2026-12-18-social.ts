/* eslint-disable @typescript-eslint/no-explicit-any -- one-off script */
// Logs the 4 reels made and posted 2026-12-18 (owner: "find any and create more reels") on Instagram, TikTok, the Facebook Page and the LinkedIn Page: Canterbury Crest Piliyandala and Villa Senehasa (projects), The Regal Ratmalana and Urban Centre Walasmulla (lands). Facebook captions carry no web link (owner 2026-12-18: "if you cant post links on facebook dont worry"), so Facebook rows log caption-fb.txt. TikTok found no place tag for Ratmalana or Walasmulla, so those two went without one. Media is read from the owner Desktop: Social Queue/2026-12-18 - 4 reels (2 project + 2 land)/. Safe to re-run: skips rows whose permalink is already logged.
//   Run with NODE_ENV=production:  npx tsx scripts/_add-4-reels-2026-12-18-social.ts
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { config as loadEnv } from 'dotenv'
loadEnv({ path: path.join(process.cwd(), '.env.local') })
const cfg = ((await import('../payload.config')) as any).default
const { getPayload } = await import('payload')
const { mirrorToR2 } = await import('../src/lib/listing-import/mirror')
const payload = await getPayload({ config: cfg })
const Q = path.join(os.homedir(), 'Desktop', 'Social Queue', '2026-12-18 - 4 reels (2 project + 2 land)')
const items = [
  { dir: '01 - Canterbury Crest Piliyandala reel', slug: 'canterbury-crest', type: 'project', location: 'Piliyandala', tt_loc: 'Piliyandala', ig: 'DhGYuoeIpct', tt: '7720712240969551156', fb: '1835422361025809', li: '7539761124834156544' },
  { dir: '02 - Villa Senehasa south coast reel', slug: 'villa-senehasa', type: 'project', location: 'Hiriketiya', tt_loc: 'Hiriketiya', ig: 'DhGcMv8okt_', tt: '7720721616614821121', fb: '1730746305423430', li: '7539766364568436736' },
  { dir: '03 - The Regal Ratmalana land reel', slug: 'the-regal-ratmalana', type: 'land', location: 'Ratmalana', tt_loc: '', ig: 'DhGfmHqo8Lh', tt: '7720727506663247124', fb: '1711159420564312', li: '7539774250375827456' },
  { dir: '04 - Urban Centre Walasmulla land reel', slug: 'urban-centre-walasmulla', type: 'land', location: 'Walasmulla', tt_loc: '', ig: 'DhGjGQNoG1G', tt: '7720735404214848789', fb: '1706439897493801', li: '7539782096634937344' },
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
