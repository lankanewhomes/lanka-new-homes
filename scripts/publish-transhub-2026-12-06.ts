/* eslint-disable @typescript-eslint/no-explicit-any -- one-off script */
// Owner 2026-12-06: "Publish them. I will check on it." Publishes the last UDA draft, Transhub Residencies (project 194), with its price doubt still open
// (UDA shows the same Rs 15.7M as Viyathpura). Adds a line to its listing to-do. Dry run by default.
//   NODE_ENV=production npx tsx scripts/publish-transhub-2026-12-06.ts [--apply]
import path from 'node:path'
import { config as loadEnv } from 'dotenv'
loadEnv({ path: path.join(process.cwd(), '.env.local') })
const apply = process.argv.includes('--apply')
const cfg = ((await import('../payload.config')) as any).default
const { getPayload } = await import('payload')
const payload = await getPayload({ config: cfg })
const p: any = (await payload.find({ collection: 'projects', where: { slug: { equals: 'transhub-residencies-makumbura' } }, limit: 1, depth: 0, overrideAccess: true })).docs[0]
if (!p) throw new Error('Transhub not found')
const plans: any[] = p.floorPlans ?? []
console.log(p.id, p.slug, 'published', p.isPublished, '|', plans.length, 'plans,', plans.filter((f) => !f.image).length, 'without drawing | from Rs', p.startingPriceLkr)
if (apply && !p.isPublished) {
  await payload.update({ collection: 'projects', id: p.id, data: { isPublished: true, publishedAt: p.publishedAt ?? new Date().toISOString() } as never, overrideAccess: true })
  const t: any = (await payload.find({ collection: 'listing-todos', where: { project: { equals: p.id } }, limit: 1, depth: 0, overrideAccess: true })).docs[0]
  const note = "Published 2026-12-06 on the owner's go-ahead (owner will check it) with the price doubt still open; re-check the price with the UDA."
  if (t && !String(t.actionTaken ?? '').includes('Published 2026-12-06')) await payload.update({ collection: 'listing-todos', id: t.id, data: { actionTaken: [t.actionTaken, note].filter(Boolean).join('\n'), actionAt: new Date().toISOString() } as never, overrideAccess: true })
}
console.log(apply ? 'APPLIED' : 'DRY RUN')
process.exit(0)
