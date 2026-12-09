/* eslint-disable @typescript-eslint/no-explicit-any -- one-off script */
// Owner, 2026-12-09: the UDA "Interior Designs" pictures belong in Photos (not floor plans, not amenities) for Green Arcade (192) and Viyathpura (191).
// The UDA pages show the same 20 renders (viyathpura folder) for three layouts. Unit 01 = Type A, 02 = Type B, 03 = Type C, as in update-uda-floor-plans-2026-11-28.ts.
// Add-only: existing gallery rows are kept, a label already present is skipped. Idempotent. Dry run by default.
//   NODE_ENV=production npx tsx scripts/add-uda-interior-photos-2026-12-09.ts [--apply]
import path from 'node:path'
import { config as loadEnv } from 'dotenv'
loadEnv({ path: path.join(process.cwd(), '.env.local') })
const apply = process.argv.includes('--apply')
const cfg = ((await import('../payload.config')) as any).default
const { getPayload } = await import('payload')
const sharp = (await import('sharp')).default
const { mirrorToR2 } = await import('../src/lib/listing-import/mirror')
const payload = await getPayload({ config: cfg })
const kebab = (x: string) => x.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')
const BASE = 'https://housing.uda.lk/assets1/img/viyathpura/'
const TYPE: Record<string, string> = { '01': 'Type A', '02': 'Type B', '03': 'Type C' }
const ROOMS: Record<string, string[][]> = {
  '01': [['02_Living', 'Living room'], ['03_Dining', 'Dining'], ['04_Master Bedroom', 'Master bedroom'], ['05_Bedroom 01', 'Bedroom 1'], ['06_Bedroom 02', 'Bedroom 2'], ['07_Kitchen', 'Kitchen'], ['08_Bathroom', 'Bathroom']],
  '02': [['02_Living', 'Living room'], ['03_Dining', 'Dining'], ['04_Master Bedroom', 'Master bedroom'], ['05_Bedroom 01', 'Bedroom 1'], ['06_Bedroom 02', 'Bedroom 2'], ['07_Kitchen', 'Kitchen'], ['08_Bathroom', 'Bathroom']],
  '03': [['02_Living', 'Living room'], ['03_Dining', 'Dining'], ['04_Master Bedroom', 'Master bedroom'], ['05_Bedroom 01', 'Bedroom'], ['06_Kitchen', 'Kitchen'], ['07_Bathroom', 'Bathroom']],
}
const items: [string, string][] = []
for (const u of ['01', '02', '03']) for (const [f, room] of ROOMS[u]) items.push([`Unit ${u}_${f}.jpg`, `${TYPE[u]} interior - ${room}`])
for (const [id, slug] of [[192, 'green-arcade-residencies-kottawa'], [191, 'viyathpura-pannipitiya']] as [number, string][]) {
  const p: any = await payload.findByID({ collection: 'projects', id, depth: 0, overrideAccess: true })
  if (p.slug !== slug) throw new Error('unexpected project ' + id)
  const gallery = (p.gallery ?? []).map((g: any) => ({ label: g.label, image: g.image }))
  let n = 0
  for (const [file, label] of items) {
    if (gallery.some((g: any) => g.label === label)) continue
    if (!apply) { n++; continue }
    const res = await fetch(BASE + encodeURIComponent(file)); if (!res.ok) throw new Error(`${res.status} ${file}`)
    const buf = await sharp(Buffer.from(await res.arrayBuffer())).resize({ width: 2400, withoutEnlargement: true }).jpeg({ quality: 86 }).toBuffer()
    gallery.push({ label, image: await mirrorToR2(`projects/${slug}/gallery/${slug}_${kebab(label)}.jpg`, buf, 'image/jpeg') }); n++
  }
  console.log(id, slug, 'gallery before', p.gallery?.length ?? 0, 'adding', n, apply ? '(applying)' : '(dry run)')
  if (apply && n) {
    await payload.update({ collection: 'projects', id, data: { gallery } as never, overrideAccess: true })
    const a: any = await payload.findByID({ collection: 'projects', id, depth: 0, overrideAccess: true })
    console.log('   saved: gallery now', a.gallery.length, '| published', a.isPublished)
  }
}
process.exit(0)
