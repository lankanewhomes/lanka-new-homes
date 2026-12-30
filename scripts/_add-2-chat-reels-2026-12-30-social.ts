/* eslint-disable @typescript-eslint/no-explicit-any -- one-off script */
// Logs the 2 WhatsApp-style chat reels (owner 2026-12-30: 'i like the text chat', 'change Amaya to Rupan', 'i want the chat to feel like whats app', 'if alrait not posted before please post it', 'or elizabth') posted 9:58-10:36 PM Toronto 2026-12-29 on Instagram, TikTok, the Facebook Page and the LinkedIn Page: Altair Colombo 2 and The Elizabeth Colombo 7 (neither posted before). TikTok had no Colombo 2 or Colombo 7 place, so no location there (owner rule). Facebook captions carry no web link. Media is read from the owner Desktop: Social Queue/2026-12-30 - Altair WhatsApp reel and 2026-12-30 - Elizabeth WhatsApp reel. Safe to re-run: skips rows whose permalink is already logged.
//   Run with NODE_ENV=production:  npx tsx scripts/_add-2-chat-reels-2026-12-30-social.ts
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { config as loadEnv } from 'dotenv'
loadEnv({ path: path.join(process.cwd(), '.env.local') })
const cfg = ((await import('../payload.config')) as any).default
const { getPayload } = await import('payload')
const { mirrorToR2 } = await import('../src/lib/listing-import/mirror')
const payload = await getPayload({ config: cfg })
const Q = path.join(os.homedir(), 'Desktop', 'Social Queue', '2026-12-30 - Altair WhatsApp reel')
const items = [
  { q: '2026-12-30 - Altair WhatsApp reel', dir: '01 - Altair Colombo 2 reel', slug: 'altair-colombo-02', type: 'project', location: 'Colombo 2', tt_loc: '', ig: 'Dhjozinoc5x', tt: '7724927181758975252', fb: '1249263274530592', li: '7543875062521610240' },
  { q: '2026-12-30 - Elizabeth WhatsApp reel', dir: '01 - The Elizabeth Colombo 7 reel', slug: 'the-elizabeth-colombo-07', type: 'project', location: 'Colombo 7', tt_loc: '', ig: 'DhjsPXdor3q', tt: '7724934947940732166', fb: '3093868270962740', li: '7543882680699080704' },
]
for (const it of items) {
  const D = path.join(Q, '..', it.q, it.dir)
  const coll = it.type === 'land' ? 'lands' : 'projects'
  const rec = (await payload.find({ collection: coll, where: { slug: { equals: it.slug } }, limit: 1, depth: 0, overrideAccess: true } as any)).docs[0] as any
  if (!rec) throw new Error(it.slug + ' missing')
  const caption = fs.readFileSync(path.join(D, 'caption.txt'), 'utf8').trim()
  const captionFb = fs.readFileSync(path.join(D, 'caption-fb.txt'), 'utf8').trim()
  const base = `${coll}/${it.slug}/social/${it.slug}_2026-12-30`
  const mediaUrl = await mirrorToR2(`${base}_reel.mp4`, fs.readFileSync(path.join(D, 'reel.mp4')), 'video/mp4')
  const thumb = await mirrorToR2(`${base}_reel-cover.png`, fs.readFileSync(path.join(D, 'cover.png')), 'image/png')
  const details: any = { format: 'reel, WhatsApp-style chat look, Kokoro voice', location: it.location, tiktokLocation: it.tt_loc, cover: thumb, listingType: it.type }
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
