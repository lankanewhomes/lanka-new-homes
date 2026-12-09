/* eslint-disable @typescript-eslint/no-explicit-any -- one-off script */
// Owner, 2026-12-09: Viyathpura (191) shows no floor plans ("need floor plans"); its floorPlans were empty in the database.
// Restores one row per unit type with its UDA drawing, as set up by import-uda-housing-drafts-2026-11-27.ts and update-uda-floor-plans-2026-11-28.ts
// (Type A 3 bed/3 bath, Type B 3 bed/2 bath: UDA "from Rs 20 million"; Type C 2 bed/2 bath, 750 sq ft, from Rs 15.7 million).
// Only runs if floorPlans is empty. Dry run by default.  NODE_ENV=production npx tsx scripts/restore-viyathpura-floor-plans-2026-12-09.ts [--apply]
import path from 'node:path'
import { config as loadEnv } from 'dotenv'
loadEnv({ path: path.join(process.cwd(), '.env.local') })
const apply = process.argv.includes('--apply')
const cfg = ((await import('../payload.config')) as any).default
const { getPayload } = await import('payload')
const sharp = (await import('sharp')).default
const { mirrorToR2 } = await import('../src/lib/listing-import/mirror')
const payload = await getPayload({ config: cfg })
const kebab = (x: string) => x.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')
const M = 1_000_000
const slug = 'viyathpura-pannipitiya'
const p: any = await payload.findByID({ collection: 'projects', id: 191, depth: 0, overrideAccess: true })
if (p.slug !== slug) throw new Error('unexpected project')
console.log('floorPlans now', p.floorPlans?.length ?? 0)
if ((p.floorPlans ?? []).length) { console.log('already has plans, nothing to do'); process.exit(0) }
const defs = [
  { name: 'Type A - 3 Bedroom', file: 'Unit 01_01_Plan.jpg', beds: 3, baths: 3, sqft: 0, price: 20 * M },
  { name: 'Type B - 3 Bedroom', file: 'Unit 02_01_Plan.jpg', beds: 3, baths: 2, sqft: 0, price: 20 * M },
  { name: 'Type C - 2 Bedroom', file: 'Unit 03_01_Plan.jpg', beds: 2, baths: 2, sqft: 750, price: 15.7 * M },
]
const floorPlans: any[] = []
for (const d of defs) {
  let image = '(would upload ' + d.file + ')'
  if (apply) {
    const res = await fetch('https://housing.uda.lk/assets1/img/viyathpura/' + encodeURIComponent(d.file)); if (!res.ok) throw new Error(`${res.status} ${d.file}`)
    const buf = await sharp(Buffer.from(await res.arrayBuffer())).resize({ width: 2400, withoutEnlargement: true }).jpeg({ quality: 86 }).toBuffer()
    image = await mirrorToR2(`projects/${slug}/floor-plans/${slug}_${kebab(d.name)}.jpg`, buf, 'image/jpeg')
  }
  floorPlans.push({ planName: d.name, bedrooms: d.beds, bathrooms: d.baths, floorAreaSqFt: d.sqft, startingPriceLkr: d.price, availability: 'Available', image })
}
console.log(floorPlans.map((f) => `${f.planName}: ${f.image}`).join('\n'))
if (apply) {
  await payload.update({ collection: 'projects', id: 191, data: { floorPlans } as never, overrideAccess: true })
  const a: any = await payload.findByID({ collection: 'projects', id: 191, depth: 0, overrideAccess: true }); console.log('saved: plans', a.floorPlans.length, '| published', a.isPublished)
}
process.exit(0)
