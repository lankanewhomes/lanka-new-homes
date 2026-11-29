/* eslint-disable @typescript-eslint/no-explicit-any -- one-off script */
// Logs the 5 posts made 2026-11-29 from the Windows PC: 4 Kinetic Type reels (Glenhaven, Nallur Signature, Ever Green, Novara) and the Crescendo Apartments carousel,
// each on Instagram, TikTok and the Facebook Page. TikTok location for Ever Green was Colombo (TikTok has no Kahathuduwa). Developers are not named in the posts.
// Media is read from the owner's Desktop: Social Queue/2026-11-29 - 5 new posts (4 reels + 1 carousel)/<dir>/. Facebook carousel permalinks cannot be read, so they use the Page URL.
// Safe to re-run: skips rows whose permalink is already logged.
//   PowerShell:  $env:NODE_ENV='production'; npx tsx scripts/_add-batch-five-2026-11-29-social.ts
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
const ROOT = process.env.SOCIAL_QUEUE_DIR || path.join(os.homedir(), 'OneDrive', 'Desktop', 'Social Queue', '2026-11-29 - 5 new posts (4 reels + 1 carousel)')
type Job = { kind: 'reel' | 'carousel'; col: 'projects' | 'lands'; dir: string; slug: string; secs?: string; location: string; ig: string; tt?: string; fb?: string; fbPage?: boolean }
const jobs: Job[] = [
  { kind: 'reel', col: 'projects', dir: '01 - Glenhaven Nuwara Eliya reel', slug: 'glenhaven-nuwara-eliya', secs: '35.2', location: 'Nuwara Eliya, Sri Lanka', ig: 'DgVdJ70ozig', tt: '7713666710657649940', fb: '1683911446440447' },
  { kind: 'reel', col: 'projects', dir: '02 - Nallur Signature Jaffna reel', slug: 'nallur-signature-jaffna', secs: '35.8', location: 'Jaffna, Sri Lanka', ig: 'DgVdtaroG0B', tt: '7713667733455392006', fb: '2268246457107686' },
  { kind: 'reel', col: 'lands', dir: '03 - Ever Green Kahathuduwa land reel', slug: 'ever-green-kahathuduwa', secs: '37.6', location: 'Kahathuduwa, Sri Lanka', ig: 'DgVeUkPoC_Z', tt: '7713675277343149333', fb: '2241141836615201' },
  { kind: 'reel', col: 'lands', dir: '04 - Novara Kadawatha land reel', slug: 'novara-kadawatha', secs: '36.5', location: 'Kadawatha, Sri Lanka', ig: 'DgVe34IIGUf', tt: '7713669482576629013', fb: '1675411860647018' },
  { kind: 'carousel', col: 'projects', dir: '05 - Crescendo Apartments carousel', slug: 'crescendo-apartments-malabe', location: 'Malabe, Sri Lanka', ig: 'DgVfxQDlc1v', tt: '7713676432727149844', fbPage: true },
]
for (const j of jobs) {
  const D = path.join(ROOT, j.dir)
  const rec = (await payload.find({ collection: j.col, where: { slug: { equals: j.slug } }, limit: 1, depth: 0, overrideAccess: true } as any)).docs[0] as any
  if (!rec) throw new Error(j.slug + ' missing')
  const caption = fs.readFileSync(path.join(D, 'caption.txt'), 'utf8').trim()
  const fbCaption = fs.readFileSync(path.join(D, 'caption-fb.txt'), 'utf8').trim()
  const base = `${j.col}/${j.slug}/social/${j.slug}_batch-2026-11-29`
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
