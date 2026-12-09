/* eslint-disable @typescript-eslint/no-explicit-any -- one-off script */
// Logs the The Reflection (Samagi Mawatha, Thalawathugoda) reel, made and posted 2026-12-09 from the Windows PC on Instagram (original crop), TikTok (no location: TikTok has no Thalawathugoda), the Facebook Page and the LinkedIn Page.
// First reel built with clips from the listing's own walkthrough video (cover is a video frame). Media is read from the owner Desktop: Social Queue/2026-12-09 - Reflection reel/01 - Reflection Thalawathugoda reel/. Safe to re-run: skips rows whose permalink is already logged.
//   Run with NODE_ENV=production:  npx tsx scripts/_add-reflection-reel-2026-12-09-social.ts
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { config as loadEnv } from 'dotenv'
loadEnv({ path: path.join(process.cwd(), '.env.local') })
const cfg = ((await import('../payload.config')) as any).default
const { getPayload } = await import('payload')
const { mirrorToR2 } = await import('../src/lib/listing-import/mirror')
const payload = await getPayload({ config: cfg })
const D = path.join(os.homedir(), 'Desktop', 'Social Queue', '2026-12-09 - Reflection reel', '01 - Reflection Thalawathugoda reel')
const slug = 'the-reflection-samagi-mawatha-thalawathugoda', ig = 'Dgu5274o3Vo', tt = '7717327945290845460', fb = '1167998082615325', li = '7536454364392218625'
const rec = (await payload.find({ collection: 'projects', where: { slug: { equals: slug } }, limit: 1, depth: 0, overrideAccess: true } as any)).docs[0] as any
if (!rec) throw new Error(slug + ' missing')
const caption = fs.readFileSync(path.join(D, 'caption.txt'), 'utf8').trim()
const base = `projects/${slug}/social/${slug}_2026-12-09`
const mediaUrl = await mirrorToR2(`${base}_reel.mp4`, fs.readFileSync(path.join(D, 'reel.mp4')), 'video/mp4')
const thumb = await mirrorToR2(`${base}_reel-cover.png`, fs.readFileSync(path.join(D, 'cover.png')), 'image/png')
const details: any = { format: 'reel 51.7s, Kinetic Type reel with feature and benefit lines, George voice and clips from the listing walkthrough video', location: 'Thalawathugoda', tiktokLocation: null, cover: thumb, listingType: 'project' }
const rows = [
  { platform: 'instagram', externalId: ig, permalink: `https://www.instagram.com/lankanewhomes/reel/${ig}/` },
  { platform: 'tiktok', externalId: tt, permalink: `https://www.tiktok.com/@lankanewhomes/video/${tt}` },
  { platform: 'facebook', externalId: fb, permalink: `https://www.facebook.com/reel/${fb}` },
  { platform: 'linkedin', externalId: li, permalink: `https://www.linkedin.com/feed/update/urn:li:activity:${li}/` },
]
for (const r of rows) {
  const ex = await payload.find({ collection: 'social-posts', where: { permalink: { equals: r.permalink } }, limit: 1, depth: 0, overrideAccess: true })
  if (ex.docs.length) { console.log(r.platform, 'already logged', ex.docs[0].id); continue }
  const doc = await payload.create({ collection: 'social-posts', overrideAccess: true, data: { project: rec.id, kind: 'reel', status: 'published', source: 'manual', matchedBy: 'link', triggeredBy: 'manual', mediaUrl, thumbnailUrl: thumb, postedAt: new Date().toISOString(), details, caption, ...r } as any })
  console.log('created', slug, r.platform, doc.id)
}
process.exit(0)
