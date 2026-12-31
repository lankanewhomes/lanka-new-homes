/* eslint-disable @typescript-eslint/no-explicit-any -- one-off data script */
// Owner 2026-12-31 ("selling change"): Grand Lavinia (159) and Seaview Heights (155) showed Sold Out, but
// blueoceangroup.lk lists both as ongoing. Status -> Now Selling.
//   $env:NODE_ENV="production"; npx tsx scripts/blue-ocean-sold-out-to-selling-2026-12-31.ts [--apply]
import path from 'node:path'
import { config as loadEnv } from 'dotenv'
loadEnv({ path: path.join(process.cwd(), '.env.local') })
const apply = process.argv.includes('--apply')
const cfg = ((await import('../payload.config')) as any).default
const { getPayload } = await import('payload')
const payload = await getPayload({ config: cfg })
for (const id of [159, 155]) {
  const p: any = await payload.findByID({ collection: 'projects' as never, id, depth: 0, overrideAccess: true })
  console.log(id, p.slug, p.status, '|', p.constructionStatus)
  if (p.status !== 'Sold Out') continue
  if (apply) {
    await payload.update({ collection: 'projects' as never, id, data: { status: 'Now Selling' } as any, overrideAccess: true })
    console.log('  -> Now Selling')
  }
}
process.exit(0)
