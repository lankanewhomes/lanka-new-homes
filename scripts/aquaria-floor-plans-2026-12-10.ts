/* eslint-disable @typescript-eslint/no-explicit-any -- one-off script */
// Owner, 2026-12-10: "you need to add the floor plans also" (Aquaria draft 201, hidden, sold out, never to be published).
// The seven drawings are on https://accessresidencies.com/?portfolio=aquaria-type-a ... -g under "Apartment Floor Plan" (read 2026-12-10). Sizes are the figures on the developer's project page
// (Type A 1183, B 484, C 456, D 1124.5, E 900, F 688.6, G 945 sq ft); the unit pages' sidebar cards repeat other figures, so none of those is used. Bedrooms / bathrooms are not published (0).
// Replaces the plan rows of this one draft. Dry run by default.   NODE_ENV=production npx tsx scripts/aquaria-floor-plans-2026-12-10.ts [--apply]
import path from 'node:path'
import { config as loadEnv } from 'dotenv'
loadEnv({ path: path.join(process.cwd(), '.env.local') })
const apply = process.argv.includes('--apply')
const cfg = ((await import('../payload.config')) as any).default
const { getPayload } = await import('payload')
const sharp = (await import('sharp')).default
const { mirrorToR2 } = await import('../src/lib/listing-import/mirror')
const payload = await getPayload({ config: cfg })
const W = 'https://accessresidencies.com/wp-content/uploads/2020/02/'
const slug = 'aquaria-colombo-05'
const p: any = (await payload.find({ collection: 'projects', where: { slug: { equals: slug } }, limit: 1, depth: 0, overrideAccess: true })).docs[0]
if (!p || p.isPublished) throw new Error('draft missing or published')
const T: [string, number, string][] = [['Type A', 1183, 'Type-A-Floor-Plan-1024x1024.jpg'], ['Type B', 484, 'Type-B-Floor-Plan-1020x1024.jpg'], ['Type C', 456, 'Type-C-Floor-Plan-1013x1024.jpg'], ['Type D', 1124.5, 'Type-D-Floor-Plan-1024x1024.jpg'], ['Type E', 900, 'Type-E-Floor-Plan-1024x1024.jpg'], ['Type F', 688.6, 'Type-F-Floor-Plan-1024x1024.jpg'], ['Type G', 945, 'Type-G-Floor-Plan-1024x1024.jpg']]
console.log('Aquaria', p.id, '| plans now', p.floorPlans?.length, '-> with drawings', T.length)
if (apply) {
  const rows: any[] = []
  for (const [n, sqft, f] of T) {
    const res = await fetch(W + f); if (!res.ok) throw new Error(`${res.status} ${f}`)
    const buf = await sharp(Buffer.from(await res.arrayBuffer())).resize({ width: 2400, withoutEnlargement: true }).jpeg({ quality: 86 }).toBuffer()
    rows.push({ planName: n, bedrooms: 0, bathrooms: 0, floorAreaSqFt: sqft, startingPriceLkr: 0, availability: 'Sold Out', image: await mirrorToR2(`projects/${slug}/floor-plans/${slug}_${n.toLowerCase().replace(' ', '-')}.jpg`, buf, 'image/jpeg') })
  }
  await payload.update({ collection: 'projects', id: p.id, data: { floorPlans: rows } as never, overrideAccess: true })
  console.log('saved', rows.length, 'plans with drawings')
}
process.exit(0)
