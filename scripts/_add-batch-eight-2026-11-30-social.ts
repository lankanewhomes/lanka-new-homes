/* eslint-disable @typescript-eslint/no-explicit-any -- one-off script */
// Logs the 8 posts made 2026-11-30 from the Windows PC: 4 Kinetic Type reels (Lakefront Bolgoda, Lush Dale, Velasis, The Ministry of Residencies) and 4 carousels (Greenova, Platinum Grove, Aventra, Maimoona Residencies),
// each on Instagram, TikTok and the Facebook Page. TikTok locations used: Panadura (Lakefront), Colombo (Ministry), Homagama, Rajagiriya, Dehiwala. Developers are not named in the posts.
// Media is read from the owner's Desktop: Social Queue/2026-11-30 - 8 posts (6 land + 2 project)/<dir>/. Facebook carousel permalinks cannot be read, so they use the Page URL.
// Safe to re-run: skips rows whose permalink is already logged.
//   PowerShell:  $env:NODE_ENV='production'; npx tsx scripts/_add-batch-eight-2026-11-30-social.ts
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
const ROOT = process.env.SOCIAL_QUEUE_DIR || path.join(os.homedir(), 'OneDrive', 'Desktop', 'Social Queue', '2026-11-30 - 8 posts (6 land + 2 project)')
type Job = { kind: 'reel' | 'carousel'; col: 'projects' | 'lands'; dir: string; slug: string; secs?: string; location: string; ig: string; tt?: string; fb?: string; fbPage?: boolean }
const jobs: Job[] = [
  { kind: 'reel', col: 'lands', dir: '01 - Lakefront Bolgoda land reel', slug: 'lakefront-bolgoda', secs: '35.3', location: 'Bolgoda', ig: 'DgYSESDIndi', tt: '7714089189641342229', fb: '1705421834517462' },
  { kind: 'reel', col: 'lands', dir: '02 - Lush Dale Homagama land reel', slug: 'lush-dale-homagama', secs: '32.9', location: 'Homagama', ig: 'DgYSn4roJTL', tt: '7714073020591017217', fb: '1602789258534662' },
  { kind: 'reel', col: 'lands', dir: '03 - Velasis Homagama land reel', slug: 'velasis-homagama', secs: '31.6', location: 'Homagama, Sri Lanka', ig: 'DgYTI13IJ3m', tt: '7714073951806246196', fb: '1815764976309946' },
  { kind: 'reel', col: 'projects', dir: '07 - Ministry of Residencies Madiwela reel', slug: 'ministry-of-residencies-pitakotte', secs: '38.5', location: 'Pita Kotte, Sri Lanka', ig: 'DgYT0HFIEgh', tt: '7714093264034385173', fb: '1204283898747273' },
  { kind: 'carousel', col: 'lands', dir: '04 - Greenova Berukatiya land carousel', slug: 'greenova-berukatiya', location: 'Homagama, Sri Lanka', ig: 'DgYYkyOFfEi', tt: '7714096581624007942', fbPage: true },
  { kind: 'carousel', col: 'lands', dir: '05 - Platinum Grove Beruketiya land carousel', slug: 'platinum-grove-beruketiya', location: 'Homagama, Sri Lanka', ig: 'DgYY59dFYsv', tt: '7714094171048529173', fbPage: true },
  { kind: 'carousel', col: 'lands', dir: '06 - Aventra Rajagiriya land carousel', slug: 'aventra-rajagiriya', location: 'Rajagiriya', ig: 'DgYZQU4FUMR', tt: '7714097171540217108', fbPage: true },
  { kind: 'carousel', col: 'projects', dir: '08 - Maimoona Residencies Dehiwala carousel', slug: 'maimoona-residencies-dehiwala', location: 'Dehiwala', ig: 'DgYZjhelQkR', tt: '7714085372648639750', fbPage: true },
]
for (const j of jobs) {
  const D = path.join(ROOT, j.dir)
  const rec = (await payload.find({ collection: j.col, where: { slug: { equals: j.slug } }, limit: 1, depth: 0, overrideAccess: true } as any)).docs[0] as any
  if (!rec) throw new Error(j.slug + ' missing')
  const caption = fs.readFileSync(path.join(D, 'caption.txt'), 'utf8').trim()
  const fbCaption = fs.readFileSync(path.join(D, 'caption-fb.txt'), 'utf8').trim()
  const base = `${j.col}/${j.slug}/social/${j.slug}_batch-2026-11-30`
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
