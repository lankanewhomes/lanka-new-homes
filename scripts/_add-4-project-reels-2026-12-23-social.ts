/* eslint-disable @typescript-eslint/no-explicit-any -- one-off script */
// Logs the 4 project reels made 2026-12-23 (owner: "work on social thread for any porjects reel which we have not post it") and posted 1:03-2:43 AM Toronto the same day (owner: "post it") on Instagram, TikTok, the Facebook Page and the LinkedIn Page: Platinum 10 Negombo, Ramanathan Avenue Dehiwala, Ultima Residencies Kadawatha, Barrington Towers Dehiwala. Facebook captions carry no web link (owner OK 2026-12-18). Media is read from the owner Desktop: Social Queue/2026-12-23 - 4 project reels/. Safe to re-run: skips rows whose permalink is already logged.
//   Run with NODE_ENV=production:  npx tsx scripts/_add-4-project-reels-2026-12-23-social.ts
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { config as loadEnv } from 'dotenv'
loadEnv({ path: path.join(process.cwd(), '.env.local') })
const cfg = ((await import('../payload.config')) as any).default
const { getPayload } = await import('payload')
const { mirrorToR2 } = await import('../src/lib/listing-import/mirror')
const payload = await getPayload({ config: cfg })
const Q = path.join(os.homedir(), 'Desktop', 'Social Queue', '2026-12-23 - 4 project reels')
const items = [
  { dir: "01 - Platinum 10 Negombo reel", slug: "platinum-10-negombo", type: "project", location: "Negombo", tt_loc: "Negombo", ig: "DhR8Y78oCh_", tt: "7722377533584346388", fb: "1173930035497150", li: "7541386787508768768" },
  { dir: "02 - Ramanathan Avenue Dehiwala reel", slug: "ramanathan-avenue-dehiwala", type: "project", location: "Dehiwala", tt_loc: "Dehiwala", ig: "DhR_zW-IQFX", tt: "7722385048061726004", fb: "1586686196600159", li: "7541392685090349056" },
  { dir: "03 - Ultima Residencies Kadawatha reel", slug: "ultima-kadawatha", type: "project", location: "Kadawatha", tt_loc: "Kadawatha", ig: "DhSDS8UoNlu", tt: "7722392941435686164", fb: "1972475913720087", li: "7541400397245059072" },
  { dir: "04 - Barrington Towers Dehiwala reel", slug: "barrington-towers", type: "project", location: "Dehiwala", tt_loc: "Dehiwala", ig: "DhSGsL1IdF_", tt: "7722400675744812309", fb: "30279940754931576", li: "7541408063061278720" },
]
for (const it of items) {
  const D = path.join(Q, it.dir)
  const coll = it.type === 'land' ? 'lands' : 'projects'
  const rec = (await payload.find({ collection: coll, where: { slug: { equals: it.slug } }, limit: 1, depth: 0, overrideAccess: true } as any)).docs[0] as any
  if (!rec) throw new Error(it.slug + ' missing')
  const caption = fs.readFileSync(path.join(D, 'caption.txt'), 'utf8').trim()
  const captionFb = fs.readFileSync(path.join(D, 'caption-fb.txt'), 'utf8').trim()
  const base = `${coll}/${it.slug}/social/${it.slug}_2026-12-23`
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
