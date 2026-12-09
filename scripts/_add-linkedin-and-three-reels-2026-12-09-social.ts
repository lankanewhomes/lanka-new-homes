/* eslint-disable @typescript-eslint/no-explicit-any -- one-off script */
// 2026-12-09, after LinkedIn became a social-posts platform (migration 20261209120000): logs
//  (a) the LinkedIn Page post of the Transhub Residencies reel (its Instagram, TikTok and Facebook rows are already logged, rows 558-560), and
//  (b) the three project reels posted 2026-12-07/08 that were never logged: Cressida Resort Apartments, Canterbury Lexus Golf Apartments, Green Park Residencies,
//      on Instagram, TikTok, the Facebook Page and LinkedIn. Ids read back from each platform on 2026-12-09 (caption match).
// Reel files are read from the reels project (C:\Users\rupan\lnh-reels\out). Safe to re-run: skips rows whose permalink is already logged.
//   Run with NODE_ENV=production:  npx tsx scripts/_add-linkedin-and-three-reels-2026-12-09-social.ts
import fs from 'node:fs'
import path from 'node:path'
import { config as loadEnv } from 'dotenv'
loadEnv({ path: path.join(process.cwd(), '.env.local') })
const cfg = ((await import('../payload.config')) as any).default
const { getPayload } = await import('payload')
const { mirrorToR2 } = await import('../src/lib/listing-import/mirror')
const payload = await getPayload({ config: cfg })
const OUT = 'C:/Users/rupan/lnh-reels/out'
const ABROAD = 'Buying from the UK, Australia, Canada or the Middle East? Message us for details.'
const HOME = '#srilankaproperty #srilankarealestate #buyinsrilanka #expatinvestors #newhomes #lankanewhomes'
const cap = (text: string, slug: string, tags: string) => `${text}\n\nDetails: lankanewhomes.com/projects/${slug}\n\n${ABROAD}\n\n${tags} ${HOME}`
type Job = { slug: string; id?: string; secs?: string; location?: string; text?: string; tags?: string; ig?: string; tt?: string; fb?: string; li: string }
const jobs: Job[] = [
  { slug: 'transhub-residencies-makumbura', li: '7536418234980446208' },
  { slug: 'cressida-resort-apartments', id: 'Cressida', secs: '', location: 'Athurugiriya', tags: '#athurugiriya #colombo #apartmentsforsale', ig: 'DgqEZRgIxAj', tt: '7716631717599005953', fb: '1140919905389695', li: '7535776714560413697',
    text: 'Looking for an apartment in Athurugiriya? Cressida Resort Apartments has 392 two and three bedroom apartments of 780 to 1,060 sq ft over ground plus 5 floors, 900 m from the Athurugiriya expressway interchange, with a swimming pool, spa, indoor and outdoor gyms, a cafe, a BBQ area, a jogging track and 24-hour security, from LKR 38M.' },
  { slug: 'canterbury-lexus', id: 'CanterburyLexus', location: 'Piliyandala', tags: '#piliyandala #kahathuduwa #golfresort #colombo #apartmentsforsale', ig: 'DgqyRZtoOlw', tt: '7716735986255793428', fb: '1484945043594968', li: '7535875747131949056',
    text: 'Looking for a golf resort apartment near Colombo? Canterbury Lexus Golf Apartments in Piliyandala are ready to occupy: 2, 3 and 4 bedroom homes from 860 to 2,575 sq ft beside a 9-hole golf course, with a swimming pool, gym, spa, restaurant and daycare centre, 5 minutes to the Kahathuduwa Interchange and 20 minutes to the Colombo city limits, from LKR 47M.' },
  { slug: 'green-park-residencies-ja-ela', id: 'GreenPark', location: 'Ja-Ela', tags: '#jaela #gampaha #housesforsale #apartmentsforsale', ig: 'Dgr_zQMontW', tt: '7716909099463576853', fb: '4248185191984563', li: '7536048813346656257',
    text: 'Looking for a home in Ja-Ela? Green Park Residencies is a 15-acre gated community with houses from 1,525 sq ft, villas from 1,960 sq ft and apartments from 830 sq ft, more than 40 shared amenities including a pool, clubhouse, gym and basketball court, 24/7 security and CCTV, and 5 minutes to the expressway entrance.' },
]
for (const j of jobs) {
  const rec = (await payload.find({ collection: 'projects', where: { slug: { equals: j.slug } }, limit: 1, depth: 0, overrideAccess: true } as any)).docs[0] as any
  if (!rec) throw new Error(j.slug + ' missing')
  let mediaUrl: string, thumb: string, caption: string, details: any
  if (j.id) {
    const base = `projects/${j.slug}/social/${j.slug}_2026-12-07`
    mediaUrl = await mirrorToR2(`${base}_reel.mp4`, fs.readFileSync(`${OUT}/${j.id}-final.mp4`), 'video/mp4')
    thumb = await mirrorToR2(`${base}_reel-cover.png`, fs.readFileSync(`${OUT}/${j.id}-cover.png`), 'image/png')
    caption = cap(j.text!, j.slug, j.tags!)
    details = { format: 'reel, Kinetic Type reel with feature and benefit lines and George voice', location: j.location, cover: thumb, listingType: 'project' }
  } else {
    const prev = (await payload.find({ collection: 'social-posts', where: { and: [{ project: { equals: rec.id } }, { kind: { equals: 'reel' } }, { platform: { equals: 'tiktok' } }] }, limit: 1, depth: 0, overrideAccess: true } as any)).docs[0] as any
    if (!prev) throw new Error('no earlier reel row for ' + j.slug)
    mediaUrl = prev.mediaUrl; thumb = prev.thumbnailUrl; caption = prev.caption; details = prev.details
  }
  const rows: any[] = []
  if (j.ig) rows.push({ platform: 'instagram', externalId: j.ig, permalink: `https://www.instagram.com/lankanewhomes/reel/${j.ig}/` })
  if (j.tt) rows.push({ platform: 'tiktok', externalId: j.tt, permalink: `https://www.tiktok.com/@lankanewhomes/video/${j.tt}` })
  if (j.fb) rows.push({ platform: 'facebook', externalId: j.fb, permalink: `https://www.facebook.com/reel/${j.fb}` })
  rows.push({ platform: 'linkedin', externalId: j.li, permalink: `https://www.linkedin.com/feed/update/urn:li:activity:${j.li}/` })
  for (const r of rows) {
    const ex = await payload.find({ collection: 'social-posts', where: { permalink: { equals: r.permalink } }, limit: 1, depth: 0, overrideAccess: true })
    if (ex.docs.length) { console.log(r.platform, j.slug, 'already logged', ex.docs[0].id); continue }
    const doc = await payload.create({ collection: 'social-posts', overrideAccess: true, data: { project: rec.id, kind: 'reel', status: 'published', source: 'manual', matchedBy: 'link', triggeredBy: 'manual', mediaUrl, thumbnailUrl: thumb, postedAt: new Date().toISOString(), details, caption, ...r } as any })
    console.log('created', j.slug, r.platform, doc.id)
  }
}
process.exit(0)
