/* eslint-disable @typescript-eslint/no-explicit-any -- one-off script */
// Owner, 2026-12-10: "Utility area: Drying yard - this can go into key features. Check all the floor plans". Drawings re-read:
//   Zion: Drying Yard on Types B, C, D, E, F, G (not A)  -> Key Features > Layout & Space "Drying Yard: Types B to G"; the Utility area fact row is cleared on those plans.
//   Aquaria: no drying yard; a Terrace on Types A, D and G (inside their printed balcony / total area) -> Key Features > Layout & Space "Terrace: Types A, D and G".
//   Zion Study Room (Type C) was already added. NODE_ENV=production npx tsx scripts/drying-yard-and-terrace-to-key-features-2026-12-10.ts
import path from 'node:path'
import { config as loadEnv } from 'dotenv'
loadEnv({ path: path.join(process.cwd(), '.env.local') })
const cfg = ((await import('../payload.config')) as any).default
const { getPayload } = await import('payload')
const payload = await getPayload({ config: cfg })
const strip = ({ id: _id, ...r }: any) => r
const addKf = (p: any, title: string, value: string) => {
  const groups = (p.unitFeatures ?? []).map((g: any) => ({ ...strip(g), items: (g.items ?? []).map(strip) }))
  let g = groups.find((x: any) => x.label === 'Layout & Space')
  if (!g) { g = { key: null, key_other: 'Layout & Space', label: 'Layout & Space', items: [] }; groups.push(g) }
  if (!g.items.some((i: any) => (i.field_other ?? i.field) === title)) g.items.push({ field: null, field_other: title, value: null, value_other: value })
  return groups
}
{
  const p: any = await payload.findByID({ collection: 'projects', id: 199, depth: 0, overrideAccess: true })
  if (p.slug !== 'zion-thalawathugoda' || p.isPublished) throw new Error('unexpected')
  const floorPlans = (p.floorPlans ?? []).map(strip).map(({ utilityArea_other: _u, utilityArea: _a, ...f }: any) => f)
  await payload.update({ collection: 'projects', id: 199, data: { floorPlans, unitFeatures: addKf(p, 'Drying Yard', 'Types B to G') } as never, overrideAccess: true })
  console.log('Zion: drying yard to Key Features; utility-area fact cleared on', floorPlans.length, 'plans')
}
{
  const p: any = await payload.findByID({ collection: 'projects', id: 201, depth: 0, overrideAccess: true })
  if (p.slug !== 'aquaria-colombo-05' || p.isPublished) throw new Error('unexpected')
  await payload.update({ collection: 'projects', id: 201, data: { unitFeatures: addKf(p, 'Terrace', 'Types A, D and G') } as never, overrideAccess: true })
  console.log('Aquaria: terrace to Key Features')
}
process.exit(0)
