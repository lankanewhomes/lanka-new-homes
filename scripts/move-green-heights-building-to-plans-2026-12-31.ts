/* eslint-disable @typescript-eslint/no-explicit-any -- one-off data script */
// Owner 2026-12-31: the "building" picture on The Green Heights belongs in the floor plans, not the gallery.
//   $env:NODE_ENV="production"; npx tsx scripts/move-green-heights-building-to-plans-2026-12-31.ts [--apply]
import path from 'node:path'
import { config as loadEnv } from 'dotenv'
loadEnv({ path: path.join(process.cwd(), '.env.local') })
const apply = process.argv.includes('--apply')
const cfg = ((await import('../payload.config')) as any).default
const { getPayload } = await import('payload')
const payload = await getPayload({ config: cfg })
const SLUG = 'the-green-heights-rajagiriya'
const MATCH = 'the-green-heights-building.jpg'
const p: any = (await payload.find({ collection: 'projects' as never, where: { slug: { equals: SLUG } }, limit: 1, overrideAccess: true, depth: 0 })).docs[0]
if (!p) throw new Error('not found')
const gallery: any[] = p.gallery || []
const plans: any[] = p.blockPlanImages || []
const s = (x: any) => JSON.stringify(x)
const hit = gallery.filter((g) => s(g).includes(MATCH))
console.log('gallery', gallery.length, 'match', hit.length, 'plans', plans.length)
console.log(s(hit))
if (!hit.length || plans.some((b) => s(b).includes(MATCH))) { console.log('nothing to do'); process.exit(0) }
const strip = ({ id: _id, ...r }: any) => r
const newGallery = gallery.filter((g) => !s(g).includes(MATCH)).map(strip)
const newPlans = [{ label: 'Building plan', image: hit[0].image }, ...plans.map(strip)]
if (!apply) { console.log('dry run'); process.exit(0) }
await payload.update({ collection: 'projects' as never, id: p.id, data: { gallery: newGallery, blockPlanImages: newPlans } as any, overrideAccess: true })
console.log('done: gallery', newGallery.length, 'plans', newPlans.length)
process.exit(0)
