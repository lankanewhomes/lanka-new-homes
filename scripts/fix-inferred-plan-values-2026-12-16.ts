/* eslint-disable @typescript-eslint/no-explicit-any -- one-off data script */
// Owner 2026-12-15: "only get data from the developer's website or when I give you. don't make up numbers" (brochure is fine too).
// Takes back plan values from fill-empty-lists-from-developer-2026-12-16.ts that the developer did NOT state itself:
//  - grand-edge-colombo-06, grand-legacy-colombo-03: bathroom counts were counted from the developer's room lists -> plans removed (list empty again).
//  - green-arcade-residencies-kottawa, viyathpura-pannipitiya: the plan-to-type mapping was assumed from tab order; the 3-bedroom plan (no size, drawing guessed) is removed
//    and the 2-bedroom plan loses the assumed "Type A" name (developer badge states: 2 bedroom, 750 sq ft, 2 bathrooms).
//  - rush-tower-2-dehiwala, street-rush-residencies-mount-lavinia: Sold Out / Available was read from a true/false chart flag, never stated in words -> availability cleared.
// Dry run by default.  NODE_ENV=production npx tsx scripts/fix-inferred-plan-values-2026-12-16.ts [--apply]
import path from 'node:path'
import { config as loadEnv } from 'dotenv'
loadEnv({ path: path.join(process.cwd(), '.env.local') })
const apply = process.argv.includes('--apply')
const cfg = ((await import('../payload.config')) as any).default
const { getPayload } = await import('payload')
const payload = await getPayload({ config: cfg })
const strip = (v: any): any => (Array.isArray(v) ? v.map(strip) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).filter(([k]) => k !== 'id').map(([k, x]) => [k, strip(x)])) : v)
const get = async (slug: string) => (await payload.find({ collection: 'projects' as never, where: { slug: { equals: slug } }, limit: 1, depth: 0, overrideAccess: true })).docs[0] as any
const jobs: Record<string, (plans: any[]) => any[]> = {
  'grand-edge-colombo-06': () => [],
  'grand-legacy-colombo-03': () => [],
  'green-arcade-residencies-kottawa': (p) => p.filter((x) => x.bedrooms === 2).map((x) => ({ ...x, planName: '2 Bedroom Apartment', image: null })),
  'viyathpura-pannipitiya': (p) => p.filter((x) => x.bedrooms === 2).map((x) => ({ ...x, planName: '2 Bedroom Apartment', image: null })),
  'rush-tower-2-dehiwala': (p) => p.map((x) => ({ ...x, availability: null })),
  'street-rush-residencies-mount-lavinia': (p) => p.map((x) => ({ ...x, availability: null })),
}
for (const [slug, fn] of Object.entries(jobs)) {
  const x = await get(slug)
  const before = strip(x.floorPlans ?? [])
  const after = fn(before)
  console.log(slug.padEnd(40), `${before.length} plans -> ${after.length}`)
  if (apply) await payload.update({ collection: 'projects' as never, id: x.id, data: { floorPlans: after } as never, overrideAccess: true, context: { allowEmptyArrays: true } })
}
console.log(apply ? 'applied' : 'DRY RUN: pass --apply')
process.exit(0)
