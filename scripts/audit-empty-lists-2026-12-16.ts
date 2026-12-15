/* eslint-disable @typescript-eslint/no-explicit-any -- one-off audit */
// Audit 2026-12-15 (owner: "Still empty never filled fix it"): published projects with empty amenities / Key Features / nearby / floor plans, with their source links.
//   NODE_ENV=production npx tsx scripts/audit-empty-lists-2026-12-16.ts [outfile.json]
import fs from 'node:fs'
import path from 'node:path'
import { config as loadEnv } from 'dotenv'
loadEnv({ path: path.join(process.cwd(), '.env.local') })
const cfg = ((await import('../payload.config')) as any).default
const { getPayload } = await import('payload')
const payload = await getPayload({ config: cfg })
const docs = (await payload.find({ collection: 'projects' as never, limit: 1000, depth: 1, overrideAccess: true, pagination: false, where: { isPublished: { equals: true } } })).docs as any[]
const ufItems = (g: any[]) => (g ?? []).reduce((n, x) => n + (x.items?.length ?? 0), 0)
const out: any[] = []
for (const x of docs) {
  const empty: string[] = []
  if (!x.amenities?.length) empty.push('amenities')
  if (!ufItems(x.unitFeatures)) empty.push('keyFeatures')
  if (!x.nearby?.length) empty.push('nearby')
  if (!x.floorPlans?.length) empty.push('floorPlans')
  if (!empty.length) continue
  out.push({ id: x.id, slug: x.slug, name: x.name ?? x.title, empty, developer: x.developer?.name ?? x.developer, devSite: x.developer?.website, sourceUrl: x.sourceUrl, brochureUrl: x.brochureUrl, links: (x.referenceLinks ?? []).map((l: any) => `${l.label}: ${l.url}`), location: x.location, city: x.city, descLen: String(x.description ?? '').length, highlights: x.highlights?.length ?? 0 })
}
fs.writeFileSync(process.argv[2] ?? 'tmp-fill/empty.json', JSON.stringify(out, null, 1))
const c: any = {}; for (const r of out) for (const e of r.empty) c[e] = (c[e] ?? 0) + 1
console.log('published', docs.length, 'with gaps', out.length, JSON.stringify(c))
console.log('with any link', out.filter((r) => r.links.length || r.sourceUrl || r.devSite).length)
process.exit(0)
