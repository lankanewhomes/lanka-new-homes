/* eslint-disable @typescript-eslint/no-explicit-any -- one-off script */
// Owner, 2026-12-09: "on amenities you also added security and cctv. also you did the same in key features" - Security and CCTV were in both sections.
// Rule (key-features-and-ownership.md): security and CCTV are building services, so they stay in Key Features (Safety & Security) only.
// This removes the amenity rows "Security" and "CCTV" from the five UDA listings (191-195), only where Key Features already carries a security item.
// Also prints (read-only) how many OTHER published listings show the same overlap. Dry run by default.
//   NODE_ENV=production npx tsx scripts/uda-security-cctv-only-in-key-features-2026-12-09.ts [--apply]
import path from 'node:path'
import { config as loadEnv } from 'dotenv'
loadEnv({ path: path.join(process.cwd(), '.env.local') })
const apply = process.argv.includes('--apply')
const cfg = ((await import('../payload.config')) as any).default
const { getPayload } = await import('payload')
const payload = await getPayload({ config: cfg })
const SEC = /security|cctv|surveillance|camera/i
const hasSecKF = (p: any) => (p.unitFeatures ?? []).some((g: any) => (g.items ?? []).some((i: any) => SEC.test(`${i.field ?? ''} ${i.field_other ?? ''} ${i.value ?? ''} ${i.value_other ?? ''}`)) || g.key === 'safety-security' && (g.items ?? []).length)
const UDA = [191, 192, 193, 194, 195]
for (const id of UDA) {
  const p: any = await payload.findByID({ collection: 'projects', id, depth: 0, overrideAccess: true })
  const have = (p.amenities ?? []).map(({ id: _i, ...r }: any) => r)
  const next = have.filter((a: any) => !(['Security', 'CCTV'].includes(a.name) && hasSecKF(p)))
  console.log(id, p.slug, 'amenities', have.map((a: any) => a.name).join(', '), '->', next.map((a: any) => a.name).join(', '))
  if (apply && next.length !== have.length) { await payload.update({ collection: 'projects', id, data: { amenities: next } as never, overrideAccess: true }); console.log('   saved') }
}
// read-only: other published listings with the same overlap
const others: string[] = []
let page = 1
for (;;) {
  const r: any = await payload.find({ collection: 'projects', where: { isPublished: { equals: true } }, depth: 0, limit: 100, page, overrideAccess: true })
  for (const p of r.docs) if (!UDA.includes(p.id) && (p.amenities ?? []).some((a: any) => ['Security', 'CCTV'].includes(a.name)) && hasSecKF(p)) others.push(p.slug)
  if (page >= r.totalPages) break
  page++
}
console.log('other published listings with Security/CCTV in Amenities AND Key Features:', others.length, others.join(', '))
process.exit(0)
