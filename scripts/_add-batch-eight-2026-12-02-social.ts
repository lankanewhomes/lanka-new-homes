/* eslint-disable @typescript-eslint/no-explicit-any -- one-off script */
// Logs the 8 posts made 2026-12-02 from the Windows PC: 5 Kinetic Type reels (Maximus Malabe, Urban Valley Kottawa, Denver Kahathuduwa, Premier Kadawatha lands; Prime Villas Dalugama project)
// and 3 land carousels (Landify Homagama, Prime Superior Piliyandala, Dagny Godagama), each on Instagram, TikTok and the Facebook Page. Developers are not named in the posts.
// Locations: Instagram used the town. TikTok has no Kahathuduwa, Dalugama or Godagama, so it used Piliyandala (Denver), Colombo (Prime Villas) and Homagama (Dagny); Kottawa Town for Urban Valley. Facebook reels carry no location.
// Media is read from the owner's Desktop: Social Queue/2026-12-02 - 8 posts (7 land + 1 project)/<dir>/. Facebook carousel permalinks cannot be read, so they use the Page URL.
// Safe to re-run: skips rows whose permalink is already logged.
//   PowerShell:  $env:SOCIAL_QUEUE_DIR='C:\Users\rupan\Desktop\Social Queue\2026-12-02 - 8 posts (7 land + 1 project)'; $env:NODE_ENV='production'; npx tsx scripts/_add-batch-eight-2026-12-02-social.ts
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
const ROOT = process.env.SOCIAL_QUEUE_DIR || path.join(os.homedir(), 'Desktop', 'Social Queue', '2026-12-02 - 8 posts (7 land + 1 project)')
type Job = { kind: 'reel' | 'carousel'; col: 'projects' | 'lands'; dir: string; slug: string; secs?: string; location: string; ttLocation: string; ig: string; tt?: string; fb?: string; fbPage?: boolean }
const jobs: Job[] = [
  { kind: 'reel', col: 'lands', dir: '01 - Maximus Malabe land reel', slug: 'maximus-malabe', secs: '38.8', location: 'Malabe, Sri Lanka', ttLocation: 'Malabe', ig: 'Dgd8_m3IVzr', tt: '7714888699653229845', fb: '5110691269174237' },
  { kind: 'reel', col: 'lands', dir: '02 - Urban Valley Kottawa land reel', slug: 'urban-valley-kottawa', secs: '41.6', location: 'Kottawa, Sri Lanka', ttLocation: 'Kottawa Town', ig: 'Dgd9Z7poEdY', tt: '7714889473066044693', fb: '2218972278699352' },
  { kind: 'reel', col: 'lands', dir: '03 - Denver Kahathuduwa land reel', slug: 'denver-kahathuduwa', secs: '41.9', location: 'Kahathuduwa', ttLocation: 'Piliyandala', ig: 'Dgd92fKIWz6', tt: '7714900028006960404', fb: '1489795049753792' },
  { kind: 'reel', col: 'lands', dir: '04 - Premier Kadawatha land reel', slug: 'premier-kadawatha', secs: '41.2', location: 'Kadawatha', ttLocation: 'Kadawatha', ig: 'Dgd-RaEIHdC', tt: '7714890709538458900', fb: '2047827885898032' },
  { kind: 'reel', col: 'projects', dir: '05 - Prime Villas Dalugama reel', slug: 'prime-villas-dalugama', secs: '44.1', location: 'Dalugama, Sri Lanka', ttLocation: 'Colombo', ig: 'Dgd-r7bIqHC', tt: '7714900669580332289', fb: '1042571074780195' },
  { kind: 'carousel', col: 'lands', dir: '06 - Landify Homagama land carousel', slug: 'landify-homagama', location: 'Homagama, Sri Lanka', ttLocation: 'Homagama', ig: 'DgeCDNvFag5', tt: '7714896966127308052', fbPage: true },
  { kind: 'carousel', col: 'lands', dir: '07 - Prime Superior Piliyandala land carousel', slug: 'prime-superior-piliyandala', location: 'Piliyandala', ttLocation: 'Piliyandala', ig: 'DgeCS0ZFYWj', tt: '7714897491094719765', fbPage: true },
  { kind: 'carousel', col: 'lands', dir: '08 - Dagny Godagama land carousel', slug: 'dagny-godagama', location: 'Godagama, Sri Lanka', ttLocation: 'Homagama', ig: 'DgeCi5vlYU0', tt: '7714901218673495317', fbPage: true },
]
for (const j of jobs) {
  const D = path.join(ROOT, j.dir)
  const rec = (await payload.find({ collection: j.col, where: { slug: { equals: j.slug } }, limit: 1, depth: 0, overrideAccess: true } as any)).docs[0] as any
  if (!rec) throw new Error(j.slug + ' missing')
  const caption = fs.readFileSync(path.join(D, 'caption.txt'), 'utf8').trim()
  const fbCaption = fs.readFileSync(path.join(D, 'caption-fb.txt'), 'utf8').trim()
  const base = `${j.col}/${j.slug}/social/${j.slug}_batch-2026-12-02`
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
