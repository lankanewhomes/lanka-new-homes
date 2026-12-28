/* eslint-disable @typescript-eslint/no-explicit-any -- one-off script */
// Logs the 4 project reels made 2026-12-28 (owner: "create me more reels", "choose i needs projects") and posted 12:57-2:35 AM Toronto the same day (owner: "post it") on Instagram, TikTok, the Facebook Page and the LinkedIn Page: J'Adore Negombo, Emerita Kelaniya, Iconic Galaxy Rajagiriya, Blue Meridian Villa Wattala. TikTok hashtags typed word by word (tt-pc-w.cjs). Facebook captions carry no web link (owner OK 2026-12-18). Media is read from the owner Desktop: Social Queue/2026-12-28 - 4 project reels/. Safe to re-run: skips rows whose permalink is already logged.
//   Run with NODE_ENV=production:  npx tsx scripts/_add-4-project-reels-2026-12-28-social.ts
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { config as loadEnv } from 'dotenv'
loadEnv({ path: path.join(process.cwd(), '.env.local') })
const cfg = ((await import('../payload.config')) as any).default
const { getPayload } = await import('payload')
const { mirrorToR2 } = await import('../src/lib/listing-import/mirror')
const payload = await getPayload({ config: cfg })
const Q = path.join(os.homedir(), 'Desktop', 'Social Queue', '2026-12-28 - 4 project reels')
const items = [
  { dir: "01 - J'Adore Negombo reel", slug: "j-adore-negombo", type: "project", location: "Negombo", tt_loc: "Negombo", ig: "Dhezq7TIuGm", tt: "7724231454128934165", fb: "1809544400141407", li: "7543196076162428928" },
  { dir: "02 - Emerita Kelaniya reel", slug: "emerita-kelaniya", type: "project", location: "Kelaniya", tt_loc: "Kelaniya", ig: "Dhe3CUOoHhH", tt: "7724238945277512961", fb: "1431329376741240", li: "7543203251807207424" },
  { dir: "03 - Iconic Galaxy Rajagiriya reel", slug: "iconic-galaxy-rajagiriya", type: "project", location: "Rajagiriya", tt_loc: "Rajagiriya", ig: "Dhe6hw4ohxz", tt: "7724246878707027221", fb: "1689432688846616", li: "7543210979959128064" },
  { dir: "04 - Blue Meridian Villa Wattala reel", slug: "blue-meridian-villa-wattala", type: "project", location: "Wattala", tt_loc: "Wattala", ig: "Dhe96kdoCJf", tt: "7724254177790004500", fb: "1820706589038977", li: "7543217986690564096" },
]
for (const it of items) {
  const D = path.join(Q, it.dir)
  const coll = it.type === 'land' ? 'lands' : 'projects'
  const rec = (await payload.find({ collection: coll, where: { slug: { equals: it.slug } }, limit: 1, depth: 0, overrideAccess: true } as any)).docs[0] as any
  if (!rec) throw new Error(it.slug + ' missing')
  const caption = fs.readFileSync(path.join(D, 'caption.txt'), 'utf8').trim()
  const captionFb = fs.readFileSync(path.join(D, 'caption-fb.txt'), 'utf8').trim()
  const base = `${coll}/${it.slug}/social/${it.slug}_2026-12-28`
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
