/* eslint-disable @typescript-eslint/no-explicit-any -- one-off data script */
// Owner request 2026-12-11: "Can you check more key features section? I think there's more information on the website."
// Source: https://odiliyahomes.lk/icon/project-details/discover-icon-x-hikkaduwa/ (read 2026-12-11), sections "Modern Interiors Designed for
// Comfortable Living", "Unique X-Shaped Architecture and Luxury Apartments", "A Vacation Investment...", FAQ 04/07/08.
// Key Features = per-unit only (owner-rules/key-features-and-ownership.md). Shared facilities stay in Amenities; floors/units/prices never go in.
// Only wording the developer published; the page gives no sizes, materials or brands, so none are added.
// Replaces unitFeatures and ownershipServices (re-run safe). Dry run by default.
//   NODE_ENV=production npx tsx scripts/icon-x-key-features-2026-12-11.ts [--apply]
import path from 'node:path'
import { config as loadEnv } from 'dotenv'
loadEnv({ path: path.join(process.cwd(), '.env.local') })
const apply = process.argv.includes('--apply')
const cfg = ((await import('../payload.config')) as any).default
const { getPayload } = await import('payload')
const payload = await getPayload({ config: cfg })

const grp = (name: string, items: [string, string][]) => ({
  key_other: name,
  label: name,
  items: items.map(([field, value]) => ({ field_other: field, value_other: value })),
})
const own = (name: string, items: [string, string][]) => ({
  key: name,
  label: name,
  items: items.map(([field, value]) => ({ field_other: field, value })),
})

const unitFeatures = [
  grp('Finishes', [
    ['Fully Furnished', 'Fully furnished apartments in all seven types'],
    ['Furniture & Interior Finishes', 'Stylish furniture and interior finishes'],
  ]),
  grp('Layout & Space', [
    ['Living Areas', 'Comfortable living spaces'],
    ['Dining Area', 'Dedicated dining area in each apartment'],
    ['Bedrooms', 'Contemporary bedroom interiors'],
    ['Windows', 'Large windows facing the ocean'],
  ]),
  grp('Bathrooms', [['Bathrooms', 'Modern bathroom design']]),
  grp('Views & Orientation', [['Ocean View', 'Ocean-facing apartments on an oceanfront site']]),
]

const ownershipServices = [
  own('Ownership & Purchase', [
    ['Foreign Ownership', 'Open to foreign buyers, subject to Sri Lanka\'s property ownership laws and regulations'],
    ['Purchase Requirements', '60-month interest-free payment plan and early-bird benefits advertised; confirm the terms, availability and promotional conditions with the sales team'],
  ]),
  own('After-Sales & Services', [
    ['Property Management', 'Hotel-style hospitality services run by experienced hotel staff'],
    ['Resident Services', 'Daily income tracking through the ICON mobile app'],
    ['Resident Services', '20 complimentary nights across the ICON Hotel Chain, subject to the promotional terms'],
  ]),
]

const proj: any = (await payload.find({ collection: 'projects' as never, where: { slug: { equals: 'icon-x-hikkaduwa' } }, limit: 1, overrideAccess: true, depth: 0 })).docs[0]
if (!proj) throw new Error('icon-x-hikkaduwa not found')
console.log('current unitFeatures:', (proj.unitFeatures ?? []).length, 'ownershipServices:', (proj.ownershipServices ?? []).length)
console.log('new unitFeatures:', unitFeatures.map((g) => `${g.label} (${g.items.length})`).join(', '))
console.log('new ownershipServices:', ownershipServices.map((g) => `${g.label} (${g.items.length})`).join(', '))
if (!apply) { console.log('DRY RUN: pass --apply'); process.exit(0) }
await payload.update({ collection: 'projects' as never, id: proj.id, data: { unitFeatures, ownershipServices } as never, overrideAccess: true })
console.log('updated project', proj.id)
process.exit(0)
