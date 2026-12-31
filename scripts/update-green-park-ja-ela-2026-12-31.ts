/* eslint-disable @typescript-eslint/no-explicit-any -- one-off update script */
// Owner, 2026-12-31: "if there is videos or anything please updatew theinfo check th wewhole listing. https://kelsey.lk/green-park-residencies-jaela/"
// Kelsey's new page (read 2026-12-31) adds: a project film (YouTube) and an architectural reveal video, a 360° tour, a fifth
// collection "Kelsey Mansion" (12 perch, 4 bed, 4 bath, 2 floors, 2 parking; no size given, so its drawings go in as block
// plans), Harmony Park pool views, and a 43-item amenity list. Add-only: nothing on the listing is removed or renumbered.
// Bathroom counts on the page differ from our brochure-based plans (House 3/2, Villa 3-bed 3/2); left for the owner to decide.
//   $env:NODE_ENV="production"; npx tsx scripts/update-green-park-ja-ela-2026-12-31.ts [--apply]
import path from 'node:path'
import { config as loadEnv } from 'dotenv'
loadEnv({ path: path.join(process.cwd(), '.env.local') })
const apply = process.argv.includes('--apply')
const cfg = ((await import('../payload.config')) as any).default
const { getPayload } = await import('payload')
const sharp = (await import('sharp')).default
const { mirrorToR2 } = await import('../src/lib/listing-import/mirror')
const payload = await getPayload({ config: cfg })
const slug = 'green-park-residencies-ja-ela'
const p: any = (await payload.find({ collection: 'projects', where: { slug: { equals: slug } }, depth: 0, limit: 1, overrideAccess: true })).docs[0]
const A = 'https://kelsey.lk/assets/'
const kebab = (x: string) => x.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')
const grab = async (file: string, folder: string, label: string) => {
  const r = await fetch(A + file, { headers: { 'User-Agent': 'Mozilla/5.0' } }); if (!r.ok) throw new Error(`${r.status} ${file}`)
  const buf = await sharp(Buffer.from(await r.arrayBuffer())).flatten({ background: '#ffffff' }).resize({ width: 2400, withoutEnlargement: true }).jpeg({ quality: 86 }).toBuffer()
  return mirrorToR2(`projects/${slug}/${folder}/${slug}_${kebab(label)}.jpg`, buf, 'image/jpeg')
}
const NEW_GALLERY = [
  ['1-12perch%20(1)-BLojGhhm.webp', 'Kelsey Mansion'], ['2-12perch-RPcYBiLJ.webp', 'Kelsey Mansion front'], ['4-12perch-D6xuRNUf.webp', 'Kelsey Mansion street view'],
  ['living-12perch-BLHVMC8k.webp', 'Kelsey Mansion living room'], ['bed-12perch-s7Hj32tj.webp', 'Kelsey Mansion bedroom'], ['pantry-12perch-DHWRtXvo.webp', 'Kelsey Mansion pantry'],
  ['day-pool-view-harmonypark-DM5K3cda.webp', 'Harmony park pool by day'], ['evening-pool-view-harmonypark-CnsKM4kP.webp', 'Harmony park pool in the evening'],
]
const NEW_BLOCKS = [['ground-floor-12perch-scaled-BDkfE-CR.webp', 'Kelsey Mansion ground floor plan'], ['First-floor-12perch-scaled-DuCB8xU-.webp', 'Kelsey Mansion first floor plan']]
const NEW_AMEN = [['Yoga & Meditation Area', 'Yoga centre'], ['Ayurveda & Wellness', 'Wellness centre'], ['Garden', 'Herbal garden and spice garden'], ['Pebble Walk', 'Foot relaxing path'], ['Reception & Lobby', 'Reception lounge'], ['Shared Office', 'Business centre'], ['Multifunctional Room', 'Area for tuition classes']]
const COMMUNITY = ['Day care centre', 'Medical centre', 'ATM', 'Bill paying facility', 'Book shop', 'Pastry shop', 'Washing bay', 'Garbage drive-through', 'Office room', 'Driver\'s quarters', 'Maid\'s quarters', 'Indoor and outdoor kids play areas', 'Covered function hall and an open function hall facing the pool', 'Natural trail']
const MANSION_PARA = 'A fifth collection, Kelsey Mansion, is a two-storey home on 12 perches with four bedrooms, four bathrooms and parking for two cars, according to the developer. Its ground and first floor drawings are in the plans section; the developer has not published its size yet.'
const set: any = {}
const gal = [...(p.gallery ?? [])]; const have = new Set(gal.map((g: any) => g.label))
const blocks = [...(p.blockPlanImages ?? [])]; const haveB = new Set(blocks.map((b: any) => b.label))
const amen = [...(p.amenities ?? [])]; const haveA = new Set(amen.map((a: any) => a.name))
const toAddA = NEW_AMEN.filter(([n]) => !haveA.has(n))
console.log('gallery +', NEW_GALLERY.filter(([, l]) => !have.has(l)).length, '| blocks +', NEW_BLOCKS.filter(([, l]) => !haveB.has(l)).length, '| amenities +', toAddA.map(([n]) => n).join(', '))
console.log('videos now', (p.videos ?? []).length, '| tours now', (p.virtualTours ?? []).length, '| mansion in description', p.description?.includes('Kelsey Mansion'))
if (!(p.videos ?? []).length) set.videos = [
  { label: 'Green Park project film', embedUrl: 'https://www.youtube.com/embed/MN0R9Rv43X0' },
  { label: 'Green Park architectural reveal', embedUrl: 'https://kelsey.lk/assets/architectural-reveal-video_greenpark.mp4-DApSU4JS.mp4' },
]
if (!(p.virtualTours ?? []).length) set.virtualTours = [{ label: 'Green Park 360° tour', url: 'https://walkinto.in/tour/b1ftLwza4vb1lfFLvM6Vv' }]
if (toAddA.length) set.amenities = [...amen, ...toAddA.map(([name, description]) => ({ name, description }))]
if (!p.description?.includes('Kelsey Mansion')) {
  set.description = p.description.replace(/(Harmony Park apartments \(two and three bedrooms, 830 to 1,325 sq ft\)\.)/, '$1\n\n' + MANSION_PARA)
  if (set.description === p.description) set.description = p.description + '\n\n' + MANSION_PARA
}
if (!(p.unitFeatures ?? []).some((g: any) => g.label === 'Community Facilities')) set.unitFeatures = [...(p.unitFeatures ?? []), { key_other: 'Community Facilities', label: 'Community Facilities', items: COMMUNITY.map((v) => ({ field_other: v.split(' ').slice(0, 3).join(' '), value_other: v })) }]
if (apply) {
  for (const [f, l] of NEW_GALLERY) if (!have.has(l)) gal.push({ label: l, image: await grab(f, 'gallery', l) })
  for (const [f, l] of NEW_BLOCKS) if (!haveB.has(l)) blocks.push({ label: l, image: await grab(f, 'block-plans', l) })
  set.gallery = gal; set.blockPlanImages = blocks
  await payload.update({ collection: 'projects', id: p.id, data: set, overrideAccess: true })
  console.log('saved', Object.keys(set).join(', '))
}
process.exit(0)
