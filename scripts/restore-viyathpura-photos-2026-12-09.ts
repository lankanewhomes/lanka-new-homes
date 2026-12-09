/* eslint-disable @typescript-eslint/no-explicit-any -- one-off script */
// Owner, 2026-12-09: "restore them photos" - Viyathpura (191) lost its original gallery in the database (6 UDA photos from the import of 2026-11-27 and 5 exterior
// renders from update-uda-floor-plans-2026-11-28.ts). Re-adds them from the UDA site in front of the 20 interior photos. Add-only: a label already present is skipped.
// Dry run by default.  NODE_ENV=production npx tsx scripts/restore-viyathpura-photos-2026-12-09.ts [--apply]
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
const slug = 'viyathpura-pannipitiya'
const BASE = 'https://housing.uda.lk/assets1/img/viyathpura/'
const items: [string, string][] = [
  ['v2.jpg', 'Entrance and towers'], ['v1.jpg', 'Swimming pool'], ['v5.jpg', 'Aerial view'], ['v4.jpg', 'Living room'], ['v3.jpg', 'Bedroom'], ['v6.jpg', 'Kitchen'],
  ['Exterior 03.jpg', 'Lawn and tower blocks'], ['Exterior 04.jpg', 'Driveway and shops'], ['Exterior 06.jpg', 'Pool and tower blocks'], ['Exterior 07.jpg', 'Rooftop garden'], ['Exterior 01.jpg', 'Looking up a tower'],
]
const p: any = await payload.findByID({ collection: 'projects', id: 191, depth: 0, overrideAccess: true })
if (p.slug !== slug) throw new Error('unexpected project')
const existing = (p.gallery ?? []).map((g: any) => ({ label: g.label, image: g.image }))
const added: any[] = []
for (const [file, label] of items) {
  if (existing.some((g: any) => g.label === label)) continue
  if (!apply) { added.push({ label, image: '(would upload ' + file + ')' }); continue }
  const res = await fetch(BASE + encodeURIComponent(file)); if (!res.ok) throw new Error(`${res.status} ${file}`)
  const buf = await sharp(Buffer.from(await res.arrayBuffer())).resize({ width: 2400, withoutEnlargement: true }).jpeg({ quality: 86 }).toBuffer()
  added.push({ label, image: await mirrorToR2(`projects/${slug}/gallery/${slug}_${kebab(label)}.jpg`, buf, 'image/jpeg') })
}
console.log('gallery now', existing.length, '| restoring', added.length, '|', added.map((a) => a.label).join('; '))
if (apply && added.length) {
  await payload.update({ collection: 'projects', id: 191, data: { gallery: [...added, ...existing] } as never, overrideAccess: true })
  const a: any = await payload.findByID({ collection: 'projects', id: 191, depth: 0, overrideAccess: true }); console.log('saved: gallery', a.gallery.length, '| published', a.isPublished)
}
process.exit(0)
