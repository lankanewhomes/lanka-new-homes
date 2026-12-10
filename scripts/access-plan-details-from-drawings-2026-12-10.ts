/* eslint-disable @typescript-eslint/no-explicit-any -- one-off script */
// Owner, 2026-12-10: "read the image and add those to the floor plan detail page ... check all of them for both projects" (Zion 199 and Aquaria 201).
// Every figure below was READ OFF the developer's own floor plan drawing (the images on our media storage, copied from accessresidencies.com): the Sq.Ft. table (Area, Balconies, Total Area),
// the bedroom / toilet / maid's room / pantry list. Nothing computed. Zion: Area + Balconies + Total as printed. Aquaria: the earlier sizes were the "Area" column only; the printed Total Area is now the plan size.
// Existing image, price, availability and name of each plan are kept. Also (owner: "you can add it to fact sections"): AC and hot water as the developer's specification states them, and the drying yard under Utility area (Zion B to G). Not stored (no fact row): room sizes and the study room of Zion Type C.
//   NODE_ENV=production npx tsx scripts/access-plan-details-from-drawings-2026-12-10.ts [--apply]
import path from 'node:path'
import { config as loadEnv } from 'dotenv'
loadEnv({ path: path.join(process.cwd(), '.env.local') })
const apply = process.argv.includes('--apply')
const cfg = ((await import('../payload.config')) as any).default
const { getPayload } = await import('payload')
const payload = await getPayload({ config: cfg })
type D = { beds: number; baths: number; area: number; balc: number; total: number; maid?: boolean; yard?: boolean }
const ZION: Record<string, D> = {
  'Type A': { beds: 2, baths: 2, area: 814.51, balc: 136.37, total: 950 },
  'Type B': { beds: 1, baths: 1, area: 627.75, balc: 135.08, total: 763, yard: true },
  'Type C': { beds: 3, baths: 2, area: 1185.97, balc: 252.63, total: 1439, maid: true, yard: true },
  'Type D': { beds: 3, baths: 2, area: 1184.04, balc: 248.21, total: 1432, maid: true, yard: true },
  'Type E': { beds: 3, baths: 2, area: 1184.47, balc: 247.78, total: 1432, maid: true, yard: true },
  'Type F': { beds: 3, baths: 2, area: 1185.43, balc: 270.49, total: 1456, maid: true, yard: true },
  'Type G': { beds: 3, baths: 2, area: 1156.37, balc: 247.67, total: 1404, maid: true, yard: true },
}
const AQUARIA: Record<string, D> = {
  'Type A': { beds: 3, baths: 2, area: 1183, balc: 180, total: 1363, maid: true },
  'Type B': { beds: 1, baths: 1, area: 484, balc: 57, total: 541 },
  'Type C': { beds: 1, baths: 1, area: 456, balc: 50, total: 506 },
  'Type D': { beds: 3, baths: 2, area: 1124.5, balc: 204.5, total: 1329, maid: true },
  'Type E': { beds: 2, baths: 2, area: 900, balc: 80, total: 980, maid: true },
  'Type F': { beds: 2, baths: 2, area: 688.6, balc: 64.6, total: 753.2 },
  'Type G': { beds: 2, baths: 2, area: 945, balc: 208, total: 1153, maid: true },
}
const strip = ({ id: _id, ...r }: any) => r
for (const [id, slug, table] of [[199, 'zion-thalawathugoda', ZION], [201, 'aquaria-colombo-05', AQUARIA]] as [number, string, Record<string, D>][]) {
  const p: any = await payload.findByID({ collection: 'projects', id, depth: 0, overrideAccess: true })
  if (p.slug !== slug || p.isPublished) throw new Error('unexpected / published: ' + slug)
  const plans = (p.floorPlans ?? []).map(strip).map((f: any) => {
    const d = table[f.planName]; if (!d) throw new Error('no data for ' + f.planName)
    return { ...f, bedrooms: d.beds, bathrooms: d.baths, floorAreaSqFt: d.total, interiorSizeSqFt: d.area, balconySizeSqFt: d.balc, outdoorSpace: 'Balconies', pantry: 'Yes', acProvision_other: 'Units in the bedrooms and the living and dining area', hotWater_other: 'Geyser in the toilets', ...(d.maid ? { maidsRoom: 'Yes' } : {}), ...(d.yard ? { utilityArea_other: 'Drying yard' } : {}) }
  })
  console.log(id, slug, '\n  ' + plans.map((f: any) => `${f.planName}: ${f.bedrooms} bed, ${f.bathrooms} bath, ${f.floorAreaSqFt} total (${f.interiorSizeSqFt} + ${f.balconySizeSqFt} balconies)${f.maidsRoom ? ", maid's room" : ''}`).join('\n  '))
  if (apply) {
    const lo = Math.min(...plans.map((f: any) => f.floorAreaSqFt)), hi = Math.max(...plans.map((f: any) => f.floorAreaSqFt))
    await payload.update({ collection: 'projects', id, data: { floorPlans: plans, floorAreaRange: `${lo.toLocaleString('en-US')} - ${hi.toLocaleString('en-US')} sq ft (total area)` } as never, overrideAccess: true })
    console.log('  saved')
  }
}
process.exit(0)
