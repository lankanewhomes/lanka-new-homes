/* eslint-disable @typescript-eslint/no-explicit-any -- one-off script */
// Logs the 4 reels made 2026-12-25 (owner: "create me reels 4 reels mix of proejcts and lands") and posted 6:52-8:32 PM Toronto the same day (owner: "Post it") on Instagram, TikTok, the Facebook Page and the LinkedIn Page: 96 Legends Square Battaramulla, Bellevue Residencies Ja-Ela (projects), The Infinity Polgasowita, Village Life Homagama (lands). TikTok for 96 Legends Square was re-posted after the first try dropped the hashtag line (not posted). TikTok had no Sri Lanka place for Polgasowita, so it went out with no location. Facebook captions carry no web link (owner OK 2026-12-18). Media is read from the owner Desktop: Social Queue/2026-12-25 - 2 project + 2 land reels/. Safe to re-run: skips rows whose permalink is already logged.
//   Run with NODE_ENV=production:  npx tsx scripts/_add-4-reels-2026-12-25-social.ts
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { config as loadEnv } from 'dotenv'
loadEnv({ path: path.join(process.cwd(), '.env.local') })
const cfg = ((await import('../payload.config')) as any).default
const { getPayload } = await import('payload')
const { mirrorToR2 } = await import('../src/lib/listing-import/mirror')
const payload = await getPayload({ config: cfg })
const Q = path.join(os.homedir(), 'Desktop', 'Social Queue', '2026-12-25 - 2 project + 2 land reels')
const items = [
  { dir: "01 - 96 Legends Square Battaramulla reel", slug: "96-legends-square-battaramulla", type: "project", location: "Battaramulla", tt_loc: "Battaramulla", ig: "DhZAXJzoXSo", tt: "7723420702476340501", fb: "2909448496106332", li: "7542379244501450752" },
  { dir: "02 - Bellevue Residencies Ja-Ela reel", slug: "bellevue-residencies-ja-ela", type: "project", location: "Ja-Ela", tt_loc: "Ja-Ela", ig: "DhZD0ndIcez", tt: "7723402977288965397", fb: "2613042752496725", li: "7542386961639174144" },
  { dir: "03 - The Infinity Polgasowita land reel", slug: "the-infinity-polgasowita", type: "land", location: "Polgasowita", tt_loc: "", ig: "DhZHNOvo5mh", tt: "7723410721672826132", fb: "1616840300128231", li: "7542394673395376128" },
  { dir: "04 - Village Life Homagama land reel", slug: "village-life-homagama", type: "land", location: "Homagama", tt_loc: "Homagama", ig: "DhZKmZUIbP7", tt: "7723418300029390100", fb: "3768618753315288", li: "7542401972952416256" },
]
for (const it of items) {
  const D = path.join(Q, it.dir)
  const coll = it.type === 'land' ? 'lands' : 'projects'
  const rec = (await payload.find({ collection: coll, where: { slug: { equals: it.slug } }, limit: 1, depth: 0, overrideAccess: true } as any)).docs[0] as any
  if (!rec) throw new Error(it.slug + ' missing')
  const caption = fs.readFileSync(path.join(D, 'caption.txt'), 'utf8').trim()
  const captionFb = fs.readFileSync(path.join(D, 'caption-fb.txt'), 'utf8').trim()
  const base = `${coll}/${it.slug}/social/${it.slug}_2026-12-25`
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
