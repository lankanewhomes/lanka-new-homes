/* eslint-disable @typescript-eslint/no-explicit-any -- one-off script */
// Logs the 6 project reels made 2026-12-03 (rebuilt 2026-12-04 with sharper developer photos) and posted 2026-12-04 from the Windows PC on Instagram, TikTok and the Facebook Page:
// Greendale Retirement Cottages and Apartments (Athurugiriya), The Palace Gampaha, The Residence Samagi Mawatha (Thalawathugoda), Rudra Wellness Retreat and Panimozhi Club House (Kalkudah). Developers are not named in the posts.
// Locations: Instagram and Facebook used the town. TikTok had no Thalawathugoda or Kalkudah, so it used Colombo (Residence) and Batticaloa (Rudra, Panimozhi). Facebook reels carry no location.
// Media is read from the owner Desktop: Social Queue/2026-12-03 - 6 project reels/<dir>/. Safe to re-run: skips rows whose permalink is already logged.
//   Run from PowerShell with SOCIAL_QUEUE_DIR set to the Social Queue 2026-12-03 folder and NODE_ENV=production:  npx tsx scripts/_add-batch-six-2026-12-03-social.ts
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { config as loadEnv } from 'dotenv'
loadEnv({ path: path.join(process.cwd(), '.env.local') })
const cfg = ((await import('../payload.config')) as any).default
const { getPayload } = await import('payload')
const { mirrorToR2 } = await import('../src/lib/listing-import/mirror')
const payload = await getPayload({ config: cfg })
const FBPAGE = 'https://www.facebook.com/lankanewhomes'
const ROOT = process.env.SOCIAL_QUEUE_DIR || path.join(os.homedir(), 'Desktop', 'Social Queue', '2026-12-03 - 6 project reels')
type Job = { kind: 'reel' | 'carousel'; col: 'projects' | 'lands'; dir: string; slug: string; secs?: string; location: string; ttLocation: string; ig: string; tt?: string; fb?: string; fbPage?: boolean }
const jobs: Job[] = [
  { kind: 'reel', col: 'projects', dir: '01 - Greendale Retirement Cottages reel', slug: 'greendale-retirement-cottages', secs: '52.9', location: 'Athurugiriya', ttLocation: 'Athurugiriya', ig: 'DghDdB4oVtm', tt: '7715336568424287494', fb: '2653187665194946' },
  { kind: 'reel', col: 'projects', dir: '02 - Greendale Retirement Apartments reel', slug: 'greendale-retirement-apartments', secs: '47.1', location: 'Athurugiriya', ttLocation: 'Athurugiriya', ig: 'DghD4KloYlr', tt: '7715337304428121350', fb: '1625145035464663' },
  { kind: 'reel', col: 'projects', dir: '03 - The Palace Gampaha reel', slug: 'the-palace-gampaha', secs: '45.7', location: 'Gampaha, Sri Lanka', ttLocation: 'Gampaha', ig: 'DghEUUgIPxW', tt: '7715337971909659924', fb: '1149803294339106' },
  { kind: 'reel', col: 'projects', dir: '04 - The Residence Samagi Mawatha reel', slug: 'the-residence-samagi-mawatha-thalawathugoda', secs: '40.6', location: 'Thalawathugoda', ttLocation: 'Colombo', ig: 'DghEuOYIQBB', tt: '7715345587826101525', fb: '2592122084604113' },
  { kind: 'reel', col: 'projects', dir: '05 - Rudra Wellness Retreat reel', slug: 'rudra-wellness-retreat-kalkudah', secs: '39.3', location: 'Kalkudah, Sri Lanka', ttLocation: 'Batticaloa', ig: 'DghFJZJI3Wj', tt: '7715346298446023957', fb: '1445000027621031' },
  { kind: 'reel', col: 'projects', dir: '06 - Panimozhi Club House reel', slug: 'panimozhi-club-house-kalkudah', secs: '36.4', location: 'Kalkudah, Sri Lanka', ttLocation: 'Batticaloa', ig: 'DghFjWFoAZV', tt: '7715347003038780678', fb: '2132262527400829' },
]
for (const j of jobs) {
  const D = path.join(ROOT, j.dir)
  const rec = (await payload.find({ collection: j.col, where: { slug: { equals: j.slug } }, limit: 1, depth: 0, overrideAccess: true } as any)).docs[0] as any
  if (!rec) throw new Error(j.slug + ' missing')
  const caption = fs.readFileSync(path.join(D, 'caption.txt'), 'utf8').trim()
  const fbCaption = fs.readFileSync(path.join(D, 'caption-fb.txt'), 'utf8').trim()
  const base = `${j.col}/${j.slug}/social/${j.slug}_batch-2026-12-03`
  let mediaUrl: string, thumb: string, images: string[] | undefined
  if (j.kind === 'reel') {
    mediaUrl = await mirrorToR2(`${base}_reel.mp4`, fs.readFileSync(path.join(D, 'reel.mp4')), 'video/mp4')
    thumb = await mirrorToR2(`${base}_reel-cover.png`, fs.readFileSync(path.join(D, 'cover.png')), 'image/png')
  } else {
    images = []
    for (const s of fs.readdirSync(D).filter((f) => /^slide-\d+\.png$/.test(f)).sort()) images.push(await mirrorToR2(`${base}_carousel-${s}`, fs.readFileSync(path.join(D, s)), 'image/png'))
    mediaUrl = images[0]; thumb = images[0]
  }
  const land = j.col === 'lands'
  const details: any = { format: j.kind === 'reel' ? `reel ${j.secs}s, Kinetic Type ${land ? 'land ' : ''}reel with feature and benefit lines and George voice` : `carousel ${images!.length} slides, capital-letter lines`, location: j.location, tiktokLocation: j.ttLocation, cover: j.kind === 'reel' ? thumb : undefined, images, listingType: land ? 'land' : 'project', ...(land ? { landSlug: j.slug, landId: rec.id } : {}) }
  const rows: any[] = [{ platform: 'instagram', externalId: j.ig, permalink: `https://www.instagram.com/lankanewhomes/${j.kind === 'reel' ? 'reel' : 'p'}/${j.ig}/`, caption }]
  if (j.tt) rows.push({ platform: 'tiktok', externalId: j.tt, permalink: `https://www.tiktok.com/@lankanewhomes/${j.kind === 'reel' ? 'video' : 'photo'}/${j.tt}`, caption })
  if (j.fb) rows.push({ platform: 'facebook', externalId: j.fb, permalink: `https://www.facebook.com/reel/${j.fb}`, caption: fbCaption })
  if (j.fbPage) rows.push({ platform: 'facebook', externalId: '', permalink: FBPAGE, caption: fbCaption })
  for (const r of rows) {
    const ex = r.permalink === FBPAGE
      ? await payload.find({ collection: 'social-posts', where: { and: [{ platform: { equals: 'facebook' } }, { permalink: { equals: FBPAGE } }, { caption: { equals: r.caption } }] }, limit: 1, depth: 0, overrideAccess: true } as any)
      : await payload.find({ collection: 'social-posts', where: { permalink: { equals: r.permalink } }, limit: 1, depth: 0, overrideAccess: true })
    if (ex.docs.length) { console.log(r.platform, 'already logged', ex.docs[0].id); continue }
    const doc = await payload.create({ collection: 'social-posts', overrideAccess: true, data: { ...(land ? { land: rec.id } : { project: rec.id }), kind: j.kind, status: 'published', source: 'manual', matchedBy: 'link', triggeredBy: 'manual', mediaUrl, thumbnailUrl: thumb, postedAt: new Date().toISOString(), details, ...r } as any })
    console.log('created', j.slug, r.platform, doc.id)
  }
}
process.exit(0)
