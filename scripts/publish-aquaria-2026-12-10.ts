/* eslint-disable @typescript-eslint/no-explicit-any -- one-off script */
// Owner, 2026-12-10: "Zion and from the same developers access" = put both Access Residencies listings live (Zion was published earlier today, scripts/publish-zion-2026-12-10.ts). Publishes Aquaria Colombo 05 (id 201).
// Aquaria is fully sold out (summary says "All unit types are sold"); it was kept hidden under the never-add-sold-out rule until the owner said to publish it, so it goes live as a sold listing.
//   NODE_ENV=production npx tsx scripts/publish-aquaria-2026-12-10.ts
import path from 'node:path'
import { config as loadEnv } from 'dotenv'
loadEnv({ path: path.join(process.cwd(), '.env.local') })
const cfg = ((await import('../payload.config')) as any).default
const { getPayload } = await import('payload')
const payload = await getPayload({ config: cfg })
const p: any = await payload.findByID({ collection: 'projects', id: 201, depth: 0, overrideAccess: true })
if (p.slug !== 'aquaria-colombo-05') throw new Error('unexpected project')
await payload.update({ collection: 'projects', id: 201, data: { isPublished: true } as never, overrideAccess: true })
const a: any = await payload.findByID({ collection: 'projects', id: 201, depth: 0, overrideAccess: true })
console.log('Aquaria published:', a.isPublished, '| status', a.status, '| plans', a.floorPlans?.length)
process.exit(0)
