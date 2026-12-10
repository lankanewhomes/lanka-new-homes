/* eslint-disable @typescript-eslint/no-explicit-any -- one-off script */
// Owner, 2026-12-10: a plan-only feature on the listing page says plain "Yes", never which types. Aathavan (46) had "Maid's Room: Selected three-bedroom apartments" (Excello's site: selected
// three-bedroom apartments include maid's quarters) -> "Yes". Found by scanning all properties for such lines (only Zion, Aquaria and Aathavan had them).
import path from 'node:path'
import { config as loadEnv } from 'dotenv'
loadEnv({ path: path.join(process.cwd(), '.env.local') })
const cfg = ((await import('../payload.config')) as any).default
const { getPayload } = await import('payload')
const payload = await getPayload({ config: cfg })
const strip = ({ id: _id, ...r }: any) => r
const p: any = await payload.findByID({ collection: 'projects', id: 46, depth: 0, overrideAccess: true })
if (p.slug !== 'aathavan-apartments-dehiwala') throw new Error('unexpected')
let n = 0
const groups = (p.unitFeatures ?? []).map((g: any) => ({ ...strip(g), items: (g.items ?? []).map(strip).map((i: any) => { if ((i.field_other ?? i.field) === "Maid's Room" && /selected/i.test(String(i.value_other ?? i.value))) { n++; return { ...i, value: null, value_other: 'Yes' } } return i }) }))
await payload.update({ collection: 'projects', id: 46, data: { unitFeatures: groups } as never, overrideAccess: true })
console.log('Aathavan maid\'s room lines changed:', n)
process.exit(0)
