/* eslint-disable @typescript-eslint/no-explicit-any -- one-off script */
// Owner, 2026-12-10: "there is 7 projects for Zion". The draft only had Types C to G (the five available); Types A (950 sq ft) and B (763 sq ft) are tagged SOLD on accessresidencies.com,
// so they come back as plans marked "Sold Out", with the developer's drawings (Page-7 and Page-9). Add-only, in front of C to G.   NODE_ENV=production npx tsx scripts/zion-add-types-a-b-2026-12-10.ts
import path from 'node:path'
import { config as loadEnv } from 'dotenv'
loadEnv({ path: path.join(process.cwd(), '.env.local') })
const cfg = ((await import('../payload.config')) as any).default
const { getPayload } = await import('payload')
const sharp = (await import('sharp')).default
const { mirrorToR2 } = await import('../src/lib/listing-import/mirror')
const payload = await getPayload({ config: cfg })
const W = 'https://accessresidencies.com/wp-content/uploads/2020/12/'
const slug = 'zion-thalawathugoda'
const p: any = await payload.findByID({ collection: 'projects', id: 199, depth: 0, overrideAccess: true })
if (p.slug !== slug || p.isPublished) throw new Error('unexpected')
const have = (p.floorPlans ?? []).map(({ id: _i, ...r }: any) => r)
const add: any[] = []
for (const [n, sqft, f] of [['Type A', 950, 'Page-7-1024x1024.jpg'], ['Type B', 763, 'Page-9-1024x1024.jpg']] as [string, number, string][]) {
  if (have.some((x: any) => x.planName === n)) continue
  const res = await fetch(W + f); if (!res.ok) throw new Error(`${res.status} ${f}`)
  const buf = await sharp(Buffer.from(await res.arrayBuffer())).resize({ width: 2400, withoutEnlargement: true }).jpeg({ quality: 86 }).toBuffer()
  add.push({ planName: n, bedrooms: 0, bathrooms: 0, floorAreaSqFt: sqft, startingPriceLkr: 0, availability: 'Sold Out', image: await mirrorToR2(`projects/${slug}/floor-plans/${slug}_${n.toLowerCase().replace(' ', '-')}.jpg`, buf, 'image/jpeg') })
}
await payload.update({ collection: 'projects', id: 199, data: { floorPlans: [...add, ...have], floorAreaRange: '763 - 1,456 sq ft' } as never, overrideAccess: true })
const a: any = await payload.findByID({ collection: 'projects', id: 199, depth: 0, overrideAccess: true })
console.log('Zion plans now', a.floorPlans.map((x: any) => `${x.planName}${x.availability === 'Sold Out' ? ' (sold)' : ''}`).join(', '))
process.exit(0)
