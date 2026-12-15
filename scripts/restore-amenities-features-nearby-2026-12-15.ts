/* eslint-disable @typescript-eslint/no-explicit-any -- one-off restore */
// Owner yes 2026-12-15: "restore the amenities, features, nearby and also check land listings".
// Projects: where amenities / Key Features (unitFeatures) / nearby is EMPTY in Payload and the Supabase public copy still has rows, copy them back.
// Owner rule 2026-12-09: Parking is never an amenity or a Key Features box (it is the facts row), so any Parking amenity / Parking Key Features line in the
// copy is dropped, not restored. Nothing else is edited. Lands: an EMPTY gallery is rebuilt from the files in R2 (lands/<slug>/gallery/); plots are never invented.
// Only EMPTY lists are filled. Idempotent. Dry run by default.
//   NODE_ENV=production npx tsx scripts/restore-amenities-features-nearby-2026-12-15.ts [--apply]
import path from 'node:path'
import { config as loadEnv } from 'dotenv'
import { ListObjectsV2Command, S3Client } from '@aws-sdk/client-s3'
loadEnv({ path: path.join(process.cwd(), '.env.local') })
const apply = process.argv.includes('--apply')
const cfg = ((await import('../payload.config')) as any).default
const { getPayload } = await import('payload')
const payload = await getPayload({ config: cfg })
const { createClient } = await import('@supabase/supabase-js')
const client = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!)
const s3 = new S3Client({ region: 'auto', endpoint: `https://${process.env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`, credentials: { accessKeyId: process.env.R2_ACCESS_KEY_ID!, secretAccessKey: process.env.R2_SECRET_ACCESS_KEY! }, forcePathStyle: true })
const PUB = (process.env.R2_PUBLIC_URL ?? '').replace(/\/+$/, '')
const listR2 = async (prefix: string) => { const keys: string[] = []; let t: string | undefined; do { const r: any = await s3.send(new ListObjectsV2Command({ Bucket: process.env.R2_BUCKET!, Prefix: prefix, ContinuationToken: t })); for (const o of r.Contents ?? []) keys.push(o.Key!); t = r.IsTruncated ? r.NextContinuationToken : undefined } while (t); return keys.sort() }
const stripIds = (v: any): any => (Array.isArray(v) ? v.map(stripIds) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).filter(([k]) => k !== 'id').map(([k, x]) => [k, stripIds(x)])) : v)
const label = (slug: string, key: string) => { const b = key.split('/').pop()!.replace(/\.[a-z0-9]+$/i, '').replace(new RegExp(`^${slug}_`), '').replace(/[-_]+/g, ' ').trim(); return b.charAt(0).toUpperCase() + b.slice(1) }
const isParking = (s: any) => /\bparking\b/i.test(String(s ?? ''))
const ufHasItems = (g: any[]) => (g ?? []).some((x) => x.items?.length)
const cleanUf = (groups: any[]) => groups.map((g) => ({ ...g, items: (g.items ?? []).filter((i: any) => !isParking(i.field ?? i.field_other) && !isParking(i.value ?? i.value_other)) })).filter((g) => g.items.length)
const save = async (collection: string, id: any, slug: string, data: any) => {
  for (let attempt = 0; attempt < 6; attempt++) {
    try { await payload.update({ collection: collection as never, id, data, overrideAccess: true } as never); return true } catch (e: any) {
      const errs = e?.data?.errors ?? []
      console.log('   validation', slug, JSON.stringify(errs).slice(0, 240))
      let fixed = false
      for (const er of errs) {
        const nested = String(er.path ?? '').match(/^(\w+)\.(\d+)\.items\.(\d+)\.(\w+)/)
        const flat = String(er.path ?? '').match(/^(\w+)\.(\d+)\.(\w+)/)
        const target = nested ? data[nested[1]]?.[Number(nested[2])]?.items?.[Number(nested[3])] : flat ? data[flat[1]]?.[Number(flat[2])] : null
        const key = nested ? nested[4] : flat?.[3]
        if (target && key && target[key] !== undefined) { target[`${key}_other`] = target[key]; delete target[key]; fixed = true }
      }
      if (!fixed) { for (const f of [...new Set(errs.map((er: any) => String(er.path ?? '').split('.')[0]))] as string[]) delete data[f]; if (!Object.keys(data).length) return false }
    }
  }
  return false
}
const { data: rows } = await client.from('projects').select('slug, data').limit(2000)
const copy = new Map((rows ?? []).map((r: any) => [r.slug, r.data]))
const all = (await payload.find({ collection: 'projects' as never, limit: 1000, depth: 0, overrideAccess: true, pagination: false })).docs as any[]
let filled = 0
for (const x of all) {
  const m: any = copy.get(x.slug); if (!m) continue
  const data: any = {}; const how: string[] = []
  if (!(x.amenities?.length) && m.amenities?.length) { const a = stripIds(m.amenities).filter((r: any) => !isParking(r.name ?? r.name_other)); if (a.length) { data.amenities = a; how.push(`amenities ${a.length}${a.length !== m.amenities.length ? ' (Parking dropped)' : ''}`) } }
  if (!ufHasItems(x.unitFeatures) && ufHasItems(m.unitFeatures)) { const u = cleanUf(stripIds(m.unitFeatures)); if (u.length) { data.unitFeatures = u; how.push(`keyFeatures ${u.length} groups`) } }
  if (!(x.nearby?.length) && m.nearby?.length) { data.nearby = stripIds(m.nearby); how.push(`nearby ${m.nearby.length}`) }
  if (!how.length) continue
  console.log(String(x.id).padEnd(4), x.slug.padEnd(46), how.join(', '))
  if (apply && (await save('projects', x.id, x.slug, data))) filled++
}
console.log('--- lands')
const lands = (await payload.find({ collection: 'lands' as never, limit: 2000, depth: 0, overrideAccess: true, pagination: false })).docs as any[]
for (const x of lands) {
  if (x.gallery?.length) continue
  const files = (await listR2(`lands/${x.slug}/gallery/`)).filter((f) => /\.(jpe?g|png|webp)$/i.test(f))
  console.log('land', String(x.id).padEnd(4), x.slug.padEnd(40), files.length ? `gallery R2 ${files.length}` : 'no gallery files in R2')
  if (apply && files.length) { await save('lands', x.id, x.slug, { gallery: files.map((f) => ({ label: label(x.slug, f), image: `${PUB}/${f}` })) }); filled++ }
}
console.log(apply ? `applied to ${filled} records` : 'DRY RUN')
process.exit(0)
