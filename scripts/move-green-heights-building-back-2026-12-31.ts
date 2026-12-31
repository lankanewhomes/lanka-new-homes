/* eslint-disable @typescript-eslint/no-explicit-any -- one-off data script */
// Owner 2026-12-31 ("soor this one"): they meant the typical floor plan, not the building picture. Undo
// move-green-heights-building-to-plans-2026-12-31.ts: the building picture goes back to the gallery (first place).
//   $env:NODE_ENV="production"; npx tsx scripts/move-green-heights-building-back-2026-12-31.ts [--apply]
import path from 'node:path'
import { config as loadEnv } from 'dotenv'
loadEnv({ path: path.join(process.cwd(), '.env.local') })
const apply = process.argv.includes('--apply')
const cfg = ((await import('../payload.config')) as any).default
const { getPayload } = await import('payload')
const payload = await getPayload({ config: cfg })
const MATCH = 'the-green-heights-building.jpg'
const p: any = (await payload.find({ collection: 'projects' as never, where: { slug: { equals: 'the-green-heights-rajagiriya' } }, limit: 1, overrideAccess: true, depth: 0 })).docs[0]
const gallery: any[] = p.gallery || []
const plans: any[] = p.blockPlanImages || []
const s = (x: any) => JSON.stringify(x)
const hit = plans.filter((b) => s(b).includes(MATCH))
console.log('plans', plans.length, 'match', hit.length, 'gallery', gallery.length)
if (!hit.length || gallery.some((g) => s(g).includes(MATCH))) { console.log('nothing to do'); process.exit(0) }
const strip = ({ id: _id, ...r }: any) => r
const newPlans = plans.filter((b) => !s(b).includes(MATCH)).map(strip)
const newGallery = [{ label: 'The Green Heights building', image: hit[0].image }, ...gallery.map(strip)]
if (!apply) { console.log('dry run'); process.exit(0) }
await payload.update({ collection: 'projects' as never, id: p.id, data: { gallery: newGallery, blockPlanImages: newPlans } as any, overrideAccess: true })
console.log('done: gallery', newGallery.length, 'plans', newPlans.length)
process.exit(0)
