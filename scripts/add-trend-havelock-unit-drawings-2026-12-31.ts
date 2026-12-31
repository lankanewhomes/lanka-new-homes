/* eslint-disable @typescript-eslint/no-explicit-any -- one-off data script */
// 2026-12-31: Trend Havelock (trend-havelock-colombo-05). trend.lk/trend-havelock/ has 7 unit drawings (A-G). They give
// bedrooms/bathrooms (A: 3 bed 2 bath; B-G: 3 bed 3 bath) but no size (A shows "0,000 sq ft", the rest blank), so no
// floor plan cards (a size is required). Added under the Block Plan tab; they can become floor plan cards once Trend gives sizes.
//   $env:NODE_ENV="production"; npx tsx scripts/add-trend-havelock-unit-drawings-2026-12-31.ts [--apply]
import path from 'node:path'
import { config as loadEnv } from 'dotenv'
loadEnv({ path: path.join(process.cwd(), '.env.local') })
const apply = process.argv.includes('--apply')
const cfg = ((await import('../payload.config')) as any).default
const { getPayload } = await import('payload')
const sharp = (await import('sharp')).default
const { mirrorToR2 } = await import('../src/lib/listing-import/mirror')
const payload = await getPayload({ config: cfg })
const slug = 'trend-havelock-colombo-05'
const p: any = (await payload.find({ collection: 'projects' as never, where: { slug: { equals: slug } }, limit: 1, overrideAccess: true, depth: 0 })).docs[0]
const plans: any[] = (p.blockPlanImages || []).map(({ id: _i, ...r }: any) => r)
const units: [string, string][] = [['A', '3 bedrooms, 2 bathrooms'], ...'BCDEFG'.split('').map((u) => [u, '3 bedrooms, 3 bathrooms'] as [string, string])]
for (const [u, bb] of units) {
  const label = `Unit ${u} (${bb})`
  if (plans.some((b) => b.label === label)) continue
  if (!apply) { plans.push({ label, image: '(dry run)' }); continue }
  const res = await fetch(`https://www.trend.lk/wp-content/uploads/2025/05/Trend-Havelock-unit-${u}.jpg`)
  if (!res.ok) throw new Error(`${u} ${res.status}`)
  const buf = await sharp(Buffer.from(await res.arrayBuffer())).flatten({ background: '#ffffff' }).resize({ width: 2400, withoutEnlargement: true }).jpeg({ quality: 86 }).toBuffer()
  const url = await mirrorToR2(`projects/${slug}/block-plans/${slug}_unit-${u.toLowerCase()}.jpg`, buf, 'image/jpeg')
  plans.push({ label, image: url })
}
console.log(plans.map((b) => `${b.label} ${b.image}`).join('\n'))
if (apply) { await payload.update({ collection: 'projects' as never, id: p.id, data: { blockPlanImages: plans } as any, overrideAccess: true }); console.log('applied') }
process.exit(0)
