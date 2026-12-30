/* eslint-disable @typescript-eslint/no-explicit-any -- one-off update script */
// Owner, 2026-12-30: Oceanfront Marine Drive (id 176) "use this [ICC brochure] get more info", "there is lots of floor plans also",
// "there is videos also", "after make it live and push it". ADD-ONLY from ICC's own brochure, oceanfrontmarinedrive.com,
// oceanfrontcondos.lk/marinedrive and the ICC Properties YouTube channel: 3 mirrored floor plans, 2 floor-level plans,
// photos, YouTube videos, starting price (was 0), parking, HNB financing, road. Floors (21 vs 22) left for the owner.
// Data: scripts/data/oceanfront-more-2026-12-30.json. Dry run by default; --apply writes.
import path from 'node:path'
import fs from 'node:fs'
import { config as loadEnv } from 'dotenv'
loadEnv({ path: path.join(process.cwd(), '.env.local') })
const apply = process.argv.includes('--apply')
const u = JSON.parse(fs.readFileSync(path.join(process.cwd(), 'scripts/data/oceanfront-more-2026-12-30.json'), 'utf8'))['oceanfront-marine-drive-colombo-06']
const cfg = ((await import('../payload.config')) as any).default
const { getPayload } = await import('payload')
const sharp = (await import('sharp')).default
const { mirrorToR2 } = await import('../src/lib/listing-import/mirror')
const payload = await getPayload({ config: cfg })
const SLUG = 'oceanfront-marine-drive-colombo-06'
const kebab = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
const empty = (v: any) => v == null || v === '' || v === 0 || (Array.isArray(v) && v.length === 0)
const p: any = (await payload.find({ collection: 'projects', where: { slug: { equals: SLUG } }, depth: 0, limit: 1, overrideAccess: true })).docs[0]
const log: string[] = []
async function img(src: string, key: string) {
  const buf0 = /^https?:/.test(src) ? Buffer.from(await (await fetch(src, { headers: { 'User-Agent': 'Mozilla/5.0' } })).arrayBuffer()) : fs.readFileSync(src)
  const buf = await sharp(buf0).rotate().flatten({ background: '#ffffff' }).resize({ width: 2400, withoutEnlargement: true }).jpeg({ quality: 85 }).toBuffer()
  return apply ? await mirrorToR2(key, buf, 'image/jpeg') : src
}
const set: any = {}
for (const [k, v] of Object.entries<any>(u.add)) { if (k in p && empty(p[k])) { set[k] = v; log.push(`add ${k}`) } else log.push(`keep ${k}`) }
const plans = [...p.floorPlans]
for (const f of u.addFloorPlans) {
  if (plans.some((x: any) => x.planName === f.planName)) continue
  const image = await img(f.imageUrl, `projects/${SLUG}/floor-plans/${SLUG}_${kebab(f.planName)}.jpg`)
  plans.push({ planName: f.planName, bedrooms: f.bedrooms, bathrooms: f.bathrooms, floorAreaSqFt: f.floorAreaSqFt, parkingSpaces: f.parkingSpaces ?? null, startingPriceLkr: 0, availability: 'Available', image })
  log.push(`plan + ${f.planName}`)
}
set.floorPlans = plans
const blocks = [...(p.blockPlanImages ?? [])]
const BLOCKS: [string, string][] = [[u.addBlockPlans[0][0], 'Podium level, 3rd floor (facilities)'], [u.addBlockPlanFiles[0][0], 'Typical apartment floor']]
for (const [src, label] of BLOCKS) {
  if (blocks.some((b: any) => b.label === label)) continue
  blocks.push({ label, image: await img(src, `projects/${SLUG}/block-plans/${SLUG}_${kebab(label)}.jpg`) })
  log.push(`block plan + ${label}`)
}
set.blockPlanImages = blocks
const gallery = [...(p.gallery ?? [])]
for (const [url, label] of u.addGallery) {
  const key = kebab(path.basename(url, path.extname(url)))
  if (gallery.some((g: any) => String(g.image).includes(key))) continue
  try { gallery.push({ label, image: await img(url, `projects/${SLUG}/gallery/${key}.jpg`) }); log.push(`photo + ${label}`) } catch (e: any) { log.push(`photo failed ${label}: ${e.message}`) }
}
set.gallery = gallery
const videos = [...(p.videos ?? [])]
for (const [label, url] of u.addVideos) {
  if (!/youtube\.com|youtu\.be/.test(url) || videos.some((v: any) => v.embedUrl === url)) continue
  videos.push({ label, embedUrl: url, thumbnail: null })
  log.push(`video + ${label}`)
}
set.videos = videos
console.log(log.join('\n'))
if (apply) { await payload.update({ collection: 'projects', id: p.id, data: set, overrideAccess: true }); console.log('-> saved') }
process.exit(0)
