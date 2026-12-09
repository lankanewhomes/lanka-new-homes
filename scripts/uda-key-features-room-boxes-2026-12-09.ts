/* eslint-disable @typescript-eslint/no-explicit-any -- one-off script */
// Owner, 2026-12-09: Green Arcade (192) and Viyathpura (191) Key Features in the room-box layout (like Viva La Vida / the Specifications example):
// each category row opens to boxes with a title (field) and its lines. Same facts as before (the UDA's own list), nothing new: plain lines get a title.
// Only plain (field-less) items are converted; items that already have a field are left alone. Idempotent. Dry run by default.
//   NODE_ENV=production npx tsx scripts/uda-key-features-room-boxes-2026-12-09.ts [--apply]
import path from 'node:path'
import { config as loadEnv } from 'dotenv'
loadEnv({ path: path.join(process.cwd(), '.env.local') })
const apply = process.argv.includes('--apply')
const cfg = ((await import('../payload.config')) as any).default
const { getPayload } = await import('payload')
const payload = await getPayload({ config: cfg })
const RULES: [RegExp, string][] = [
  [/gas/i, 'Gas'], [/meter/i, 'Water & Electricity'], [/uninterrupted water/i, 'Water Supply'], [/waste/i, 'Waste Management'], [/sewer/i, 'Sewerage'],
  [/elevator|lift/i, 'Elevators'], [/generator/i, 'Power Backup'], [/cctv|security/i, 'Security'], [/fire/i, 'Fire Safety'],
  [/solar/i, 'Solar Power'], [/rainwater/i, 'Rainwater Harvesting'], [/electric vehicle|ev charging/i, 'EV Charging'],
]
for (const [id, slug] of [[192, 'green-arcade-residencies-kottawa'], [191, 'viyathpura-pannipitiya']] as [number, string][]) {
  const p: any = await payload.findByID({ collection: 'projects', id, depth: 0, overrideAccess: true })
  if (p.slug !== slug) throw new Error('unexpected project ' + id)
  let changed = 0
  const unitFeatures = (p.unitFeatures ?? []).map((g: any) => ({
    ...g,
    items: (g.items ?? []).map((i: any) => {
      if (i.field || i.field_other) return i
      const text = String(i.value ?? i.value_other ?? '')
      const hit = RULES.find(([re]) => re.test(text))
      if (!hit) throw new Error(`no title for "${text}" in ${slug}`)
      changed++
      return { ...i, field: null, field_other: hit[1] }
    }),
  }))
  console.log(id, slug, 'items given a title:', changed)
  for (const g of unitFeatures) console.log('  ', g.label, '->', g.items.map((i: any) => `${i.field_other ?? i.field}: ${i.value_other ?? i.value}`).join(' | '))
  if (apply && changed) { await payload.update({ collection: 'projects', id, data: { unitFeatures } as never, overrideAccess: true }); console.log('   saved') }
}
process.exit(0)
