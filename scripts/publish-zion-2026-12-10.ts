/* eslint-disable @typescript-eslint/no-explicit-any -- one-off script */
// Owner, 2026-12-10: "make it live" after reviewing the Zion preview (Access Residencies, Thalawathugoda). Sets the new "Study room" plan fact on Type C (read off its drawing) and publishes Zion (id 199).
// Aquaria (201) is fully sold out and is NOT published (owner rule: never add a fully sold-out listing). The three PropertyGuide-built drafts (196, 197, 200) are not published either.
//   NODE_ENV=production npx tsx scripts/publish-zion-2026-12-10.ts
import path from 'node:path'
import { config as loadEnv } from 'dotenv'
loadEnv({ path: path.join(process.cwd(), '.env.local') })
const cfg = ((await import('../payload.config')) as any).default
const { getPayload } = await import('payload')
const payload = await getPayload({ config: cfg })
const strip = ({ id: _id, ...r }: any) => r
const p: any = await payload.findByID({ collection: 'projects', id: 199, depth: 0, overrideAccess: true })
if (p.slug !== 'zion-thalawathugoda') throw new Error('unexpected project')
const floorPlans = (p.floorPlans ?? []).map(strip).map((f: any) => (f.planName === 'Type C' ? { ...f, studyRoom: 'Yes' } : f))
await payload.update({ collection: 'projects', id: 199, data: { floorPlans, isPublished: true } as never, overrideAccess: true })
const a: any = await payload.findByID({ collection: 'projects', id: 199, depth: 0, overrideAccess: true })
console.log('Zion published:', a.isPublished, '| plans', a.floorPlans.length, '| Type C study room', a.floorPlans.find((f: any) => f.planName === 'Type C')?.studyRoom)
const aq: any = await payload.findByID({ collection: 'projects', id: 201, depth: 0, overrideAccess: true })
console.log('Aquaria published:', aq.isPublished)
process.exit(0)
