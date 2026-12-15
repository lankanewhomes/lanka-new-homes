/* eslint-disable @typescript-eslint/no-explicit-any -- one-off restore */
// Owner request 2026-12-15: "if its empty put them back if there are any images, floor plans" (after Home Lands listings turned up with empty lists).
// For EVERY project whose gallery / floor plans / videos list is empty in Payload:
//   1. if the Supabase public copy still has rows, copy them back exactly (same method as restore-arrays-from-live-copy-2026-12-09.ts);
//   2. else, for the gallery only, build rows from the files still in R2 (projects/<slug>/gallery/, label from the file name, hero image first when it matches).
// Floor plans are NOT built from loose drawings (no bedrooms, size or name to show); those listings are only reported.
// Amenities / Key Features / nearby are not touched (their wording was changed on purpose since the copy was taken).
// Only EMPTY lists are filled. Idempotent. Dry run by default.
//   NODE_ENV=production npx tsx scripts/restore-empty-lists-all-listings-2026-12-15.ts [--apply]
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
const { data: rows } = await client.from('projects').select('slug, data').limit(2000)
const copy = new Map((rows ?? []).map((r: any) => [r.slug, r.data]))
const all = (await payload.find({ collection: 'projects' as never, limit: 1000, depth: 0, overrideAccess: true, pagination: false })).docs as any[]
const K = ['gallery', 'floorPlans', 'videos']
const planOnlyDrawings: string[] = []
let filled = 0
for (const x of all) {
  const m: any = copy.get(x.slug)
  const data: any = {}; const how: string[] = []
  for (const k of K) {
    if (x[k]?.length) continue
    if (m?.[k]?.length) { data[k] = stripIds(m[k]); how.push(`${k} copy ${m[k].length}`); continue }
    if (k === 'gallery') {
      const files = (await listR2(`projects/${x.slug}/gallery/`)).filter((f) => /\.(jpe?g|png|webp)$/i.test(f))
      if (files.length) { data.gallery = files.map((f) => ({ label: label(x.slug, f), image: `${PUB}/${f}` })); how.push(`gallery R2 ${files.length}`) }
    }
    if (k === 'floorPlans') {
      const files = (await listR2(`projects/${x.slug}/floor-plans/`)).filter((f) => /\.(jpe?g|png|webp)$/i.test(f))
      if (files.length) planOnlyDrawings.push(`${x.slug} (${files.length} drawings)`)
    }
  }
  if (!how.length) continue
  console.log(String(x.id).padEnd(4), x.slug.padEnd(46), how.join(', '))
  if (!apply) continue
  for (let attempt = 0; attempt < 6; attempt++) {
    try { await payload.update({ collection: 'projects' as never, id: x.id, data, overrideAccess: true } as never); filled++; break } catch (e: any) {
      const errs = e?.data?.errors ?? []
      console.log('   validation', x.slug, JSON.stringify(errs).slice(0, 300))
      let fixed = false
      for (const er of errs) {
        const mm = String(er.path ?? '').match(/^(\w+)\.(\d+)\.(\w+)/)
        if (mm && Array.isArray(data[mm[1]])) { const item = data[mm[1]][Number(mm[2])]; if (item && item[mm[3]] !== undefined) { item[`${mm[3]}_other`] = item[mm[3]]; delete item[mm[3]]; fixed = true } }
      }
      if (!fixed) { for (const f of [...new Set(errs.map((er: any) => String(er.path ?? '').split('.')[0]))] as string[]) delete data[f]; if (!Object.keys(data).length) break }
    }
  }
}
console.log(apply ? `applied to ${filled} listings` : 'DRY RUN')
console.log('Floor plan drawings still in R2 but no rows anywhere (need bedrooms/size from the developer):', planOnlyDrawings.length)
for (const s of planOnlyDrawings) console.log('  ', s)
process.exit(0)
