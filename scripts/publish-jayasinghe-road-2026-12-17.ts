/* eslint-disable @typescript-eslint/no-explicit-any -- one-off script */
// Owner, 2026-12-17: "publish all of them" (after the Blue Ocean preview links, which included draft 174 Jayasinghe Road).
// Re-checked against Blue Ocean's page (blueoceangroup.lk/apartment-for-sale-in-colombo-05-jayasinghe-road, read 2026-12-17):
// completed, 40 units on 8 floors, 3 parking levels, freehold, "Key Features and Specifications" list. The page does not say sold out.
// Changes: status Completed + Ready to Move In; Key Features filled from the spec list (was empty); CCTV moved from Amenities to Key Features
// and the Parking amenity removed (owner rules); Freehold in Ownership & Services; Contact for pricing; Colombo 05 neighbourhood; then published.
// Dry run by default; --apply writes.   NODE_ENV=production npx tsx scripts/publish-jayasinghe-road-2026-12-17.ts [--apply]
import path from 'node:path'
import { config as loadEnv } from 'dotenv'
loadEnv({ path: path.join(process.cwd(), '.env.local') })
const apply = process.argv.includes('--apply')
const cfg = ((await import('../payload.config')) as any).default
const { getPayload } = await import('payload')
const payload = await getPayload({ config: cfg })
const kf = (label: string, key: string, items: [string, string][]) => ({ key, label, items: items.map(([f, v]) => ({ field_other: f, value_other: v })) })
const p: any = (await payload.find({ collection: 'projects', where: { slug: { equals: 'jayasinghe-road-colombo-05' } }, depth: 0, limit: 1, overrideAccess: true })).docs[0]
if (!p) throw new Error('missing')
const nb: any = (await payload.find({ collection: 'neighborhoods', where: { slug: { in: ['colombo-05', 'colombo-5'] } }, depth: 0, limit: 1, overrideAccess: true })).docs[0]
const data: Record<string, any> = {
  isPublished: true, status: 'Completed', constructionStatus: 'Ready to Move In', isMoveInNow: true,
  startingPriceLkr: 0, priceRange: 'Contact for pricing',
  amenities: (p.amenities ?? []).filter((a: any) => a.name !== 'CCTV' && a.name !== 'Parking').map(({ id: _i, ...x }: any) => x),
  parking: p.parking || 'Individual reserved car parking for each resident, 3 car park levels',
  unitFeatures: [
    kf('Building Services', 'building-services', [['Electricity', 'Three phase 30A / 230V electricity'], ['Standby Power', '24-hour standby power backup'], ['Elevators', 'Two elevators'], ['Water', 'Main line water with ground sump and overhead storage']]),
    kf('Safety & Security', 'safety-security', [['Intercom & CCTV', 'Intercom and CCTV-enabled security system'], ['Fire Safety', 'Fire extinguishers, wet riser system and exit signage']]),
    kf('Finishes', 'finishes', [['Flooring', 'Porcelain tile or timber flooring options'], ['Doors', 'Wooden doors with standard locking system'], ['Windows', 'Powder coated aluminium glazed windows'], ['Lighting', 'Imported LED light fittings']]),
    kf('Interior', 'interior', [['Air Conditioning', 'Split type AC provisions for bedrooms and living areas'], ['TV Points', 'TV provisions in the living area and master bedroom'], ['Kitchen', 'Stone counter tops with pantry cupboards, two bowl stainless steel sink with chrome mixer tap, oven and stainless steel cooker hood'], ['Bathrooms', 'Imported washbasins and water closets, glass shower enclosures with hot water in master and common bathrooms, shower socket, soap holder, towel rails and toilet paper holder']]),
  ],
  ownershipServices: [{ key: 'Ownership & Purchase', items: [{ field: 'Freehold / Leasehold', value: 'Freehold' }] }],
}
if (nb) { data.neighborhood = nb.id; data.neighborhoodSlug = nb.slug }
console.log('jayasinghe-road-colombo-05', p.id, '| neighbourhood', nb?.slug ?? 'NONE', '| amenities', data.amenities.map((a: any) => a.name).join(','), '| KF groups', data.unitFeatures.length)
if (apply) await payload.update({ collection: 'projects', id: p.id, data: data as never, overrideAccess: true })
console.log(apply ? 'APPLIED' : 'DRY RUN')
process.exit(0)
