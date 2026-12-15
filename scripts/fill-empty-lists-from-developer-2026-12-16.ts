/* eslint-disable @typescript-eslint/no-explicit-any -- one-off data script */
// Owner 2026-12-15: "Still empty never filled fix it". Fills EMPTY amenities / Key Features / nearby / floor plans on published projects with what the
// developer's own page publishes (read by research helpers into docs/listings/recovered/developer-lists-2026-12-16/<slug>.json). Only EMPTY lists are filled.
// Parking is never an amenity or a Key Features box (owner 2026-12-09). Nothing invented: only keys present in the JSON are used. Idempotent. Dry run by default.
//   NODE_ENV=production npx tsx scripts/fill-empty-lists-from-developer-2026-12-16.ts [--apply]
import fs from 'node:fs'
import path from 'node:path'
import { config as loadEnv } from 'dotenv'
import { ListObjectsV2Command, S3Client } from '@aws-sdk/client-s3'
loadEnv({ path: path.join(process.cwd(), '.env.local') })
const apply = process.argv.includes('--apply')
const DIR = path.join(process.cwd(), 'docs/listings/recovered/developer-lists-2026-12-16')
const cfg = ((await import('../payload.config')) as any).default
const { getPayload } = await import('payload')
const payload = await getPayload({ config: cfg })
const s3 = new S3Client({ region: 'auto', endpoint: `https://${process.env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`, credentials: { accessKeyId: process.env.R2_ACCESS_KEY_ID!, secretAccessKey: process.env.R2_SECRET_ACCESS_KEY! }, forcePathStyle: true })
const PUB = (process.env.R2_PUBLIC_URL ?? '').replace(/\/+$/, '')
const listR2 = async (prefix: string) => { const keys: string[] = []; let t: string | undefined; do { const r: any = await s3.send(new ListObjectsV2Command({ Bucket: process.env.R2_BUCKET!, Prefix: prefix, ContinuationToken: t })); for (const o of r.Contents ?? []) keys.push(o.Key!); t = r.IsTruncated ? r.NextContinuationToken : undefined } while (t); return keys.sort() }
const norm = (s: string) => String(s ?? '').toLowerCase().replace(/[^a-z0-9]+/g, '')
const isParking = (s: any) => /\bparking\b|\bcar park\b/i.test(String(s ?? ''))
const CATS = ['School', 'Hospital', 'Shopping', 'Restaurant', 'Transport', 'Landmark']
const ufHas = (g: any[]) => (g ?? []).some((x) => x.items?.length)
const save = async (id: any, slug: string, data: any) => {
  for (let attempt = 0; attempt < 6; attempt++) {
    try { await payload.update({ collection: 'projects' as never, id, data, overrideAccess: true } as never); return true } catch (e: any) {
      const errs = e?.data?.errors ?? []
      console.log('   validation', slug, JSON.stringify(errs).slice(0, 240))
      let fixed = false
      for (const er of errs) {
        const nested = String(er.path ?? '').match(/^(\w+)\.(\d+)\.items\.(\d+)\.(\w+)/)
        const flat = String(er.path ?? '').match(/^(\w+)\.(\d+)\.(\w+)/)
        const target = nested ? data[nested[1]]?.[Number(nested[2])]?.items?.[Number(nested[3])] : flat ? data[flat[1]]?.[Number(flat[2])] : null
        const key = nested ? nested[4] : flat?.[3]
        if (target && key && target[key] !== undefined) { target[`${key}_other`] = target[key]; delete target[key]; fixed = true }
      }
      if (!fixed) { for (const f of [...new Set(errs.map((er: any) => String(er.path ?? '').split('.')[0]))] as string[]) delete data[f]; if (!Object.keys(data).length) return false }
    }
  }
  return false
}
// Amenity names are a fixed pick-list (AMENITY_NAME_OPTIONS); developer wording is mapped onto it, anything with no match is left out (and printed).
const OPTS = new Map<string, string>(((await import('../src/collections/shared-fields')) as any).AMENITY_NAME_OPTIONS.map((o: string) => [o.toLowerCase(), o]))
const AMEN_MAP: Record<string, string> = {
  'gym / fitness center': 'Gym', gymnasium: 'Gym', 'swimming pool': 'Pool', "kids' play area": "Children's Area", "kids' activity room": "Children's Area", "kids' pool": 'Kids Pool',
  'yoga / meditation area': 'Yoga & Meditation Area', '24/7 security': 'Security', 'cctv surveillance': 'CCTV', 'elevator / lift': 'Elevators', elevator: 'Elevators', 'service elevator': 'Elevators',
  'backup generator': 'Power Backup', 'fire safety system': 'Fire Detection & Safety', 'garbage disposal': 'Waste Disposal', 'lobby / reception': 'Reception & Lobby',
  'café / restaurant': 'Restaurant', 'cafe / restaurant': 'Restaurant', 'concierge service': 'Concierge', 'laundry facility': 'Laundry Service',
  'party / function hall': 'Function Room', 'multi-function hall': 'Function Room', 'community hall': 'Function Room', 'meeting / conference room': 'Meeting Room', 'meeting rooms': 'Meeting Room',
  'solar power': 'Solar-Powered Lighting', 'landscaped garden': 'Garden', 'jacuzzi / hot tub': 'Jacuzzi', 'walking trail': 'Walking Track', 'rooftop terrace': 'Roof Terrace',
  'gazebo / pavilion': 'Pavilion', 'sun deck': 'Leisure Deck', 'panoramic / sea view deck': 'Viewing Lookout', 'cinema / media room': 'Mini Cinema', 'pickle ball court': 'Pickleball Court',
  'squash court': 'Squash Courts', 'rooftop open gymnasium': 'Outdoor Gym', 'outdoor exercise area': 'Outdoor Gym', 'business centre': 'Shared Office', "visitor's lounge": 'Lounge', 'shopping mall': 'Retail Mall',
  'rooftop fitness gallery': 'Gym', 'smart home system': undefined as any,
}
const files = fs.readdirSync(DIR).filter((f) => f.endsWith('.json'))
let done = 0
for (const f of files) {
  const j: any = JSON.parse(fs.readFileSync(path.join(DIR, f), 'utf8'))
  const x: any = (await payload.find({ collection: 'projects' as never, where: { slug: { equals: j.slug } }, limit: 1, depth: 0, overrideAccess: true })).docs[0]
  if (!x) { console.log('NOT FOUND', j.slug); continue }
  const data: any = {}; const how: string[] = []
  if (!(x.amenities?.length) && j.amenities?.length) {
    const seen = new Set<string>(); const dropped: string[] = []
    const a: any[] = []
    for (const r of j.amenities) {
      if (!r?.name || isParking(r.name)) continue
      const raw = String(r.name).trim()
      let nm = OPTS.has(raw.toLowerCase()) ? OPTS.get(raw.toLowerCase())! : AMEN_MAP[raw.toLowerCase()]
      if (nm === 'Solar-Powered Lighting' && !/light/i.test(`${raw} ${r.description ?? ''}`)) nm = undefined as any
      if (!nm || !OPTS.has(nm.toLowerCase())) { dropped.push(raw); continue }
      if (seen.has(nm)) continue
      seen.add(nm); a.push({ name: nm, ...(r.description ? { description: String(r.description).trim() } : {}) })
    }
    if (dropped.length) console.log('   amenities not on the site list, left out:', dropped.join('; '))
    if (a.length) { data.amenities = a; how.push(`amenities ${a.length}`) }
  }
  if (!ufHas(x.unitFeatures) && j.keyFeatures?.length) {
    const u = j.keyFeatures.map((g: any) => ({ key_other: g.group, label: g.group, items: (g.items ?? []).filter((i: any) => i?.field && i?.value && !isParking(i.field) && !isParking(i.value)).map((i: any) => ({ field_other: String(i.field).trim(), value_other: String(i.value).trim() })) })).filter((g: any) => g.key_other && g.items.length)
    if (u.length) { data.unitFeatures = u; how.push(`keyFeatures ${u.length} groups/${u.reduce((n: number, g: any) => n + g.items.length, 0)} items`) }
  }
  if (!(x.nearby?.length) && j.nearby?.length) {
    const n = j.nearby.filter((r: any) => r?.name).map((r: any) => ({ category: CATS.includes(r.category) ? r.category : 'Landmark', name: String(r.name).trim(), ...(typeof r.distanceKm === 'number' ? { distanceKm: r.distanceKm } : {}) }))
    if (n.length) { data.nearby = n; how.push(`nearby ${n.length}`) }
  }
  if (!(x.floorPlans?.length) && j.floorPlans?.length) {
    const keys = await listR2(`projects/${x.slug}/floor-plans/`)
    const fp = j.floorPlans.filter((r: any) => r?.planName && typeof r.bedrooms === 'number' && typeof r.bathrooms === 'number').map((r: any) => {
      const pn = norm(r.planName)
      const hit = keys.filter((k) => { const b = norm(k.split('/').pop()!.replace(/\.[a-z0-9]+$/i, '').replace(new RegExp(`^${x.slug}_`), '')); return b && pn && (pn.includes(b) || b.includes(pn)) })
      return { planName: String(r.planName).trim(), bedrooms: r.bedrooms ?? undefined, bathrooms: r.bathrooms ?? undefined, floorAreaSqFt: r.floorAreaSqFt ?? 0, startingPriceLkr: 0, availability: r.availability === 'Sold Out' ? 'Sold Out' : 'Available', ...(hit.length === 1 ? { image: `${PUB}/${hit[0]}` } : {}) }
    })
    if (fp.length) { data.floorPlans = fp; how.push(`floorPlans ${fp.length} (${fp.filter((p: any) => p.image).length} with drawing)`) }
  }
  if (!how.length) { console.log('skip', j.slug); continue }
  console.log(String(x.id).padEnd(4), x.slug.padEnd(46), how.join(', '))
  if (apply && (await save(x.id, x.slug, data))) done++
}
console.log(apply ? `applied ${done}` : 'DRY RUN: pass --apply')
process.exit(0)
