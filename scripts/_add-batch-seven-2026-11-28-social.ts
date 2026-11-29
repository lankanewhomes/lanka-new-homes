/* eslint-disable @typescript-eslint/no-explicit-any -- one-off script */
// Logs the 7 posts made 2026-11-29 from the Windows PC: 5 Kinetic Type reels (Clover Villas, Viyathpura, Vyan Villas Ella, Prime Aquaville, Luxora) and 2 carousels (Green Arcade Residencies, Rush Tower 2),
// each on Instagram, TikTok and the Facebook Page. TikTok locations used: Colombo (Clover), Pannipitiya, Ella, Kaduwela, Kiribathgoda, Kottawa Town, Dehiwala. Developers are not named in the posts.
// Media is read from the owner's Desktop: Social Queue/2026-11-28 - 7 new posts (5 reels + 2 carousels)/<dir>/. Facebook carousel permalinks cannot be read, so they use the Page URL.
// Safe to re-run: skips rows whose permalink is already logged.
//   PowerShell:  $env:NODE_ENV='production'; npx tsx scripts/_add-batch-seven-2026-11-28-social.ts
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
const ROOT = process.env.SOCIAL_QUEUE_DIR || path.join(os.homedir(), 'OneDrive', 'Desktop', 'Social Queue', '2026-11-28 - 7 new posts (5 reels + 2 carousels)')
type Job = { kind: 'reel' | 'carousel'; col: 'projects' | 'lands'; dir: string; slug: string; secs?: string; location: string; ig: string; tt?: string; fb?: string; fbPage?: boolean }
const jobs: Job[] = [
  { kind: 'reel', col: 'projects', dir: '01 - Clover Villas reel', slug: 'clover-thalawathugoda', secs: '34.8', location: 'Thalawathugoda, Sri Lanka', ig: 'DgUCTICoQmT', tt: '7713470091752525076', fb: '1112193831633618' },
  { kind: 'reel', col: 'projects', dir: '02 - Viyathpura Pannipitiya reel', slug: 'viyathpura-pannipitiya', secs: '39.7', location: 'Pannipitiya, Sri Lanka', ig: 'DgUC0ckItiT', tt: '7713461488429681940', fb: '1453992323036024' },
  { kind: 'reel', col: 'projects', dir: '03 - Vyan Villas Ella reel', slug: 'vyan-villas-ella', secs: '39.1', location: 'Ella, Sri Lanka', ig: 'DgUDWIkIwX2', tt: '7713462365139766549', fb: '29968593372726581' },
  { kind: 'reel', col: 'lands', dir: '04 - Prime Aquaville Weliwita land reel', slug: 'prime-aquaville-weliwita', secs: '40.8', location: 'Kaduwela, Sri Lanka', ig: 'DgUD2H6IzZw', tt: '7713463317867580693', fb: '1092306240499106' },
  { kind: 'reel', col: 'lands', dir: '05 - Luxora Kiribathgoda land reel', slug: 'luxora-kiribathgoda', secs: '37', location: 'Kiribathgoda, Sri Lanka', ig: 'DgUEV5zooNg', tt: '7713464144975908097', fb: '1850335232901245' },
  { kind: 'carousel', col: 'projects', dir: '06 - Green Arcade Residencies carousel', slug: 'green-arcade-residencies-kottawa', location: 'Kottawa, Sri Lanka', ig: 'DgUJVRFjoND', tt: '7713471762549263636', fbPage: true },
  { kind: 'carousel', col: 'projects', dir: '07 - Rush Tower 2 carousel', slug: 'rush-tower-2-dehiwala', location: 'Dehiwala, Sri Lanka', ig: 'DgUJmvijo4c', tt: '7713472230142856469', fbPage: true },
]
for (const j of jobs) {
  const D = path.join(ROOT, j.dir)
  const rec = (await payload.find({ collection: j.col, where: { slug: { equals: j.slug } }, limit: 1, depth: 0, overrideAccess: true } as any)).docs[0] as any
  if (!rec) throw new Error(j.slug + ' missing')
  const caption = fs.readFileSync(path.join(D, 'caption.txt'), 'utf8').trim()
  const fbCaption = fs.readFileSync(path.join(D, 'caption-fb.txt'), 'utf8').trim()
  const base = `${j.col}/${j.slug}/social/${j.slug}_batch-2026-11-28`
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
  const details: any = { format: j.kind === 'reel' ? `reel ${j.secs}s, Kinetic Type ${land ? 'land ' : ''}reel with feature and benefit lines and George voice` : `carousel ${images!.length} slides, capital-letter lines`, location: j.location, cover: j.kind === 'reel' ? thumb : undefined, images, listingType: land ? 'land' : 'project', ...(land ? { landSlug: j.slug, landId: rec.id } : {}) }
  const rows: any[] = [{ platform: 'instagram', externalId: j.ig, permalink: `https://www.instagram.com/lankanewhomes/${j.kind === 'reel' ? 'reel' : 'p'}/${j.ig}/`, caption }]
  if (j.tt) rows.push({ platform: 'tiktok', externalId: j.tt, permalink: `https://www.tiktok.com/@lankanewhomes/video/${j.tt}`, caption })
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
