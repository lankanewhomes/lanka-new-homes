/* eslint-disable @typescript-eslint/no-explicit-any -- one-off script */
// Owner, 2026-12-09: "Do a second pass for floor plans" (after the developer-site pass). Drawings read on the developers' own sites 2026-12-09, copied to our media storage.
// Only plans that have ONE drawing each and a figure the developer states; Standing Rule 4: never compute a figure (so Maison Ceylon's m2 are NOT converted: the m2 sit in the plan name and
// the sq ft stays 0). Unknown bathrooms, sq ft and price are 0 (required fields; 0 shows as blank / Contact for pricing). ADD-ONLY: a listing is touched only when its floorPlans is empty.
// Held back: plans with several drawings per type (Prime Yolo, Scottish Island), types with no bedroom figure (Cest La Vie, Kaloora), Greendale (only a slide photo), Barrington (labels do not map to images),
// Odiliya (1 of 7 drawings available), Mantra (no drawing).
// Dry run by default.  NODE_ENV=production npx tsx scripts/floor-plans-from-developer-sites-2026-12-09.ts [--apply]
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
type P = { name: string; beds: number; baths: number; sqft: number; img: string }
const HL = 'https://cms.homelandsskyline.lk/wp-content/uploads/'
const PL = 'https://plcms.primelands.lk/images/'
const MC = 'https://www.maisonceylon.com/assets/floor-plans/'
const PLANS: Record<string, P[]> = {
  'waterdale-residencies-colombo-07': [
    { name: '2BR - Unit 02', beds: 2, baths: 0, sqft: 1050, img: HL + '2025/09/Waterdale_2BR-Unit-02-scaled.jpg' },
    { name: '2BR - Unit 03', beds: 2, baths: 0, sqft: 800, img: HL + '2025/09/Waterdale_2BR-Unit-03-scaled.jpg' },
    { name: '2BR - Unit 04', beds: 2, baths: 0, sqft: 1100, img: HL + '2025/09/Waterdale_2BR-Unit-04-scaled.jpg' },
    { name: '2BR - Unit 05', beds: 2, baths: 0, sqft: 1200, img: HL + '2025/09/Waterdale_2BR-Unit-05-scaled.jpg' },
    { name: '2BR - Units 08 & 09', beds: 2, baths: 0, sqft: 900, img: HL + '2025/09/Waterdale_2BR-Unit-0809-scaled.jpg' },
    { name: '2BR - Unit 10', beds: 2, baths: 0, sqft: 800, img: HL + '2025/09/Waterdale_2BR-Unit-10-scaled.jpg' },
  ],
  'canterbury-crest': [1, 2, 3, 4, 5, 6, 7, 8].map((n) => ({ name: `2BR - Unit 0${n}`, beds: 2, baths: 0, sqft: 950, img: HL + `2026/03/Crest-Floor-Plans_${n === 6 ? '2-BR' : '2BR'}-Unit-${n}-scaled.jpg` })),
  'skyhaus-colombo-07': [
    { name: 'East', beds: 4, baths: 4, sqft: 3300, img: 'https://cpg.lk/wp-content/uploads/2026/09/east.png' },
    { name: 'West', beds: 4, baths: 4, sqft: 3200, img: 'https://cpg.lk/wp-content/uploads/2026/09/west.png' },
  ],
  'bungalow-ithiri': [{ name: 'Ithiri Studio Bungalow (30 m²)', beds: 0, baths: 1, sqft: 0, img: MC + 'floor-plan-bungalow-sri-lanka.webp' }],
  'villa-samagi': [{ name: '3-Bedroom Villa (130 m²)', beds: 3, baths: 3, sqft: 0, img: MC + 'floor-plan-3-bedroom-villa-sri-lanka.webp' }],
  'villa-senehasa': [{ name: '2-Bedroom Villa (103 m²)', beds: 2, baths: 2, sqft: 0, img: MC + 'floor-plan-2-bedroom-villa-sri-lanka.webp' }],
  'prime-kadawatha': [{ name: '2 Bedroom Apartment', beds: 2, baths: 0, sqft: 0, img: PL + '1785756084_PRIME_KADAWATHA__FLOOR_PLAN_PL_1200x540.jpg' }],
  'prime-villas-dalugama': [
    { name: 'Type A', beds: 3, baths: 0, sqft: 0, img: PL + '210727140746A.jpg' },
    { name: 'Type B', beds: 3, baths: 0, sqft: 0, img: PL + '210727140708B.jpg' },
    { name: 'Type C', beds: 3, baths: 0, sqft: 0, img: PL + '210727140731C.jpg' },
  ],
}
for (const [slug, plans] of Object.entries(PLANS)) {
  const r: any = await payload.find({ collection: 'projects', where: { slug: { equals: slug } }, depth: 0, limit: 1, overrideAccess: true })
  const p = r.docs[0]
  if (!p) { console.log('SKIP (no such listing)', slug); continue }
  if ((p.floorPlans ?? []).length) { console.log(p.id, slug, '| already has', p.floorPlans.length, 'plans, left alone'); continue }
  const rows: any[] = []
  for (const pl of plans) {
    let image = '(would copy ' + pl.img.split('/').pop() + ')'
    if (apply) {
      try {
        const res = await fetch(pl.img); if (!res.ok) throw new Error(String(res.status))
        const buf = await sharp(Buffer.from(await res.arrayBuffer())).resize({ width: 2400, withoutEnlargement: true }).jpeg({ quality: 86 }).toBuffer()
        image = await mirrorToR2(`projects/${slug}/floor-plans/${slug}_${kebab(pl.name)}.jpg`, buf, 'image/jpeg')
      } catch (e: any) { console.log('   skipped drawing', pl.name, String(e.message).slice(0, 60)); continue }
    }
    rows.push({ planName: pl.name, bedrooms: pl.beds, bathrooms: pl.baths, floorAreaSqFt: pl.sqft, availability: 'Available', startingPriceLkr: 0, image })
  }
  console.log(p.id, slug, '| plans', rows.map((x) => x.planName).join('; '))
  if (apply && rows.length) { await payload.update({ collection: 'projects', id: p.id, data: { floorPlans: rows } as never, overrideAccess: true }); console.log('   saved', rows.length) }
}
process.exit(0)
