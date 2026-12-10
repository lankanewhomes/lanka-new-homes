/* eslint-disable @typescript-eslint/no-explicit-any -- one-off script */
// Owner, 2026-12-10: "if it needs to go to facts or key features you decide". Zion Type C's drawing lists a Study Room; no fact row exists for it, so it goes to Key Features > Layout & Space
// ("Study Room: Type C only"). Everything else read off the drawings went to the plan fact sheet (access-plan-details-from-drawings-2026-12-10.ts). Add-only.
import path from 'node:path'
import { config as loadEnv } from 'dotenv'
loadEnv({ path: path.join(process.cwd(), '.env.local') })
const cfg = ((await import('../payload.config')) as any).default
const { getPayload } = await import('payload')
const payload = await getPayload({ config: cfg })
const strip = ({ id: _id, ...r }: any) => r
const p: any = await payload.findByID({ collection: 'projects', id: 199, depth: 0, overrideAccess: true })
if (p.slug !== 'zion-thalawathugoda' || p.isPublished) throw new Error('unexpected')
const groups = (p.unitFeatures ?? []).map((g: any) => ({ ...strip(g), items: (g.items ?? []).map(strip) }))
let g = groups.find((x: any) => x.label === 'Layout & Space')
if (!g) { g = { key: null, key_other: 'Layout & Space', label: 'Layout & Space', items: [] }; groups.push(g) }
if (!g.items.some((i: any) => (i.field_other ?? i.field) === 'Study Room')) g.items.push({ field: null, field_other: 'Study Room', value: null, value_other: 'Type C only' })
await payload.update({ collection: 'projects', id: 199, data: { unitFeatures: groups } as never, overrideAccess: true })
console.log('Layout & Space:', g.items.map((i: any) => `${i.field_other}: ${i.value_other}`).join(' | '))
process.exit(0)
