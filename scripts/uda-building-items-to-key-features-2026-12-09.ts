/* eslint-disable @typescript-eslint/no-explicit-any -- one-off script */
// Owner, 2026-12-09: "these need to be in key features: sewage treatment plant, elevators, water supply, shared facilities, gas, waste disposal, power backup,
// security, CCTV, Parking, Waste Disposal, Elevators, Security, Power Backup, CCTV". On the five UDA listings (191-195) the building items now live in Key Features
// as titled boxes and are removed from Amenities, so nothing is in both. Amenities keep the communal facilities (gym, pool, children's area, retail mall, cafe,
// laundry, mini mart, multifunctional room, EV charging). Wording is the UDA's own (import script) or the owner's PropertyGuide list for Harbour View.
// Rebuilds unitFeatures for these five only (all built by scripts on 2026-12-09). Dry run by default.
//   NODE_ENV=production npx tsx scripts/uda-building-items-to-key-features-2026-12-09.ts [--apply]
import path from 'node:path'
import { config as loadEnv } from 'dotenv'
loadEnv({ path: path.join(process.cwd(), '.env.local') })
const apply = process.argv.includes('--apply')
const cfg = ((await import('../payload.config')) as any).default
const { getPayload } = await import('payload')
const payload = await getPayload({ config: cfg })
type R = [string, string]
const g = (key: string | null, label: string, rows: R[]) => ({ key, ...(key ? {} : { key_other: label }), label, items: rows.map(([field_other, value_other]) => ({ field: null, field_other, value: null, value_other })) })
const meters: R[] = [['Separate Electricity Meter', 'Available'], ['Separate Water Meter', 'Available']]
const COMMUNAL = ['Gym', 'Pool', "Children's Area", 'Retail Mall', 'Cafe', 'Laundry Service', 'Mini Mart', 'Multifunctional Room', 'EV Charging']
const towers = (extra: R[]) => [
  g('utilities', 'Utilities & Services', [['Gas', 'Central gas system'], ['Water Supply', 'Uninterrupted water supply for all apartments and common amenities'], ['Sewerage', 'Public sewer line and sewer treatment plant'], ['Waste Management', 'Waste management facility with a separate service lift']]),
  g('building-services', 'Building Services', [['Elevators', 'High speed elevator system'], ['Power Backup', 'Standby generators'], ['Parking', 'Dedicated parking area']]),
  g('safety-security', 'Safety & Security', [['Security', '24-hour security system'], ['CCTV', 'CCTV coverage'], ['Fire Safety', 'Fire detection and firefighting system']]),
  g('sustainability', 'Sustainability', [['Solar Power', 'Solar PV system for common area lighting'], ['Rainwater Harvesting', 'Rainwater harvesting system'], ...extra]),
  g(null, 'Comfort & Tech', meters),
]
const SPEC: Record<number, { slug: string; groups: any[] }> = {
  191: { slug: 'viyathpura-pannipitiya', groups: [
    g('utilities', 'Utilities & Services', [['Gas', 'Central gas system'], ['Waste Management', 'Daily waste management']]),
    g('building-services', 'Building Services', [['Power Backup', 'Emergency generator for common areas'], ['Parking', 'Dedicated parking area']]),
    g('safety-security', 'Safety & Security', [['Security', '24-hour security system'], ['CCTV', 'CCTV coverage'], ['Fire Safety', 'Fire detection and firefighting system']]),
    g('sustainability', 'Sustainability', [['Solar Power', 'Solar system for common area lighting']]),
    g(null, 'Comfort & Tech', meters)] },
  192: { slug: 'green-arcade-residencies-kottawa', groups: [
    g('utilities', 'Utilities & Services', [['Gas', 'Central gas system'], ['Waste Management', 'Daily waste management'], ['Sewerage', 'Sewerage lines connected to the sewer treatment plant']]),
    g('building-services', 'Building Services', [['Power Backup', 'Emergency generator for common areas'], ['Parking', 'Dedicated parking area']]),
    g('safety-security', 'Safety & Security', [['Security', '24-hour security system'], ['Fire Safety', 'Fire detection and firefighting system']]),
    g('sustainability', 'Sustainability', [['Solar Power', 'Solar system for common area lighting']]),
    g(null, 'Comfort & Tech', meters)] },
  193: { slug: 'crescendo-apartments-malabe', groups: towers([]) },
  194: { slug: 'transhub-residencies-makumbura', groups: towers([]) },
  195: { slug: 'harbour-view-residencies-colombo-13', groups: [
    g('utilities', 'Utilities & Services', [['Waste Management', 'Garbage collection point']]),
    g('building-services', 'Building Services', [['Elevators', 'Available'], ['Power Backup', 'Available'], ['Parking', 'Common parking facility']]),
    g('safety-security', 'Safety & Security', [['Security', '24/7 security'], ['CCTV', 'CCTV security'], ['Fire Safety', 'Fire detection and safety']]),
    g(null, 'Bathrooms', [['Hot Water System', 'Available']])] },
}
const strip = ({ id: _id, ...r }: any) => r
for (const [idStr, s] of Object.entries(SPEC)) {
  const id = Number(idStr)
  const p: any = await payload.findByID({ collection: 'projects', id, depth: 0, overrideAccess: true })
  if (p.slug !== s.slug) throw new Error('unexpected project ' + id)
  const amenities = (p.amenities ?? []).filter((a: any) => COMMUNAL.includes(a.name)).map(strip)
  console.log(id, s.slug, '\n   amenities:', amenities.map((a: any) => a.name).join(', ') || 'none', '\n   key features:', s.groups.map((x) => `${x.label}: ${x.items.map((i: any) => i.field_other).join(', ')}`).join(' | '))
  if (apply) { await payload.update({ collection: 'projects', id, data: { amenities, unitFeatures: s.groups } as never, overrideAccess: true, context: { allowEmptyArrays: amenities.length === 0 } }); console.log('   saved') }
}
process.exit(0)
