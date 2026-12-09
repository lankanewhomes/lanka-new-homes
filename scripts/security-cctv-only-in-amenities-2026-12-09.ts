/* eslint-disable @typescript-eslint/no-explicit-any -- one-off script */
// Owner, 2026-12-09: "fix it" for the 35 published listings that show Security or CCTV in BOTH Amenities and Key Features.
// Rule (owner's example lists, docs/owner-rules): Security is an Amenity; Key Features are per unit. So the Key Features lines about security / CCTV are removed
// where the listing's Amenities already carries Security or CCTV. Amenities are untouched. Groups left empty are dropped. Lines that also mention intercom, fire, generator etc. are kept. The removed rows are saved to BACKUP_FILE first so nothing is lost.
// Dry run by default.  BACKUP_FILE=<path.json> NODE_ENV=production npx tsx scripts/security-cctv-only-in-amenities-2026-12-09.ts [--apply]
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
const SEC = /security|cctv|surveillance/i
// Only lines whose VALUE is purely about security / CCTV (the box title "Security" also holds fire, generator and intercom lines, which stay: intercom is per unit).
const val = (i: any) => String(i.value ?? i.value_other ?? "")
const isSecItem = (i: any) => SEC.test(val(i)) && !/intercom|inter communication|electric|generator|fire|meter|maintenance|lightning|parapet|ventilation|lighting/i.test(val(i)) && val(i).length < 60
const removed: any[] = []
let page = 1, touched = 0
for (;;) {
  const r: any = await payload.find({ collection: 'projects', where: { isPublished: { equals: true } }, depth: 0, limit: 100, page, overrideAccess: true })
  for (const p of r.docs) {
    if (!(p.amenities ?? []).some((a: any) => ['Security', 'CCTV'].includes(a.name))) continue
    const groups = (p.unitFeatures ?? []).map((g: any) => ({ ...g, items: (g.items ?? []).map(({ id: _i, ...x }: any) => x) }))
    const gone: any[] = []
    const next = groups.map((g: any) => ({ ...g, items: g.items.filter((i: any) => { if (isSecItem(i)) { gone.push({ group: g.label, ...i }); return false } return true }) })).filter((g: any) => g.items.length)
    if (!gone.length) continue
    touched++
    console.log(p.id, p.slug, '| removing:', gone.map((x) => `${x.group}> ${x.field_other ?? x.field ?? ''}: ${x.value_other ?? x.value ?? ''}`).join(' || '), '| groups', groups.length, '->', next.length)
    removed.push({ id: p.id, slug: p.slug, removed: gone, before: groups })
    if (apply) {
      fs.writeFileSync(backup, JSON.stringify(removed, null, 1))
      await payload.update({ collection: 'projects', id: p.id, data: { unitFeatures: next.map(({ id: _i, ...g }: any) => g) } as never, overrideAccess: true, context: { allowEmptyArrays: next.length === 0 } })
    }
  }
  if (page >= r.totalPages) break
  page++
}
console.log('listings', apply ? 'changed' : 'to change', touched)
process.exit(0)
