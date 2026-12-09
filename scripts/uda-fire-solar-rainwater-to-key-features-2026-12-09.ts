/* eslint-disable @typescript-eslint/no-explicit-any -- one-off script */
// Owner, 2026-12-09: "Fire Detection & Safety, Solar-Powered Lighting, Rainwater Harvesting - these can be in key features".
// On the five UDA listings (191-195) those three leave Amenities and go to Key Features: Safety & Security > Fire Safety; Sustainability > Solar Power, Rainwater Harvesting.
// Wording is the UDA's own (from the import script) or, for Harbour View, the PropertyGuide list. Existing Key Features groups (Comfort & Tech) are kept.
// Dry run by default.  NODE_ENV=production npx tsx scripts/uda-fire-solar-rainwater-to-key-features-2026-12-09.ts [--apply]
import path from 'node:path'
import { config as loadEnv } from 'dotenv'
loadEnv({ path: path.join(process.cwd(), '.env.local') })
const apply = process.argv.includes('--apply')
const cfg = ((await import('../payload.config')) as any).default
const { getPayload } = await import('payload')
const payload = await getPayload({ config: cfg })
const MOVE = ['Fire Detection & Safety', 'Solar-Powered Lighting', 'Rainwater Harvesting']
const row = (field_other: string, value_other: string) => ({ field: null, field_other, value: null, value_other })
const KF: Record<number, { slug: string; fire?: string; solar?: string; rain?: string }> = {
  191: { slug: 'viyathpura-pannipitiya', fire: 'Fire detection and firefighting system', solar: 'Solar system for common area lighting' },
  192: { slug: 'green-arcade-residencies-kottawa', fire: 'Fire detection and firefighting system', solar: 'Solar system for common area lighting' },
  193: { slug: 'crescendo-apartments-malabe', fire: 'Fire detection and firefighting system', solar: 'Solar PV system for common area lighting', rain: 'Rainwater harvesting system' },
  194: { slug: 'transhub-residencies-makumbura', fire: 'Fire detection and firefighting system', solar: 'Solar PV system for common area lighting', rain: 'Rainwater harvesting system' },
  195: { slug: 'harbour-view-residencies-colombo-13', fire: 'Fire detection and safety' },
}
const strip = ({ id: _id, ...r }: any) => r
for (const [idStr, s] of Object.entries(KF)) {
  const id = Number(idStr)
  const p: any = await payload.findByID({ collection: 'projects', id, depth: 0, overrideAccess: true })
  if (p.slug !== s.slug) throw new Error('unexpected project ' + id)
  const amenities = (p.amenities ?? []).filter((a: any) => !MOVE.includes(a.name)).map(strip)
  const groups = (p.unitFeatures ?? []).map((g: any) => ({ ...strip(g), items: (g.items ?? []).map(strip) }))
  const add = (key: string, label: string, rows: [string, string][]) => {
    if (!rows.length) return
    let g = groups.find((x: any) => x.key === key)
    if (!g) { g = { key, label, items: [] }; groups.push(g) }
    for (const [f, v] of rows) if (!g.items.some((i: any) => (i.field_other ?? i.field) === f)) g.items.push(row(f, v))
  }
  add('safety-security', 'Safety & Security', s.fire ? [['Fire Safety', s.fire]] : [])
  add('sustainability', 'Sustainability', [...(s.solar ? [['Solar Power', s.solar] as [string, string]] : []), ...(s.rain ? [['Rainwater Harvesting', s.rain] as [string, string]] : [])])
  console.log(id, s.slug, '\n   amenities:', amenities.map((a: any) => a.name).join(', '), '\n   key features:', groups.map((g: any) => `${g.label}: ${g.items.map((i: any) => i.field_other ?? i.field).join(', ')}`).join(' | '))
  if (apply) { await payload.update({ collection: 'projects', id, data: { amenities, unitFeatures: groups } as never, overrideAccess: true }); console.log('   saved') }
}
process.exit(0)
