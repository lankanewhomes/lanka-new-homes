/* eslint-disable @typescript-eslint/no-explicit-any -- one-off script */
// Owner, 2026-12-09: "lets be consistent throughout the website". Amenities = facilities shared by residents; building services belong in Key Features
// (docs/owner-rules/key-features-and-ownership.md), as on the other four UDA listings. Harbour View (195):
//   Amenities keep: Parking, Security, CCTV.  Removed from Amenities: Waste Disposal, Elevators, Hot Water System, Power Backup, Fire Detection & Safety.
//   Key Features (room boxes) gain: Utilities: Waste Management; Building Services: Elevators, Power Backup, Hot Water; Safety & Security: Security, CCTV, Fire Safety.
// Facts are the PropertyGuide list the owner gave. Idempotent. Dry run by default.
//   NODE_ENV=production npx tsx scripts/harbour-view-amenities-to-key-features-2026-12-09.ts [--apply]
import path from 'node:path'
import { config as loadEnv } from 'dotenv'
loadEnv({ path: path.join(process.cwd(), '.env.local') })
const apply = process.argv.includes('--apply')
const cfg = ((await import('../payload.config')) as any).default
const { getPayload } = await import('payload')
const payload = await getPayload({ config: cfg })
const p: any = await payload.findByID({ collection: 'projects', id: 195, depth: 0, overrideAccess: true })
if (p.slug !== 'harbour-view-residencies-colombo-13') throw new Error('unexpected project')
const MOVE = ['Waste Disposal', 'Elevators', 'Hot Water System', 'Power Backup', 'Fire Detection & Safety']
const strip = ({ id: _id, ...r }: any) => r
const amenities = (p.amenities ?? []).filter((a: any) => !MOVE.includes(a.name)).map(strip)
const WANT: [string, string, [string, string][]][] = [
  ['utilities', 'Utilities & Services', [['Waste Management', 'Waste disposal']]],
  ['building-services', 'Building Services', [['Elevators', 'Available'], ['Power Backup', 'Available'], ['Hot Water', 'Hot water system']]],
  ['safety-security', 'Safety & Security', [['Security', '24/7 security'], ['CCTV', 'CCTV security'], ['Fire Safety', 'Fire detection and safety']]],
]
const unitFeatures = (p.unitFeatures ?? []).map((g: any) => ({ ...g, items: (g.items ?? []).map(strip) }))
for (const [key, label, rows] of WANT) {
  let g = unitFeatures.find((x: any) => x.key === key)
  if (!g) { g = { key, label, items: [] }; unitFeatures.push(g) }
  for (const [field_other, value_other] of rows) {
    if (g.items.some((i: any) => (i.field_other ?? i.field) === field_other)) continue
    g.items.push({ field: null, field_other, value: null, value_other })
  }
}
for (const g of unitFeatures) for (const i of g.items) if ((i.field_other === 'Elevators' || i.field_other === 'Power Backup') && /^(elevators|power backup)$/i.test(String(i.value_other))) i.value_other = 'Available' // a value must not repeat its title
console.log('amenities ->', amenities.map((a: any) => a.name).join(', '))
for (const g of unitFeatures) console.log('  ', g.label, '->', g.items.map((i: any) => `${i.field_other ?? i.field}: ${i.value_other ?? i.value}`).join(' | '))
if (apply) { await payload.update({ collection: 'projects', id: 195, data: { amenities, unitFeatures } as never, overrideAccess: true }); console.log('saved') }
process.exit(0)
