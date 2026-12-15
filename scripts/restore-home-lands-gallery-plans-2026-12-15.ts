/* eslint-disable @typescript-eslint/no-explicit-any -- one-off restore */
// Owner request 2026-12-15: Nova Resort Apartments had no floor plans ("put them back please check all other listings from the same developers").
// Found: 9 Home Lands Skyline listings had an EMPTY gallery and/or floor plan list in Payload and in the public copy, although the images are
// still on R2 (all 241 checked, HTTP 200). The same kind of loss happened on 2026-10-20..22 and 2026-12-09 (cause still not found; see protect-arrays.ts).
// The rows come from the original import scripts (import-hl-*.ts) run without uploading; saved in docs/listings/recovered/home-lands-gallery-plans-2026-12-15.json.
// Only lists that are EMPTY now are filled. Nothing that has rows, no prices, nothing else is touched. Idempotent. Dry run by default.
//   NODE_ENV=production npx tsx scripts/restore-home-lands-gallery-plans-2026-12-15.ts [--apply]
import fs from 'node:fs'
import path from 'node:path'
import { config as loadEnv } from 'dotenv'
loadEnv({ path: path.join(process.cwd(), '.env.local') })
const apply = process.argv.includes('--apply')
const cfg = ((await import('../payload.config')) as any).default
const { getPayload } = await import('payload')
const payload = await getPayload({ config: cfg })
const src: Record<string, { gallery: any[]; floorPlans: any[] }> = JSON.parse(fs.readFileSync(path.join(process.cwd(), 'docs/listings/recovered/home-lands-gallery-plans-2026-12-15.json'), 'utf8'))
const stripIds = (v: any): any => (Array.isArray(v) ? v.map(stripIds) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).filter(([k]) => k !== 'id').map(([k, x]) => [k, stripIds(x)])) : v)
for (const [slug, rows] of Object.entries(src)) {
  const doc: any = (await payload.find({ collection: 'projects' as never, where: { slug: { equals: slug } }, limit: 1, depth: 0, overrideAccess: true })).docs[0]
  if (!doc) { console.log('skip (no row)', slug); continue }
  const data: any = {}
  if (!(doc.gallery?.length) && rows.gallery.length) data.gallery = stripIds(rows.gallery)
  if (!(doc.floorPlans?.length) && rows.floorPlans.length) data.floorPlans = stripIds(rows.floorPlans)
  const before = { amenities: doc.amenities?.length ?? 0, unitFeatures: doc.unitFeatures?.length ?? 0, nearby: doc.nearby?.length ?? 0, highlights: doc.highlights?.length ?? 0 }
  console.log(slug.padEnd(40), Object.keys(data).length ? Object.entries(data).map(([k, v]: any) => `${k} 0->${v.length}`).join(', ') : 'nothing to fill')
  if (!apply || !Object.keys(data).length) continue
  if (data.gallery && !doc.heroImage) data.heroImage = data.gallery[0].image
  await payload.update({ collection: 'projects' as never, id: doc.id, data, overrideAccess: true } as never)
  const after: any = (await payload.find({ collection: 'projects' as never, where: { slug: { equals: slug } }, limit: 1, depth: 0, overrideAccess: true })).docs[0]
  const now = { amenities: after.amenities?.length ?? 0, unitFeatures: after.unitFeatures?.length ?? 0, nearby: after.nearby?.length ?? 0, highlights: after.highlights?.length ?? 0 }
  console.log('   after: gallery', after.gallery?.length, 'plans', after.floorPlans?.length, '| other lists unchanged:', JSON.stringify(before) === JSON.stringify(now), JSON.stringify(now))
}
console.log(apply ? 'applied' : 'DRY RUN')
process.exit(0)
