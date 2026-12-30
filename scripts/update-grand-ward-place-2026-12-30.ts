/* eslint-disable @typescript-eslint/no-explicit-any -- one-off update script */
// Owner, 2026-12-30: "https://www.primeresidencies.lk/residencies/the-grand-ward-place/ go to this website and update it and make it live".
// ADD-ONLY from Prime's own page: plan details printed on the drawings (maid's room, parking, store, study, powder room), 4 more Prime
// videos, 10 Prime gallery photos. Balcony counts read off icons are NOT added (owner: never count from drawings). Email/contact untouched.
// Dry run by default; --apply writes.   $env:NODE_ENV="production"; npx tsx scripts/update-grand-ward-place-2026-12-30.ts [--apply]
import path from 'node:path'
import { config as loadEnv } from 'dotenv'
loadEnv({ path: path.join(process.cwd(), '.env.local') })
const apply = process.argv.includes('--apply')
const cfg = ((await import('../payload.config')) as any).default
const { getPayload } = await import('payload')
const sharp = (await import('sharp')).default
const { mirrorToR2 } = await import('../src/lib/listing-import/mirror')
const payload = await getPayload({ config: cfg })
const SLUG = 'the-grand-ward-place-colombo-07'
const FILL: Record<string, Record<string, any>> = {
  'Type A Grand Classic': { maidsRoom: 'Yes' },
  'Type B Grand Exquisite': { maidsRoom: 'Yes', parkingSpaces: 2 },
  'Type C Grand Supreme': { maidsRoom: 'Yes', parkingSpaces: 2 },
  'Type BB1 Grand Deluxe Suite': { maidsRoom: 'Yes', storage: 'Yes', parkingSpaces: 2 },
  'Type D1 Grand Executive Suite': { maidsRoom: 'Yes', studyRoom: 'Yes', powderRooms: 1, parkingSpaces: 2 },
  'Type D2 Grand Executive Suite': { maidsRoom: 'Yes', storage: 'Yes', parkingSpaces: 2 },
}
const VIDEOS = ['pDcR_hthuog', 'gcS2L-I5zsY', 'TNzFdPIzwd4', 'FVX5Y-Eg5T0']
const B = 'https://primeresidencies.eme-devops.com/2025/06/'
const GALLERY: [string, string][] = [
  ['GD-17.jpg', 'Rooftop terrace and lawn'], ['the-grand-ward-place-inn-gall-1.jpg', 'Colombo city view at dusk'],
  ['the-grand-ward-place-inn-gall-6-1.jpg', 'Colombo skyline from the pool deck'], ['the-grand-ward-place-inn-gall-3.jpg', 'Living room'],
  ['the-grand-ward-place-inn-gall-6.jpg', 'Living room with breakfast counter'], ['the-grand-ward-place-inn-gall-2.jpg', 'Dining area with city view'],
  ['the-grand-ward-place-inn-gall-4-3.jpg', 'Master bedroom'], ['the-grand-ward-place-inn-gall-3-3.jpg', 'Bedroom with study desk'],
  ['the-grand-ward-place-inn-gall-3-2.jpg', 'Lobby lounge'], ['the-grand-ward-place-inn-gall-2-1.jpg', 'Bar lounge'],
]
const empty = (v: any) => v == null || v === '' || v === 0
const p: any = (await payload.find({ collection: 'projects', where: { slug: { equals: SLUG } }, depth: 0, limit: 1, overrideAccess: true })).docs[0]
const log: string[] = []
const plans = p.floorPlans.map((fp: any) => {
  const f = FILL[fp.planName]
  if (!f) return fp
  const n = { ...fp }
  for (const [k, v] of Object.entries(f)) if (empty(n[k])) { n[k] = v; log.push(`${fp.planName}.${k}=${v}`) }
  return n
})
const have = new Set((p.videos ?? []).map((v: any) => v.embedUrl))
const videos = [...(p.videos ?? [])]
for (const id of VIDEOS) { const u = `https://www.youtube.com/watch?v=${id}`; if (!have.has(u)) { videos.push({ label: 'Prime Residencies video', embedUrl: u, thumbnail: null }); log.push(`video ${id}`) } }
const gallery = [...(p.gallery ?? [])]
for (const [file, label] of GALLERY) {
  try {
    const res = await fetch(B + file, { headers: { 'User-Agent': 'Mozilla/5.0', Referer: 'https://www.primeresidencies.lk/' } })
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    const img = sharp(Buffer.from(await res.arrayBuffer())).rotate()
    const meta = await img.metadata()
    if ((meta.width ?? 0) < 800) throw new Error(`too small ${meta.width}px`)
    const buf = await img.resize({ width: 2400, withoutEnlargement: true }).jpeg({ quality: 85 }).toBuffer()
    const key = file.replace(/\.jpg$/, '')
    gallery.push({ label, image: apply ? await mirrorToR2(`projects/${SLUG}/gallery/${key}.jpg`, buf, 'image/jpeg') : B + file })
    log.push(`photo ${label} (${meta.width}px)`)
  } catch (e: any) { log.push(`photo FAILED ${label}: ${e.message}`) }
}
console.log(log.join('\n'))
if (apply) { await payload.update({ collection: 'projects', id: p.id, data: { floorPlans: plans, videos, gallery } as any, overrideAccess: true }); console.log('-> saved') }
process.exit(0)
