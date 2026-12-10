/* eslint-disable @typescript-eslint/no-explicit-any -- one-off script */
// Owner, 2026-12-10: "Not aquaria ... Don't post Aquaria ... wrong chat". Undoes scripts/publish-aquaria-2026-12-10.ts: Aquaria Colombo 05 (id 201, fully sold out) goes back to a hidden draft. Zion stays published.
//   NODE_ENV=production npx tsx scripts/unpublish-aquaria-2026-12-10.ts
import path from 'node:path'
import { config as loadEnv } from 'dotenv'
loadEnv({ path: path.join(process.cwd(), '.env.local') })
const cfg = ((await import('../payload.config')) as any).default
const { getPayload } = await import('payload')
const payload = await getPayload({ config: cfg })
const p: any = await payload.findByID({ collection: 'projects', id: 201, depth: 0, overrideAccess: true })
if (p.slug !== 'aquaria-colombo-05') throw new Error('unexpected project')
await payload.update({ collection: 'projects', id: 201, data: { isPublished: false } as never, overrideAccess: true })
const a: any = await payload.findByID({ collection: 'projects', id: 201, depth: 0, overrideAccess: true })
const z: any = await payload.findByID({ collection: 'projects', id: 199, depth: 0, overrideAccess: true })
console.log('Aquaria published:', a.isPublished, '| Zion published:', z.isPublished)
process.exit(0)
