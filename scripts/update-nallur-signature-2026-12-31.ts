/* eslint-disable @typescript-eslint/no-explicit-any -- one-off update script */
// Owner, 2026-12-31: "https://blueoceangroup.lk/apartment-for-sale-in-jaffna-nallur-signature/ look into this and update if theres any new infos".
// Blue Ocean's page now says 06 residential floors and 18 residences (we had 8 floors, 24 homes), and links a progress page:
// groundbreaking ceremony on 14 December 2026 (progress.blueoceangroup.lk). It also shows a typical floor plan drawing.
// Changes: floors 6, units 18, bedrooms "2, 3", the numbers in summary/description/highlights, construction stage note,
// one dated progress entry per ceremony photo (3), and the typical floor plan as a block plan.
// The pool, gym and two car-park levels are no longer on the page; they are LEFT as they are (owner decides).
//   $env:NODE_ENV="production"; npx tsx scripts/update-nallur-signature-2026-12-31.ts [--apply]
import path from 'node:path'
import { config as loadEnv } from 'dotenv'
loadEnv({ path: path.join(process.cwd(), '.env.local') })
const apply = process.argv.includes('--apply')
const cfg = ((await import('../payload.config')) as any).default
const { getPayload } = await import('payload')
const sharp = (await import('sharp')).default
const { mirrorToR2 } = await import('../src/lib/listing-import/mirror')
const payload = await getPayload({ config: cfg })
const slug = 'nallur-signature-jaffna'
const r: any = await payload.find({ collection: 'projects', where: { slug: { equals: slug } }, depth: 0, limit: 1, overrideAccess: true })
const p = r.docs[0]
const fix = (s: any) => (typeof s === 'string'
  ? s.replace(/24 (two- and three-bedroom )?apartments over 8 residential floors/g, '18 $1apartments over 6 residential floors')
    .replace(/8 residential floors with 24 apartments/g, '6 residential floors with 18 apartments')
    .replace(/24 apartments across 8 residential floors/g, '18 apartments across 6 residential floors')
  : s)
const grab = async (src: string, key: string) => {
  const res = await fetch(src, { headers: { 'User-Agent': 'Mozilla/5.0' } }); if (!res.ok) throw new Error(`${res.status} ${src}`)
  const buf = await sharp(Buffer.from(await res.arrayBuffer())).rotate().resize({ width: 2400, withoutEnlargement: true }).jpeg({ quality: 85 }).toBuffer()
  return mirrorToR2(key, buf, 'image/jpeg')
}
const set: any = {
  floors: 6, units: 18, bedrooms: p.bedrooms || '2, 3',
  summary: fix(p.summary), description: fix(p.description), highlights: (p.highlights ?? []).map(fix),
  constructionStageNote: 'Groundbreaking ceremony held on 14 December 2026 (developer progress page).',
}
const PHOTOS = ['8.jpeg', '1-2.jpeg', '3-1.jpeg'].map((f) => `https://progress.blueoceangroup.lk/wp-content/uploads/2026/12/${f}`)
const PLAN = 'https://images.blueoceangroup.lk/images/nallur-signature/floor-plan-nallur.jpeg'
console.log('before', p.floors, p.units, '| after summary:', set.summary)
console.log('description changed:', set.description !== p.description, '| highlights:', JSON.stringify(set.highlights))
if (apply) {
  if (!(p.constructionUpdates ?? []).length) {
    set.constructionUpdates = []
    for (const [i, src] of PHOTOS.entries()) set.constructionUpdates.push({ date: '2026-12-14', image: await grab(src, `projects/${slug}/progress/${slug}_groundbreaking-${i + 1}.jpg`), note: 'Groundbreaking ceremony at No. 21, Nallur Cross Road (developer)' })
  }
  if (!(p.blockPlanImages ?? []).some((b: any) => b.label === 'Typical floor plan')) set.blockPlanImages = [...(p.blockPlanImages ?? []), { label: 'Typical floor plan', image: await grab(PLAN, `projects/${slug}/block-plans/${slug}_typical-floor-plan.jpg`) }]
  await payload.update({ collection: 'projects', id: p.id, data: set, overrideAccess: true })
  console.log('saved')
}
process.exit(0)
