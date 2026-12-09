/* eslint-disable @typescript-eslint/no-explicit-any -- one-off script */
// Owner, 2026-12-09: the owner's example lists (docs/owner-rules/amenities-list.md and key-features-list.md) show where things go:
//   Amenities = shared facilities + Security + Building & Utilities;  Key Features = per-unit (Comfort & Tech: separate meters, etc.).
// Applies that to the five UDA listings (191-195), using only what the UDA / the owner's PropertyGuide list published:
//   Amenities: keeps the existing shared facilities, adds the building items (names from the owner's list; the UDA's own wording as the description when it says more).
//   Key Features: only "Comfort & Tech" (Separate Electricity Meter / Separate Water Meter) where the UDA lists individual meters; Harbour View has none.
// Replaces the earlier Key Features built from building services (uda-key-features-room-boxes / uda-fix-amenities-... / harbour-view-amenities-to-key-features).
// Needs the amenity options from supabase/migrations/20261209130000_... and 20261209140000_... Idempotent. Dry run by default.
//   NODE_ENV=production npx tsx scripts/uda-place-amenities-and-key-features-2026-12-09.ts [--apply]
import path from 'node:path'
import { config as loadEnv } from 'dotenv'
loadEnv({ path: path.join(process.cwd(), '.env.local') })
const apply = process.argv.includes('--apply')
const cfg = ((await import('../payload.config')) as any).default
const { getPayload } = await import('payload')
const SO = (await import('../src/collections/shared-fields')) as any
const payload = await getPayload({ config: cfg })
type A = { name: string; description?: string }
const SHARED = ['Parking', 'Gym', 'Pool', "Children's Area", 'Retail Mall', 'Cafe', 'Laundry Service', 'Mini Mart', 'Multifunctional Room', 'EV Charging']
const T: Record<number, { slug: string; building: A[]; meters: boolean }> = {
  191: { slug: 'viyathpura-pannipitiya', meters: true, building: [{ name: 'Centralized Gas Supply', description: 'Central gas system' }, { name: 'Waste Disposal', description: 'Daily waste management' }, { name: 'Power Backup', description: 'Emergency generator for common areas' }, { name: 'Security', description: '24-hour security system' }, { name: 'CCTV', description: 'CCTV coverage' }, { name: 'Fire Detection & Safety', description: 'Fire detection and firefighting system' }, { name: 'Solar-Powered Lighting', description: 'Solar system for common area lighting' }] },
  192: { slug: 'green-arcade-residencies-kottawa', meters: true, building: [{ name: 'Centralized Gas Supply', description: 'Central gas system' }, { name: 'Waste Disposal', description: 'Daily waste management' }, { name: 'Sewage Treatment Plant', description: 'Sewerage lines connected to the sewer treatment plant' }, { name: 'Power Backup', description: 'Emergency generator for common areas' }, { name: 'Security', description: '24-hour security system' }, { name: 'Fire Detection & Safety', description: 'Fire detection and firefighting system' }, { name: 'Solar-Powered Lighting', description: 'Solar system for common area lighting' }] },
  193: { slug: 'crescendo-apartments-malabe', meters: true, building: [{ name: 'Centralized Gas Supply', description: 'Central gas system' }, { name: 'Uninterrupted Water Supply', description: 'Uninterrupted water supply for all apartments and common amenities' }, { name: 'Sewage Treatment Plant', description: 'Public sewer line and sewer treatment plant' }, { name: 'Waste Disposal', description: 'Waste management facility with a separate service lift' }, { name: 'Elevators', description: 'High speed elevator system' }, { name: 'Power Backup', description: 'Standby generators' }, { name: 'Security', description: '24-hour security system' }, { name: 'CCTV', description: 'CCTV coverage' }, { name: 'Fire Detection & Safety', description: 'Fire detection and firefighting system' }, { name: 'Solar-Powered Lighting', description: 'Solar PV system for common area lighting' }, { name: 'Rainwater Harvesting', description: 'Rainwater harvesting system' }] },
  194: { slug: 'transhub-residencies-makumbura', meters: true, building: [] },
  195: { slug: 'harbour-view-residencies-colombo-13', meters: false, building: [{ name: 'Waste Disposal', description: 'Garbage collection point' }, { name: 'Elevators' }, { name: 'Security', description: '24/7 security' }, { name: 'Hot Water System' }, { name: 'Power Backup' }, { name: 'CCTV', description: 'CCTV security' }, { name: 'Fire Detection & Safety' }] },
}
T[194].building = T[193].building
const strip = ({ id: _id, ...r }: any) => r
for (const [idStr, spec] of Object.entries(T)) {
  const id = Number(idStr)
  const p: any = await payload.findByID({ collection: 'projects', id, depth: 0, overrideAccess: true })
  if (p.slug !== spec.slug) throw new Error('unexpected project ' + id)
  const keep = (p.amenities ?? []).filter((a: any) => SHARED.includes(a.name)).map(strip)
  const amenities: A[] = [...keep]
  for (const b of spec.building) { if (!(SO.AMENITY_NAME_OPTIONS as string[]).includes(b.name)) throw new Error('amenity not in vocabulary ' + b.name); if (!amenities.some((a) => a.name === b.name)) amenities.push(b) }
  const unitFeatures = spec.meters ? [{ key: null, key_other: 'Comfort & Tech', label: 'Comfort & Tech', items: [{ field: null, field_other: 'Separate Electricity Meter', value: null, value_other: 'Available' }, { field: null, field_other: 'Separate Water Meter', value: null, value_other: 'Available' }] }] : []
  console.log(id, spec.slug, '\n   amenities:', amenities.map((a) => a.name).join(', '), '\n   key features:', unitFeatures.map((g: any) => `${g.label}: ${g.items.map((i: any) => i.field_other).join(', ')}`).join(' | ') || 'none')
  if (apply) { await payload.update({ collection: 'projects', id, data: { amenities, unitFeatures } as never, overrideAccess: true }); console.log('   saved') }
}
process.exit(0)
