/* eslint-disable @typescript-eslint/no-explicit-any -- one-off script */
// Owner, 2026-12-10: "Publish both of them. It's ok if it's sold out for this listing." Aquaria (201, Access Residencies) is fully sold out; the owner makes an explicit exception to the
// "never add a fully sold-out listing" rule for this one. Also drops the "do not publish" backend to-do wording. Zion (199) is already published.
//   NODE_ENV=production npx tsx scripts/publish-aquaria-2026-12-10.ts
import path from 'node:path'
import { config as loadEnv } from 'dotenv'
loadEnv({ path: path.join(process.cwd(), '.env.local') })
const cfg = ((await import('../payload.config')) as any).default
const { getPayload } = await import('payload')
const payload = await getPayload({ config: cfg })
const p: any = await payload.findByID({ collection: 'projects', id: 201, depth: 0, overrideAccess: true })
if (p.slug !== 'aquaria-colombo-05') throw new Error('unexpected')
await payload.update({ collection: 'projects', id: 201, data: { isPublished: true } as never, overrideAccess: true })
const todos: any = (await payload.find({ collection: 'listing-todos', where: { project: { equals: 201 } }, limit: 5, depth: 0, overrideAccess: true })).docs
if (todos[0]) await payload.update({ collection: 'listing-todos', id: todos[0].id, data: { title: 'Aquaria: published although sold out (owner exception)', notes: 'Published 2026-12-10 on the owner\'s word ("it\'s ok if it\'s sold out for this listing"). Every unit type A to G is tagged SOLD on accessresidencies.com. Floor plan details read off the drawings; sizes are the printed total areas.' } as never, overrideAccess: true })
const a: any = await payload.findByID({ collection: 'projects', id: 201, depth: 0, overrideAccess: true })
const z: any = await payload.findByID({ collection: 'projects', id: 199, depth: 0, overrideAccess: true })
console.log('Aquaria published:', a.isPublished, '| Zion published:', z.isPublished)
process.exit(0)
