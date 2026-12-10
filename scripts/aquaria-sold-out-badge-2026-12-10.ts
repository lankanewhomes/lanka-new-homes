/* eslint-disable @typescript-eslint/no-explicit-any -- one-off script */
// Owner, 2026-12-10: "need a badge ... sold out" on https://www.lankanewhomes.com/projects/aquaria-colombo-05. Sets the availability badge (free-text "Other") to "Sold Out"; the listing page now draws it as a red pill.
import path from 'node:path'
import { config as loadEnv } from 'dotenv'
loadEnv({ path: path.join(process.cwd(), '.env.local') })
const cfg = ((await import('../payload.config')) as any).default
const { getPayload } = await import('payload')
const payload = await getPayload({ config: cfg })
const p: any = await payload.findByID({ collection: 'projects', id: 201, depth: 0, overrideAccess: true })
if (p.slug !== 'aquaria-colombo-05') throw new Error('unexpected')
await payload.update({ collection: 'projects', id: 201, data: { availabilityBadge: null, availabilityBadge_other: 'Sold Out' } as never, overrideAccess: true })
const a: any = await payload.findByID({ collection: 'projects', id: 201, depth: 0, overrideAccess: true })
console.log('availability badge:', a.availabilityBadge ?? '(none)', '| other:', a.availabilityBadge_other, '| published', a.isPublished)
process.exit(0)
