/* eslint-disable @typescript-eslint/no-explicit-any -- one-off data script */
// Owner 2026-12-15: "add the missing element into the list". (1) Adds 25 amenity names to the Postgres amenity-name enums (projects + lands), add-only;
// (2) appends those amenities to the listings whose developer page published them (docs/listings/recovered/developer-lists-2026-12-16/*.json), keeping what is already there.
// Parking is still never an amenity. Idempotent. Dry run by default.
//   NODE_ENV=production npx tsx scripts/add-amenity-options-2026-12-16.ts [--apply]
import fs from 'node:fs'
import path from 'node:path'
import { config as loadEnv } from 'dotenv'
loadEnv({ path: path.join(process.cwd(), '.env.local') })
const apply = process.argv.includes('--apply')
const NEW = ['Intercom', 'Water Storage Tank', 'Perimeter Wall', 'Lightning Protection', 'Maintenance Staff', 'Mail Boxes', 'Changing Rooms', 'Tennis Court', 'Housekeeping Service', 'ATM', 'Car Wash Bay', 'Private Beach Access', 'Outdoor Dining Area', 'Storage Units', 'Leisure Wing', 'Daycare / Crèche', 'Golf Course', 'Yacht Harbour Access', "Driver's Rest Room", 'Smart Home System', 'Robot Delivery Service', 'Rooftop Reading Garden', 'High-Speed Internet', 'Wheelchair Access', 'Solar Power']
const cfg = ((await import('../payload.config')) as any).default
const { getPayload } = await import('payload')
const { sql } = await import('drizzle-orm')
const payload = await getPayload({ config: cfg })
const db: any = (payload.db as any).drizzle
for (const t of ['enum_projects_amenities_name', 'enum_lands_amenities_name']) {
  const have = new Set(((await db.execute(sql`select e.enumlabel from pg_type ty join pg_enum e on e.enumtypid=ty.oid join pg_namespace n on n.oid=ty.typnamespace where n.nspname='payload' and ty.typname=${t}`)).rows as any[]).map((r) => r.enumlabel))
  const missing = NEW.filter((n) => !have.has(n))
  console.log(t, 'missing', missing.length)
  if (apply) for (const n of missing) await db.execute(sql.raw(`alter type payload.${t} add value if not exists '${n.replace(/'/g, "''")}'`))
}
const DIR = path.join(process.cwd(), 'docs/listings/recovered/developer-lists-2026-12-16')
const stripIds = (v: any): any => (Array.isArray(v) ? v.map(stripIds) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).filter(([k]) => k !== 'id').map(([k, x]) => [k, stripIds(x)])) : v)
let n = 0
for (const f of fs.readdirSync(DIR).filter((x) => x.endsWith('.json'))) {
  const j: any = JSON.parse(fs.readFileSync(path.join(DIR, f), 'utf8'))
  const want = (j.amenities ?? []).filter((a: any) => NEW.includes(String(a.name).trim()))
  if (!want.length) continue
  const x: any = (await payload.find({ collection: 'projects' as never, where: { slug: { equals: j.slug } }, limit: 1, depth: 0, overrideAccess: true })).docs[0]
  if (!x) continue
  const cur = stripIds(x.amenities ?? [])
  const have = new Set(cur.map((a: any) => a.name))
  const add = want.filter((a: any) => !have.has(String(a.name).trim())).map((a: any) => ({ name: String(a.name).trim(), ...(a.description ? { description: String(a.description).trim() } : {}) }))
  if (!add.length) continue
  console.log(String(x.id).padEnd(4), x.slug.padEnd(44), '+', add.map((a: any) => a.name).join('; '))
  if (apply) { await payload.update({ collection: 'projects' as never, id: x.id, data: { amenities: [...cur, ...add] } as never, overrideAccess: true }); n++ }
}
console.log(apply ? `updated ${n}` : 'DRY RUN: pass --apply')
process.exit(0)
