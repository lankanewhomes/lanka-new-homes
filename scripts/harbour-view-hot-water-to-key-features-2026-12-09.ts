/* eslint-disable @typescript-eslint/no-explicit-any -- one-off script */
// Owner, 2026-12-09: Hot Water System is a Bathrooms item in the owner's Key Features example list, so on Harbour View (195) it leaves Amenities for Key Features > Bathrooms.
// Dry run by default.  NODE_ENV=production npx tsx scripts/harbour-view-hot-water-to-key-features-2026-12-09.ts [--apply]
import path from 'node:path'
import { config as loadEnv } from 'dotenv'
loadEnv({ path: path.join(process.cwd(), '.env.local') })
const apply = process.argv.includes('--apply')
const cfg = ((await import('../payload.config')) as any).default
const { getPayload } = await import('payload')
const payload = await getPayload({ config: cfg })
const strip = ({ id: _id, ...r }: any) => r
const p: any = await payload.findByID({ collection: 'projects', id: 195, depth: 0, overrideAccess: true })
if (p.slug !== 'harbour-view-residencies-colombo-13') throw new Error('unexpected project')
const amenities = (p.amenities ?? []).filter((a: any) => a.name !== 'Hot Water System').map(strip)
const groups = (p.unitFeatures ?? []).map((g: any) => ({ ...strip(g), items: (g.items ?? []).map(strip) }))
let g = groups.find((x: any) => x.key_other === 'Bathrooms')
if (!g) { g = { key: null, key_other: 'Bathrooms', label: 'Bathrooms', items: [] }; groups.push(g) }
if (!g.items.some((i: any) => i.field_other === 'Hot Water System')) g.items.push({ field: null, field_other: 'Hot Water System', value: null, value_other: 'Available' })
console.log('amenities:', amenities.map((a: any) => a.name).join(', '), '\nkey features:', groups.map((x: any) => `${x.label}: ${x.items.map((i: any) => i.field_other ?? i.field).join(', ')}`).join(' | '))
if (apply) { await payload.update({ collection: 'projects', id: 195, data: { amenities, unitFeatures: groups } as never, overrideAccess: true }); console.log('saved') }
process.exit(0)
