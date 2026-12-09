/* eslint-disable @typescript-eslint/no-explicit-any -- one-off script */
// Owner, 2026-12-09: "check all uda for amenities section" / "check all key features section" (Transhub etc. must look like the room-box layout).
// Found: Viyathpura (191) had no amenities and Harbour View (195) no gallery (same data loss as Viyathpura's plans). Fixes, all add-only and idempotent:
//   1. 191 amenities restored from import-uda-housing-drafts-2026-11-27.ts (only when empty)
//   2. 195 gallery: the 6 UDA views, only when empty
//   3. 193, 194, 195 Key Features: plain lines get a box title (same facts as before; items that already have a title are left alone)
// Dry run by default.  NODE_ENV=production npx tsx scripts/uda-fix-amenities-key-features-photos-2026-12-09.ts [--apply]
import path from 'node:path'
import { config as loadEnv } from 'dotenv'
loadEnv({ path: path.join(process.cwd(), '.env.local') })
const apply = process.argv.includes('--apply')
const cfg = ((await import('../payload.config')) as any).default
const { getPayload } = await import('payload')
const sharp = (await import('sharp')).default
const { mirrorToR2 } = await import('../src/lib/listing-import/mirror')
const SO = (await import('../src/collections/shared-fields')) as any
const payload = await getPayload({ config: cfg })
const kebab = (x: string) => x.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')
const load = async (id: number, slug: string) => { const p: any = await payload.findByID({ collection: 'projects', id, depth: 0, overrideAccess: true }); if (p.slug !== slug) throw new Error('unexpected project ' + id); return p }
const save = async (id: number, data: Record<string, any>) => { if (apply && Object.keys(data).length) { await payload.update({ collection: 'projects', id, data: data as never, overrideAccess: true }); console.log('   saved', Object.keys(data).join(', ')) } }

// 1. Viyathpura amenities
{
  const p = await load(191, 'viyathpura-pannipitiya')
  const names = ['Parking', 'Gym', 'Pool', "Children's Area", 'Retail Mall', 'Cafe', 'Laundry Service', 'Security', 'CCTV']
  for (const n of names) if (!(SO.AMENITY_NAME_OPTIONS as string[]).includes(n)) throw new Error('amenity not in vocabulary ' + n)
  console.log('191 amenities now', p.amenities?.length ?? 0)
  if (!(p.amenities ?? []).length) await save(191, { amenities: names.map((name) => ({ name })) })
}
// 2. Harbour View gallery
{
  const p = await load(195, 'harbour-view-residencies-colombo-13')
  console.log('195 gallery now', p.gallery?.length ?? 0)
  if (!(p.gallery ?? []).length) {
    const views: [string, string][] = [['view2.jpg', 'Front of the building'], ['view1.jpg', 'Aerial view'], ['view5.jpg', 'Aerial view from the side'], ['view4.jpg', 'Aerial view with the neighbourhood'], ['view6.jpg', 'Aerial view from above'], ['view3.jpg', 'Inner courtyard and corridors']]
    const gallery: any[] = []
    if (apply) for (const [file, label] of views) {
      const res = await fetch('https://housing.uda.lk/assets1/img/harbour%20view/' + file); if (!res.ok) throw new Error(`${res.status} ${file}`)
      const buf = await sharp(Buffer.from(await res.arrayBuffer())).resize({ width: 2400, withoutEnlargement: true }).jpeg({ quality: 86 }).toBuffer()
      gallery.push({ label, image: await mirrorToR2(`projects/${p.slug}/gallery/${p.slug}_${kebab(label)}.jpg`, buf, 'image/jpeg') })
    }
    console.log('   gallery to add', views.length)
    await save(195, { gallery })
  }
}
// 3. Key Features box titles
const RULES: [RegExp, string][] = [
  [/gas/i, 'Gas'], [/meter/i, 'Water & Electricity'], [/uninterrupted water/i, 'Water Supply'], [/waste|garbage/i, 'Waste Management'], [/sewer/i, 'Sewerage'],
  [/elevator|lift/i, 'Elevators'], [/generator/i, 'Power Backup'], [/cctv|security/i, 'Security'], [/fire/i, 'Fire Safety'],
  [/solar/i, 'Solar Power'], [/rainwater/i, 'Rainwater Harvesting'], [/electric vehicle|ev charging/i, 'EV Charging'],
]
for (const [id, slug] of [[193, 'crescendo-apartments-malabe'], [194, 'transhub-residencies-makumbura'], [195, 'harbour-view-residencies-colombo-13']] as [number, string][]) {
  const p = await load(id, slug)
  let changed = 0
  const unitFeatures = (p.unitFeatures ?? []).map((g: any) => ({ ...g, items: (g.items ?? []).map((i: any) => {
    if (i.field || i.field_other) return i
    const text = String(i.value ?? i.value_other ?? ''); const hit = RULES.find(([re]) => re.test(text))
    if (!hit) throw new Error(`no title for "${text}" in ${slug}`)
    changed++; return { ...i, field: null, field_other: hit[1] }
  }) }))
  console.log(id, slug, 'Key Features titled:', changed)
  for (const g of unitFeatures) console.log('  ', g.label, '->', g.items.map((i: any) => `${i.field_other ?? i.field}: ${i.value_other ?? i.value}`).join(' | '))
  if (changed) await save(id, { unitFeatures })
}
process.exit(0)
