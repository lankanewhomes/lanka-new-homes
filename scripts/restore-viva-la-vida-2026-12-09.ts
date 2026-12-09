/* eslint-disable @typescript-eslint/no-explicit-any -- one-off restore */
// Owner, 2026-12-09: Viva La Vida lost its 7 floor plans and its Key Features (Specifications, Finishes, General Features, Indoor Features) in BOTH Payload and the Supabase copy today.
// The page payload of the live site (saved at the start of this session) still held them: extracted to docs/listings/recovered/viva-la-vida-floor-plans-key-features-2026-12-09.json.
// Writes those two arrays back (only when empty / items empty). Same validation-retry method as restore-arrays-from-mirror.ts.
//   NODE_ENV=production npx tsx scripts/restore-viva-la-vida-2026-12-09.ts
import path from 'node:path'
import { config as loadEnv } from 'dotenv'
loadEnv({ path: path.join(process.cwd(), '.env.local') })
const cfg = ((await import('../payload.config')) as any).default
const { getPayload } = await import('payload')
const payload = await getPayload({ config: cfg })
import fs from 'node:fs'
const slugs = ['viva-la-vida']
const sb = new Map<string, any>([['viva-la-vida', JSON.parse(fs.readFileSync('docs/listings/recovered/viva-la-vida-floor-plans-key-features-2026-12-09.json', 'utf8'))]])
const KEYS = ['floorPlans', 'unitFeatures']
// unitFeatures counts as empty when every group has no items (groups with no rows slip past a plain length check).
const isEmpty = (k: string, doc: any) => (k === 'unitFeatures' ? !(doc[k] ?? []).some((g: any) => g.items?.length) : !(doc[k]?.length))
const hasData = (k: string, m: any) => (k === 'unitFeatures' ? (m[k] ?? []).some((g: any) => g.items?.length) : m[k]?.length)
const stripIds = (v: any): any => (Array.isArray(v) ? v.map(stripIds) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).filter(([k]) => k !== 'id').map(([k, x]) => [k, stripIds(x)])) : v)
for (const slug of slugs) {
  const mirror = sb.get(slug)
  const doc: any = (await payload.find({ collection: 'projects', where: { slug: { equals: slug } }, limit: 1, depth: 0, overrideAccess: true, draft: true })).docs[0]
  if (!mirror || !doc) { console.log('skip', slug); continue }
  const data: any = {}
  const force = (process.env.FORCE ?? '').split(',').filter(Boolean) // keys to rewrite even if Payload already has rows
  for (const k of KEYS) if ((force.includes(k) || isEmpty(k, doc)) && hasData(k, mirror)) data[k] = stripIds(mirror[k])
  if (!Object.keys(data).length) { console.log('nothing to restore', slug); continue }
  for (let attempt = 0; attempt < 6; attempt++) {
    try { await payload.update({ collection: 'projects', id: doc.id, overrideAccess: true, data } as never); break } catch (e: any) {
      const errs = e?.data?.errors ?? []
      console.log('  validation', slug, JSON.stringify(errs).slice(0, 400))
      const bad = [...new Set(errs.map((x: any) => String(x.path ?? '').split('.')[0]).filter(Boolean))] as string[]
      if (!bad.length) throw e
      // Drop only the offending value inside the array (e.g. an invalid planType), not the whole array, when it is a floorPlans row.
      let fixed = false
      for (const x of errs) {
        const m = String(x.path ?? '').match(/^(\w+)\.(\d+)\.(\w+)/)
        if (m && Array.isArray(data[m[1]])) {
          const item = data[m[1]][Number(m[2])]
          const nested = String(x.path).match(/^(\w+)\.(\d+)\.items\.(\d+)\.(\w+)/)
          const target = nested ? data[nested[1]][Number(nested[2])].items[Number(nested[3])] : item
          const key = nested ? nested[4] : m[3]
          if (target[key] !== undefined) { target[`${key}_other`] = target[key]; delete target[key]; fixed = true }
        }
      }
      if (!fixed) for (const f of bad) delete data[f]
    }
  }
  const after: any = (await payload.find({ collection: 'projects', where: { slug: { equals: slug } }, limit: 1, depth: 0, overrideAccess: true, draft: true })).docs[0]
  console.log('restored', slug, JSON.stringify(Object.fromEntries(KEYS.map((k) => [k, `${doc[k]?.length ?? 0}->${after[k]?.length ?? 0}`]))))
}
process.exit(0)
