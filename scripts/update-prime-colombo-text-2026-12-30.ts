/* eslint-disable @typescript-eslint/no-explicit-any -- one-off update script */
// Owner, 2026-12-30: "prime colombo get the borchure and update it". The brochure
// (https://primeresidencies.eme-devops.com/2026/07/COLOMBO-09-E-BROUCHER.pdf) shows 18 apartment types
// from 760 sq ft, not the 4 types from 892 sq ft the web page lists, and 1 car park per apartment.
// Fixes the size range, parking and the text that still said "four apartment types".
// Run: $env:NODE_ENV="production"; npx tsx scripts/update-prime-colombo-text-2026-12-30.ts [--apply]
import path from 'node:path'
import { config as loadEnv } from 'dotenv'
loadEnv({ path: path.join(process.cwd(), '.env.local') })
const apply = process.argv.includes('--apply')
const cfg = ((await import('../payload.config')) as any).default
const { getPayload } = await import('payload')
const payload = await getPayload({ config: cfg })
const r: any = await payload.find({ collection: 'projects', where: { slug: { equals: 'the-prime-colombo-colombo-09' } }, depth: 0, limit: 1, overrideAccess: true })
const p = r.docs[0]
const fix = (s: any) => typeof s === 'string'
  ? s
    .replace(/The developer publishes four apartment types: two-bedroom Types 3 and 4 at 892 sq ft, and three-bedroom Types 1 and 2 at 1,236 and 1,240 sq ft, each with two bathrooms\./,
      "The developer's brochure shows 18 apartments on a typical floor: three-bedroom Types 1, 2, 6 and 7 from 1,125 to 1,240 sq ft, and two-bedroom types from 760 to 992 sq ft, each with two bathrooms and one car park.")
    .replace(/892 (-|to|–) 1,240/g, '760 $1 1,240')
    .replace(/from 892 sq ft/g, 'from 760 sq ft')
  : s
const set: any = {
  floorAreaRange: '760 - 1,240 sq ft',
  parking: '1 car park per apartment, on 7 floors of parking, with ample visitor parking',
  summary: fix(p.summary),
  description: fix(p.description),
  highlights: Array.isArray(p.highlights) ? p.highlights.map((h: any) => (typeof h === 'string' ? fix(h) : { ...h, text: fix(h.text), value: fix(h.value) })) : p.highlights,
  typeNote: fix(p.typeNote),
}
for (const k of Object.keys(set)) if (JSON.stringify(set[k]) === JSON.stringify(p[k])) delete set[k]
console.log('changes:', Object.keys(set).join(', ') || 'none')
for (const k of Object.keys(set)) console.log(` ${k}: ${JSON.stringify(set[k]).slice(0, 300)}`)
if (apply && Object.keys(set).length) { await payload.update({ collection: 'projects', id: p.id, data: set, overrideAccess: true }); console.log('saved') }
process.exit(0)
