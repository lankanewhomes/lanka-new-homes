/* eslint-disable @typescript-eslint/no-explicit-any */
// Read-only (owner 2026-12-09: "lots of pages are missing key features"). Compares the number of Key Features ITEMS (not just groups) and floor plans in Payload
// with the Supabase copy the public site reads. audit-array-loss.ts only counts top-level rows, so groups that exist with empty items slip through.
//   NODE_ENV=production npx tsx scripts/audit-key-feature-items-2026-12-09.ts
import path from 'node:path'
import { config } from 'dotenv'
config({ path: path.join(process.cwd(), '.env.local') })
const cfg = ((await import('../payload.config')) as any).default
const { getPayload } = await import('payload')
const { createClient } = await import('@supabase/supabase-js')
const sb = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!)
const payload = await getPayload({ config: cfg })
const { data } = await sb.from('projects').select('slug, data')
const copy = new Map((data ?? []).map((r: any) => [r.slug, r.data]))
const items = (d: any) => (d?.unitFeatures ?? []).reduce((n: number, g: any) => n + (g.items?.length ?? 0), 0)
let page = 1, bad = 0
for (;;) {
  const r: any = await payload.find({ collection: 'projects', depth: 0, limit: 100, page, overrideAccess: true })
  for (const p of r.docs) {
    const c: any = copy.get(p.slug); if (!c) continue
    const a = items(p), b = items(c), fa = p.floorPlans?.length ?? 0, fb = c.floorPlans?.length ?? 0
    if (b > a || fb > fa) { bad++; console.log('LOSS', p.id, p.slug, p.isPublished ? 'pub' : 'draft', '| KF items payload', a, 'copy', b, '| floor plans payload', fa, 'copy', fb) }
  }
  if (page >= r.totalPages) break
  page++
}
console.log(bad, 'listings with fewer key feature items or floor plans in Payload than in the public copy')
process.exit(0)
