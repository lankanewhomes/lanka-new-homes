/* eslint-disable @typescript-eslint/no-explicit-any -- one-off script */
// Owner, 2026-12-09: "Parking should be in facts section for all". Moves parking from Amenities (the "Parking" amenity) and Key Features (a box titled Parking) into the facts row
// (the project "parking" field, shown as "Parking" in the details). Nothing is lost: the amenity's description or the box's value becomes the fact text (or "Available" when there is none);
// an existing parking fact is kept as it is. Published listings only. Dry run by default.
//   BACKUP_FILE=<path.json> NODE_ENV=production npx tsx scripts/parking-to-facts-2026-12-09.ts [--apply]
import fs from 'node:fs'
import path from 'node:path'
import { config as loadEnv } from 'dotenv'
loadEnv({ path: path.join(process.cwd(), '.env.local') })
const apply = process.argv.includes('--apply')
const backup = process.env.BACKUP_FILE ?? ''
if (apply && !backup) throw new Error('Set BACKUP_FILE')
const cfg = ((await import('../payload.config')) as any).default
const { getPayload } = await import('payload')
const payload = await getPayload({ config: cfg })
const strip = ({ id: _id, ...r }: any) => r
const empty = (v: any) => !v || v === '-' || !String(v).trim()
const title = (i: any) => String(i.field_other ?? i.field ?? '').trim().toLowerCase()
const log: any[] = []
let page = 1, n = 0
for (;;) {
  const r: any = await payload.find({ collection: 'projects', where: { isPublished: { equals: true } }, depth: 0, limit: 100, page, overrideAccess: true })
  for (const p of r.docs) {
    const am = (p.amenities ?? []).map(strip)
    const parkAm = am.find((a: any) => a.name === 'Parking')
    const groups = (p.unitFeatures ?? []).map((g: any) => ({ ...strip(g), items: (g.items ?? []).map(strip) }))
    const parkKf: any[] = []
    for (const g of groups) g.items = g.items.filter((i: any) => { if (title(i) === 'parking') { parkKf.push(i); return false } return true })
    if (!parkAm && !parkKf.length) continue
    const text = (parkAm?.description || parkKf.map((i) => i.value_other ?? i.value).find(Boolean) || 'Available').toString().trim()
    const data: Record<string, any> = {}
    if (empty(p.parking)) data.parking = text
    if (parkAm) data.amenities = am.filter((a: any) => a.name !== 'Parking')
    if (parkKf.length) data.unitFeatures = groups.filter((g: any) => g.items.length)
    n++
    log.push({ id: p.id, slug: p.slug, before: { parking: p.parking, parkAm, parkKf }, data: { parking: data.parking } })
    console.log(p.id, p.slug, '| fact:', data.parking ?? `(kept "${p.parking}")`, '| from', [parkAm ? 'amenity' : null, parkKf.length ? 'key feature' : null].filter(Boolean).join(' + '))
    if (apply) {
      fs.writeFileSync(backup, JSON.stringify(log, null, 1))
      const wipe = (data.amenities && data.amenities.length === 0) || (data.unitFeatures && data.unitFeatures.length === 0)
      await payload.update({ collection: 'projects', id: p.id, data: data as never, overrideAccess: true, context: { allowEmptyArrays: Boolean(wipe) } })
    }
  }
  if (page >= r.totalPages) break
  page++
}
console.log('listings', apply ? 'changed' : 'to change', n)
process.exit(0)
