/* eslint-disable @typescript-eslint/no-explicit-any -- one-off script */
// Owner, 2026-12-09: Harbour View Residencies (195) amenities from https://propertyguide.lk/en/new-projects/harbour-view-residencies-colombo-13#amenities:
// Waste Disposal, Elevators, 24/7 Security, Hot Water System, Parking Space, Power Backup, CCTV Security, Fire Detection & Safety (the owner's paste listed each twice).
// Add-only: the existing Parking row (UDA: common parking facility) is kept; a name already present is skipped. Needs the amenity options added by
// supabase/migrations/20261209130000_amenity_options_building_services.sql. Dry run by default.
//   NODE_ENV=production npx tsx scripts/add-harbour-view-amenities-2026-12-09.ts [--apply]
import path from 'node:path'
import { config as loadEnv } from 'dotenv'
loadEnv({ path: path.join(process.cwd(), '.env.local') })
const apply = process.argv.includes('--apply')
const cfg = ((await import('../payload.config')) as any).default
const { getPayload } = await import('payload')
const SO = (await import('../src/collections/shared-fields')) as any
const payload = await getPayload({ config: cfg })
const wanted: { name: string; description?: string }[] = [
  { name: 'Parking' }, { name: 'Waste Disposal' }, { name: 'Elevators' }, { name: 'Security', description: '24/7 security' }, { name: 'Hot Water System' },
  { name: 'Power Backup' }, { name: 'CCTV', description: 'CCTV security' }, { name: 'Fire Detection & Safety' },
]
for (const w of wanted) if (!(SO.AMENITY_NAME_OPTIONS as string[]).includes(w.name)) throw new Error('amenity not in vocabulary ' + w.name)
const p: any = await payload.findByID({ collection: 'projects', id: 195, depth: 0, overrideAccess: true })
if (p.slug !== 'harbour-view-residencies-colombo-13') throw new Error('unexpected project')
const have = (p.amenities ?? []).map(({ id: _id, ...r }: any) => r)
const add = wanted.filter((w) => !have.some((h: any) => h.name === w.name))
console.log('amenities now', have.map((h: any) => h.name).join(', '), '| adding', add.map((a) => a.name).join(', '))
if (apply && add.length) {
  await payload.update({ collection: 'projects', id: 195, data: { amenities: [...have, ...add] } as never, overrideAccess: true })
  const a: any = await payload.findByID({ collection: 'projects', id: 195, depth: 0, overrideAccess: true }); console.log('saved:', a.amenities.map((x: any) => x.name).join(', '))
}
process.exit(0)
