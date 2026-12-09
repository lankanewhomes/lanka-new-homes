/* eslint-disable @typescript-eslint/no-explicit-any -- one-off script */
// Owner, 2026-12-09: Harbour View (195) Key Features were built from building services; per the owner's example lists those belong in Amenities
// (done by uda-place-amenities-and-key-features-2026-12-09.ts). The UDA publishes no per-unit specs for Harbour View, so Key Features is cleared on purpose.
// The protect-arrays safety hook needs context.allowEmptyArrays for that. Only the rows made on 2026-12-09 (building-services groups) are cleared.
import path from 'node:path'
import { config as loadEnv } from 'dotenv'
loadEnv({ path: path.join(process.cwd(), '.env.local') })
const cfg = ((await import('../payload.config')) as any).default
const { getPayload } = await import('payload')
const payload = await getPayload({ config: cfg })
const p: any = await payload.findByID({ collection: 'projects', id: 195, depth: 0, overrideAccess: true })
if (p.slug !== 'harbour-view-residencies-colombo-13') throw new Error('unexpected project')
const keys = (p.unitFeatures ?? []).map((g: any) => g.key)
console.log('groups now', keys.join(', '))
if (keys.every((k: string) => ['utilities', 'building-services', 'safety-security'].includes(k))) {
  await payload.update({ collection: 'projects', id: 195, data: { unitFeatures: [] } as never, overrideAccess: true, context: { allowEmptyArrays: true } })
  const a: any = await payload.findByID({ collection: 'projects', id: 195, depth: 0, overrideAccess: true }); console.log('saved: groups', a.unitFeatures?.length ?? 0)
}
process.exit(0)
