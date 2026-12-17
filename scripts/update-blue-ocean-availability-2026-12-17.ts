/* eslint-disable @typescript-eslint/no-explicit-any -- one-off script */
// Blue Ocean's own project list (blueoceangroup.lk/apartments-for-sale, read 2026-12-17) marks Seaview Heights and Grand Lavinia "SOLD OUT"
// and Royal Edge "ONLY 2 UNITS AVAILABLE". Sold-out listings stay published (owner rule) with status Sold Out; Royal Edge gets 2 available
// units and the "Last Few Units" badge. Dry run by default; --apply writes.
//   NODE_ENV=production npx tsx scripts/update-blue-ocean-availability-2026-12-17.ts [--apply]
import path from 'node:path'
import { config as loadEnv } from 'dotenv'
loadEnv({ path: path.join(process.cwd(), '.env.local') })
const apply = process.argv.includes('--apply')
const cfg = ((await import('../payload.config')) as any).default
const { getPayload } = await import('payload')
const payload = await getPayload({ config: cfg })
const CHANGES: Record<string, Record<string, any>> = {
  'seaview-heights-mount-lavinia': { status: 'Sold Out', availableUnits: 0 },
  'grand-lavinia-mount-lavinia': { status: 'Sold Out', availableUnits: 0 },
  'royal-edge-colombo-06': { availableUnits: 2, availabilityBadge: 'Last Few Units' },
}
for (const [slug, data] of Object.entries(CHANGES)) {
  const p: any = (await payload.find({ collection: 'projects', where: { slug: { equals: slug } }, depth: 0, limit: 1, overrideAccess: true })).docs[0]
  if (!p) { console.log('missing', slug); continue }
  console.log(slug, 'before', JSON.stringify(Object.fromEntries(Object.keys(data).map((k) => [k, p[k]]))), 'after', JSON.stringify(data))
  if (apply) await payload.update({ collection: 'projects', id: p.id, data: data as never, overrideAccess: true })
}
console.log(apply ? 'APPLIED' : 'DRY RUN')
process.exit(0)
