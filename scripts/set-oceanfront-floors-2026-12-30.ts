/* eslint-disable @typescript-eslint/no-explicit-any -- one-off update script */
// Owner, 2026-12-30: "go with brochure" -> Oceanfront Marine Drive (id 176) floors 21 (ICC brochure: "Rising 21 floors high with 118 apartments"; was 22).
// Also fixes "22 floors" wording anywhere on the listing (description, highlights, type note, key features). --apply writes.
import path from 'node:path'
import { config as loadEnv } from 'dotenv'
loadEnv({ path: path.join(process.cwd(), '.env.local') })
const apply = process.argv.includes('--apply')
const cfg = ((await import('../payload.config')) as any).default
const { getPayload } = await import('payload')
const payload = await getPayload({ config: cfg })
const p: any = await payload.findByID({ collection: 'projects', id: 176, depth: 0, overrideAccess: true })
const fix = (v: any) => (typeof v === 'string' ? v.replace(/\b22[- ](floors?|storey|stories)\b/gi, (_m, w) => `21 ${w}`).replace(/\b22 Floors\b/g, '21 Floors') : v)
const data: any = { floors: 21 }
const deep = (v: any): any => (Array.isArray(v) ? v.map(deep) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, deep(x)])) : fix(v))
for (const [k, v] of Object.entries(p)) {
  if (['id', 'createdAt', 'updatedAt', 'unitFeatures', 'floors'].includes(k)) continue
  const n = deep(v)
  if (JSON.stringify(n) !== JSON.stringify(v)) data[k] = n
}
const groups = (p.unitFeatures ?? []).map((g: any) => ({ ...g, items: g.items.map((i: any) => ({ ...i, value_other: fix(i.value_other) })) }))
if (JSON.stringify(groups) !== JSON.stringify(p.unitFeatures)) data.unitFeatures = groups
console.log('floors', p.floors, '-> 21; also', Object.keys(data).filter((k) => k !== 'floors').join(',') || 'nothing else')
if (apply) { await payload.update({ collection: 'projects', id: 176, data, overrideAccess: true }); console.log('saved') }
process.exit(0)
