/* eslint-disable @typescript-eslint/no-explicit-any -- one-off script */
// Owner, 2026-12-17 (about listings showing Security/CCTV in both Amenities and Key Features): "we need to have it in key features".
// For every PUBLISHED project:
//  1. The 10 listings whose security lines were taken out of Key Features on 2026-12-09 get those exact developer lines back
//     (from C:/LNH/artifacts/2026-12-09 security key features backup/removed-key-features.json), unless already there.
//  2. Amenity rows named "Security" or "CCTV" are removed (Intercom, Gated Community etc. are left alone).
//  3. If Key Features then has no line for what was removed, one plain line is added to the "Safety & Security" group:
//     "CCTV: Available" / "Security: Available" (the developer listed it as an amenity, so nothing new is claimed).
// Backup of every changed listing's amenities + Key Features is written to OUT before any change. Dry run by default; --apply writes.
//   OUT=<folder> NODE_ENV=production npx tsx scripts/security-amenities-to-key-features-2026-12-17.ts [--apply]
import fs from 'node:fs'
import path from 'node:path'
import { config as loadEnv } from 'dotenv'
loadEnv({ path: path.join(process.cwd(), '.env.local') })
const apply = process.argv.includes('--apply')
const outDir = process.env.OUT ?? ''
if (!outDir) throw new Error('Set OUT')
const cfg = ((await import('../payload.config')) as any).default
const { getPayload } = await import('payload')
const payload = await getPayload({ config: cfg })

const REMOVED_1209 = 'C:/LNH/artifacts/2026-12-09 security key features backup/removed-key-features.json'
const removed1209: Record<string, any[]> = {}
for (const x of JSON.parse(fs.readFileSync(REMOVED_1209, 'utf8'))) removed1209[x.slug] = x.removed

const itemText = (i: any) => [i.field, i.field_other, i.value, i.value_other].filter(Boolean).join(' ')
const strip = (groups: any[]) => groups.map(({ id: _g, ...g }: any) => ({ ...g, items: (g.items ?? []).map(({ id: _i, ...i }: any) => i) }))
const SAFETY = 'Safety & Security'

const report: any[] = []
let page = 1
for (;;) {
  const r: any = await payload.find({ collection: 'projects', where: { isPublished: { equals: true } }, depth: 0, limit: 100, page, overrideAccess: true })
  for (const p of r.docs) {
    const amen = p.amenities ?? []
    const secAmen = amen.filter((a: any) => a.name === 'Security' || a.name === 'CCTV')
    const back = removed1209[p.slug] ?? []
    if (!secAmen.length && !back.length) continue
    const kf = strip(p.unitFeatures ?? [])
    const all = () => kf.flatMap((g: any) => g.items).map(itemText).join(' | ')
    let safety = kf.find((g: any) => g.key === 'safety-security' || g.label === SAFETY || g.key_other === SAFETY)
    const ensureSafety = () => { if (!safety) { safety = { key: 'safety-security', key_other: null, label: SAFETY, items: [] }; kf.push(safety) } return safety }
    const added: string[] = []
    for (const b of back) {
      if (all().toLowerCase().includes(String(b.value_other ?? '').toLowerCase())) continue
      const target = kf.find((g: any) => g.label === b.group) ?? ensureSafety()
      target.items.push({ field: b.field, field_other: b.field_other, value: b.value, value_other: b.value_other })
      added.push(`${b.value_other} (put back)`)
    }
    const names = secAmen.map((a: any) => a.name)
    if (names.includes('CCTV') && !/cctv|surveillance/i.test(all())) { ensureSafety().items.push({ field: null, field_other: 'CCTV', value: null, value_other: 'Available' }); added.push('CCTV: Available') }
    if (names.includes('Security') && !/security|guard/i.test(all())) { ensureSafety().items.push({ field: null, field_other: 'Security', value: null, value_other: 'Available' }); added.push('Security: Available') }
    const keepAmen = amen.filter((a: any) => !(a.name === 'Security' || a.name === 'CCTV')).map(({ id: _i, ...x }: any) => x)
    report.push({ id: p.id, slug: p.slug, removedAmenities: names, addedKeyFeatures: added, amenitiesBefore: amen, keyFeaturesBefore: p.unitFeatures ?? [], newAmenities: keepAmen, newKeyFeatures: kf })
    console.log(p.id, p.slug, '| out of Amenities:', names.join(', ') || '-', '| added to Key Features:', added.join('; ') || '- (already there)')
  }
  if (page >= r.totalPages) break
  page++
}
fs.mkdirSync(outDir, { recursive: true })
fs.writeFileSync(path.join(outDir, 'security-to-key-features-backup.json'), JSON.stringify(report, null, 1))
if (apply) {
  for (const x of report) {
    await payload.update({ collection: 'projects', id: x.id, data: { amenities: x.newAmenities, unitFeatures: x.newKeyFeatures } as never, overrideAccess: true, context: { allowEmptyArrays: x.newAmenities.length === 0 } })
  }
}
console.log('listings changed:', report.length, '| lines added to Key Features:', report.reduce((n, x) => n + x.addedKeyFeatures.length, 0), apply ? '(APPLIED)' : '(dry run)')
process.exit(0)
