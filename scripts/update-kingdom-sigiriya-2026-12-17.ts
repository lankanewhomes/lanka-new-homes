/* eslint-disable @typescript-eslint/no-explicit-any -- one-off script */
// Owner, 2026-12-17: "update kingdom sigriya".
// Source: Global Housing's own site data (globalhousing.lk/projects/the-kingdom-sigiriya, read 2026-12-17; their CMS last updated 2026-11-23):
// 108 units, 1 available (Unit 3, a Studio), 107 sold, "from" price LKR 27,000,000.
// Sets availableUnits 4 -> 1, soldUnits 107, starting price 26.6M -> 27M, badge "Last Few Units". Floor plans already match
// (Studio Available, Two Bedroom Sold Out). Dry run by default; --apply writes.
//   NODE_ENV=production npx tsx scripts/update-kingdom-sigiriya-2026-12-17.ts [--apply]
import path from 'node:path'
import { config as loadEnv } from 'dotenv'
loadEnv({ path: path.join(process.cwd(), '.env.local') })
const apply = process.argv.includes('--apply')
const cfg = ((await import('../payload.config')) as any).default
const { getPayload } = await import('payload')
const payload = await getPayload({ config: cfg })
const r: any = await payload.find({ collection: 'projects', where: { slug: { equals: 'the-kingdom-sigiriya' } }, depth: 0, limit: 1, overrideAccess: true })
const p = r.docs[0]
if (!p) throw new Error('not found')
const data = { availableUnits: 1, soldUnits: 107, startingPriceLkr: 27000000, priceRange: 'From Rs. 27,000,000', availabilityBadge: 'Last Few Units' }
console.log('before', JSON.stringify({ availableUnits: p.availableUnits, soldUnits: p.soldUnits, startingPriceLkr: p.startingPriceLkr, priceRange: p.priceRange, availabilityBadge: p.availabilityBadge }))
console.log('after ', JSON.stringify(data), apply ? '(APPLIED)' : '(dry run)')
if (apply) await payload.update({ collection: 'projects', id: p.id, data: data as never, overrideAccess: true })
process.exit(0)
