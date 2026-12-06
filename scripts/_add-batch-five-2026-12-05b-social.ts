/* eslint-disable @typescript-eslint/no-explicit-any -- one-off script */
// Logs the 6 reels made 2026-12-05 (4 projects: Jewel Court Dehiwala, Lake Road Battaramulla, Nova Resort Apartments Rajagiriya, Mon Vie Colombo 05; 2 lands: Kings Garden Wadduwa, The Signature Piliyandala) and posted 2026-12-05 from the Windows PC on Instagram, TikTok and the Facebook Page.
// Locations: Instagram and Facebook used the town. TikTok had no Colombo 5 option, so Mon Vie went up without a TikTok location (owner rule 2026-12-05: no location if the right one is not found). Facebook reels carry no location chip.
// Media is read from the owner Desktop: Social Queue/2026-12-05 - 6 reels (4 project + 2 land)/<dir>/. Safe to re-run: skips rows whose permalink is already logged.
//   Run from PowerShell with SOCIAL_QUEUE_DIR set to that folder and NODE_ENV=production:  npx tsx scripts/_add-batch-six-2026-12-05-social.ts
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
const ROOT = process.env.SOCIAL_QUEUE_DIR || path.join(os.homedir(), 'Desktop', 'Social Queue', '2026-12-05 - 5 project reels (carousel projects)')
type Job = { kind: 'reel' | 'carousel'; col: 'projects' | 'lands'; dir: string; slug: string; secs?: string; location: string; ttLocation: string | null; ig?: string; tt?: string; fb?: string; fbPage?: boolean }
const jobs: Job[] = [
  { kind: 'reel', col: 'projects', dir: '01 - Green Arcade Kottawa reel', slug: 'green-arcade-residencies-kottawa', secs: '45.2', location: 'Kottawa', ttLocation: 'Kottawa Town', ig: 'DglRVyyo9ZX', tt: '7715943591687851265', fb: '1630331174970089' },
  { kind: 'reel', col: 'projects', dir: '02 - Crescendo Malabe reel', slug: 'crescendo-apartments-malabe', secs: '42.0', location: 'Malabe', ttLocation: 'Malabe', ig: 'DglRyhaogs9', tt: '7715944258082966805', fb: '2136538277033488' },
  { kind: 'reel', col: 'projects', dir: '03 - Harbour View Colombo 13 reel', slug: 'harbour-view-residencies-colombo-13', secs: '34.3', location: 'Colombo 13', ttLocation: null, ig: 'DglSNisI1pO', tt: '7715944906895740180', fb: '1676909467156790' },
  { kind: 'reel', col: 'projects', dir: '04 - Seaview Heights Mount Lavinia reel', slug: 'seaview-heights-mount-lavinia', secs: '43.1', location: 'Mount Lavinia', ttLocation: 'Mount Lavinia', ig: 'DglSlbLInCG', tt: '7715945695743593780', fb: '1632027961548707' },
  { kind: 'reel', col: 'projects', dir: '05 - Layards Breeze Colombo 04 reel', slug: 'layards-breeze-colombo-04', secs: '42.7', location: 'Colombo 4', ttLocation: null, ig: 'Dglwvb6IzMf', tt: '7715946360272407828', fb: '1818794349231540' },
]
for (const j of jobs) {
  const D = path.join(ROOT, j.dir)
  const rec = (await payload.find({ collection: j.col, where: { slug: { equals: j.slug } }, limit: 1, depth: 0, overrideAccess: true } as any)).docs[0] as any
  if (!rec) throw new Error(j.slug + ' missing')
  const caption = fs.readFileSync(path.join(D, 'caption.txt'), 'utf8').trim()
  const fbCaption = fs.readFileSync(path.join(D, 'caption-fb.txt'), 'utf8').trim()
  const base = `${j.col}/${j.slug}/social/${j.slug}_batch-2026-12-05b`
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
  const rows: any[] = []
  if (j.ig) rows.push({ platform: 'instagram', externalId: j.ig, permalink: `https://www.instagram.com/lankanewhomes/${j.kind === 'reel' ? 'reel' : 'p'}/${j.ig}/`, caption })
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
