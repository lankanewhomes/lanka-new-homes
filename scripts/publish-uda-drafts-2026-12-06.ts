/* eslint-disable @typescript-eslint/no-explicit-any -- one-off script */
// Owner, 2026-12-06: publish four of the five UDA drafts now and hold Transhub Residencies until the UDA confirms its price
// (its "Rs 15.7 million upwards" is the same figure as Viyathpura's). No figures are changed: this only turns isPublished on.
// Before publishing, each project is checked: the slug matches, it has floor plan rows, and every row has its drawing
// (each row becomes its own page at /projects/<slug>/floor-plans/<plan>). A project that fails a check is not published.
// The open doubts stay on each listing's to-do (not ticked off); a line saying it was published with them open is added.
// The dry run also prints the current state of all five drafts, Transhub included. Idempotent.
//   NODE_ENV=production npx tsx scripts/publish-uda-drafts-2026-12-06.ts [--apply]
import path from 'node:path'
import { config as loadEnv } from 'dotenv'
loadEnv({ path: path.join(process.cwd(), '.env.local') })
const apply = process.argv.includes('--apply')
const cfg = ((await import('../payload.config')) as any).default
const { getPayload } = await import('payload')
const payload = await getPayload({ config: cfg })

const PUBLISH = ['viyathpura-pannipitiya', 'green-arcade-residencies-kottawa', 'crescendo-apartments-malabe', 'harbour-view-residencies-colombo-13']
const HOLD = ['transhub-residencies-makumbura']
const NOTE = 'Published 2026-12-06 on the owner\'s go-ahead with the doubts above still open; re-check them with the UDA. Transhub stays unpublished until its price is confirmed.'

const dev: any = (await payload.find({ collection: 'developers', where: { slug: { equals: 'urban-development-authority' } }, limit: 1, depth: 0, overrideAccess: true })).docs[0]
console.log('developer:', dev ? `${dev.id} ${dev.name}` : 'MISSING (run the 2026-11-27 import first)')

const problems: string[] = []
for (const slug of [...PUBLISH, ...HOLD]) {
  const p: any = (await payload.find({ collection: 'projects', where: { slug: { equals: slug } }, limit: 1, depth: 0, overrideAccess: true })).docs[0]
  if (!p) { problems.push(`${slug}: not found`); console.log('MISSING', slug); continue }
  const plans: any[] = p.floorPlans ?? []
  const noDrawing = plans.filter((f) => !f.image).map((f) => f.planName)
  console.log(`${p.id} ${slug} | published ${p.isPublished} | ${plans.length} plans | from Rs ${p.startingPriceLkr}`)
  for (const f of plans) console.log(`    ${f.planName} | ${f.bedrooms} bed ${f.bathrooms} bath | ${f.floorAreaSqFt || '-'} sq ft | Rs ${f.startingPriceLkr || 'contact'} | ${f.image ? 'drawing' : 'NO DRAWING'}`)
  if (HOLD.includes(slug)) { console.log('    held: not published'); continue }
  if (p.isPublished) { console.log('    already published'); continue }
  if (!plans.length || noDrawing.length) { problems.push(`${slug}: ${plans.length ? 'no drawing for ' + noDrawing.join(', ') : 'no floor plans'} (was the 2026-11-28 floor plan script applied?)`); continue }
  if (!dev || p.developer !== dev.id) { problems.push(`${slug}: developer is not the UDA record`); continue }
  if (!apply) { console.log('    would publish'); continue }
  await payload.update({ collection: 'projects', id: p.id, data: { isPublished: true } as never, overrideAccess: true })
  const t: any = (await payload.find({ collection: 'listing-todos', where: { project: { equals: p.id } }, limit: 1, depth: 0, overrideAccess: true })).docs[0]
  if (t && !String(t.actionTaken ?? '').includes('Published 2026-12-06')) {
    await payload.update({ collection: 'listing-todos', id: t.id, data: { actionTaken: [t.actionTaken, NOTE].filter(Boolean).join('\n'), actionAt: new Date().toISOString() } as never, overrideAccess: true })
  }
  const after: any = await payload.findByID({ collection: 'projects', id: p.id, depth: 0, overrideAccess: true })
  console.log('    published:', after.isPublished)
}
if (problems.length) console.log('\nNOT PUBLISHED:\n  ' + problems.join('\n  '))
console.log(apply ? 'APPLIED' : 'DRY RUN')
process.exit(0)
