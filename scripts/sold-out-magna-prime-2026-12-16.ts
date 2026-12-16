/* eslint-disable @typescript-eslint/no-explicit-any -- one-off script */
// Owner 2026-12-16: "if its sold out update the listing". Both developer pages show SOLD OUT (read 2026-12-16): Magna Mattegoda and Prime Villas Thalawathugoda.
// Sets project status to 'Sold Out' and the availability badge to 'Sold Out' (free-text Other, drawn as the red pill like Aquaria); every floor plan availability -> 'Sold Out'. Nothing else touched. Dry run by default.
//   NODE_ENV=production npx tsx scripts/sold-out-magna-prime-2026-12-16.ts [--apply]
import path from 'node:path'
import { config as loadEnv } from 'dotenv'
loadEnv({ path: path.join(process.cwd(), '.env.local') })
const apply = process.argv.includes('--apply')
const cfg = ((await import('../payload.config')) as any).default
const { getPayload } = await import('payload')
const payload = await getPayload({ config: cfg })
const hits = (await payload.find({ collection: 'projects' as never, where: { or: [{ slug: { contains: 'magna' } }, { slug: { contains: 'prime-villas' } }] }, limit: 20, depth: 0, overrideAccess: true })).docs as any[]
for (const x of hits) {
  console.log(x.id, x.slug, '| status', x.status, '| badge', x.availabilityBadge, '/', x.availabilityBadge_other, '| published', x.isPublished, '| plans', (x.floorPlans ?? []).map((p: any) => `${p.planName}:${p.availability}`).join(', '))
  if (!/^(magna-mattegoda|prime-villas-thalawathugoda)/.test(x.slug)) continue
  if (!apply) continue
  const data: any = { status: 'Sold Out', availabilityBadge: null, availabilityBadge_other: 'Sold Out' }
  if (x.floorPlans?.length) data.floorPlans = x.floorPlans.map((p: any) => ({ ...p, availability: 'Sold Out' }))
  await payload.update({ collection: 'projects' as never, id: x.id, data, overrideAccess: true } as never)
  const a: any = await payload.findByID({ collection: 'projects' as never, id: x.id, depth: 0, overrideAccess: true })
  console.log('  ->', a.status, '|', a.availabilityBadge_other, '|', (a.floorPlans ?? []).map((p: any) => p.availability).join(','), '| plans', a.floorPlans?.length)
}
console.log(apply ? 'applied' : 'DRY RUN: pass --apply')
process.exit(0)
