/* eslint-disable @typescript-eslint/no-explicit-any -- one-off script */
// Owner, 2026-12-09: "make sure we don't add sold out listings" and "get the images and info from the developer's own website, not PropertyGuide".
//  1. Aquaria (draft 198, unpublished): every unit type is marked SOLD on accessresidencies.com -> the draft and its to-do are removed.
//  2. Zion (draft 199, unpublished) is rebuilt from https://accessresidencies.com/?page_id=4558 (read 2026-12-09): address, 16 specifications, common facilities, floor plan drawings
//     for the five types still available (Types A and B are marked SOLD and are left out), the developer's own prices (stated as "+ LKR"), its 3 photos and location map. Nothing from PropertyGuide is kept.
//  The developer site shows a placeholder phone and email, so no contact is set. Dry run by default.   NODE_ENV=production npx tsx scripts/rebuild-zion-from-developer-site-2026-12-09.ts [--apply]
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
const AR = 'https://accessresidencies.com/'
const W = AR + 'wp-content/uploads/'
const img = async (url: string, width = 2400) => { const res = await fetch(url); if (!res.ok) throw new Error(`${res.status} ${url}`); return sharp(Buffer.from(await res.arrayBuffer())).resize({ width, withoutEnlargement: true }).jpeg({ quality: 86 }).toBuffer() }
const slug = 'zion-thalawathugoda'

// 1. Aquaria draft (sold out)
const aq: any = (await payload.find({ collection: 'projects', where: { slug: { equals: 'aquaria-colombo-05' } }, limit: 1, depth: 0, overrideAccess: true })).docs[0]
if (aq) {
  if (aq.isPublished) throw new Error('Aquaria is published, stop')
  console.log('Aquaria draft', aq.id, apply ? 'removing (sold out on the developer site)' : 'would remove')
  if (apply) {
    const todos: any = (await payload.find({ collection: 'listing-todos', where: { project: { equals: aq.id } }, limit: 20, depth: 0, overrideAccess: true })).docs
    for (const t of todos) await payload.delete({ collection: 'listing-todos', id: t.id, overrideAccess: true })
    await payload.delete({ collection: 'projects', id: aq.id, overrideAccess: true })
  }
}
// 2. Zion rebuild
const z: any = (await payload.find({ collection: 'projects', where: { slug: { equals: slug } }, limit: 1, depth: 0, overrideAccess: true })).docs[0]
if (!z) throw new Error('Zion draft not found')
if (z.isPublished) throw new Error('Zion is published, stop')
const row = (field_other: string, value_other: string) => ({ field: null, field_other, value: null, value_other })
const grp = (label: string, key: string | null, rows: [string, string][]) => ({ key, ...(key ? {} : { key_other: label }), label, items: rows.map(([a, b]) => row(a, b)) })
const unitFeatures = [
  grp('Finishes', null, [['Flooring', 'Imported porcelain tiles for floors, toilets and pantry walls'], ['Lighting', 'Imported light fittings'], ['Doors', 'Mahogany timber doors for the main entrance, rooms and toilets'], ['Windows', 'Rust-proof powder-coated aluminium windows']]),
  grp('Kitchen', null, [['Pantry', 'Mahogany pantry unit with granite top'], ['Cooker', 'Cooker, cooker hood and hob'], ['Washing Machine', 'Provision for a washing machine']]),
  grp('Bathrooms', null, [['Sanitary Ware', 'Duravit'], ['Taps & Fittings', 'Hansgrohe'], ['Hot Water System', 'Hot water geyser in the toilets']]),
  grp('Comfort & Tech', null, [['Air Conditioning', 'Units in the bedrooms and the living and dining area'], ['Ceiling Fans', 'KDK fans in the bedrooms and the living and dining area'], ['TV, Phone & Internet Sockets', 'Telephone, ADSL and TV sockets in the living and dining area and the master bedroom'], ['Intercom', 'Intercom from the apartment to the ground-floor reception'], ['Separate Electricity Meter', 'Available'], ['Separate Water Meter', 'Available']]),
  grp('Layout & Space', null, [['Balcony', 'Private balconies in all apartments']]),
  grp('Utilities & Services', 'utilities', [['Gas', 'Central gas system'], ['Sewerage', 'Waste water treatment plant; the treated water is used for the green zones and for washing vehicles'], ['Waste Management', 'Ground-floor garbage storage with trolleys, for transfer to municipal collection trucks']]),
  grp('Building Services', 'building-services', [['Elevators', 'Two high-speed Sigma elevators, 16 passengers each'], ['Power Backup', 'Standby generator for common-area lighting, water and fire pumps']]),
  grp('Safety & Security', 'safety-security', [['Security', '24-hour security'], ['CCTV', 'CCTV'], ['Fire Safety', 'Fire protection system: extinguishers, alarms, hose reels and a fire exit']]),
]
const amenityDefs: [string, string?][] = [['Pool', 'Roof-top swimming pool'], ['Gym'], ['Function Room', 'Function area on the roof top'], ['Garden', 'Green zones within the compound'], ['Reception & Lobby', 'Visitors lobby and reception on the ground floor'], ['EV Charging', 'Individual electric car charging point at each allocated car park']]
for (const [n] of amenityDefs) if (!(SO.AMENITY_NAME_OPTIONS as string[]).includes(n)) throw new Error('amenity not in vocabulary ' + n)
const TYPES: { n: string; sqft: number; price: number; file: string }[] = [
  { n: 'Type C', sqft: 1439, price: 27_800_000, file: '2020/12/Page-11-1024x1024.jpg' }, { n: 'Type D', sqft: 1432, price: 27_600_000, file: '2020/12/Page-13-1024x1024.jpg' },
  { n: 'Type E', sqft: 1432, price: 27_900_000, file: '2020/12/Page-15-1024x1024.jpg' }, { n: 'Type F', sqft: 1456, price: 28_100_000, file: '2020/12/Page-17-1024x1024.jpg' },
  { n: 'Type G', sqft: 1404, price: 27_400_000, file: '2020/12/Page-19-1024x1024.jpg' },
]
console.log('Zion', z.id, '| plans', TYPES.map((t) => t.n).join(', '), '| amenities', amenityDefs.length, '| key feature groups', unitFeatures.length)
if (apply) {
  const photos: [string, string][] = [['2020/02/0002-1-1024x839.jpg', 'Zion exterior'], ['2020/02/pic2.jpg', 'Zion'], ['2020/02/01-scaled.jpg', 'Zion view']]
  const gallery: any[] = []
  for (const [f, label] of photos) gallery.push({ label, image: await mirrorToR2(`projects/${slug}/gallery/${slug}_${kebab(label)}-ar.jpg`, await img(W + f), 'image/jpeg') })
  const floorPlans: any[] = []
  for (const t of TYPES) floorPlans.push({ planName: t.n, bedrooms: 0, bathrooms: 0, floorAreaSqFt: t.sqft, startingPriceLkr: t.price, availability: 'Available', image: await mirrorToR2(`projects/${slug}/floor-plans/${slug}_${kebab(t.n)}.jpg`, await img(W + t.file), 'image/jpeg') })
  const roadMap = await mirrorToR2(`projects/${slug}/road-map/${slug}_location-map.jpg`, await img(W + '2021/01/location-map-768x536.jpg'), 'image/jpeg')
  const dev: any = (await payload.find({ collection: 'developers', where: { slug: { equals: 'access-residencies' } }, limit: 1, depth: 0, overrideAccess: true })).docs[0]
  if (dev) {
    const logo = await mirrorToR2('logos/developers/access-residencies-logo-ar.jpg', await img(W + '2020/12/cropped-117888756_1160057814377546_2062602359298082409_o.jpg', 600), 'image/jpeg')
    await payload.update({ collection: 'developers', id: dev.id, data: { website: AR, logo, referenceLinks: [{ label: 'Access Residencies website', url: AR, note: 'Read 2026-12-09. Phone and email on the site are placeholders.' }] } as never, overrideAccess: true })
  }
  const data: Record<string, any> = {
    status: 'Now Selling', constructionStatus: null, isMoveInNow: false, units: null, floors: null, bedrooms: null,
    location: 'No. 733, Pannipitiya Road, Thalawathugoda', floorAreaRange: '1,404 - 1,456 sq ft (available types)', startingPriceLkr: 27_400_000, priceRange: 'From Rs. 27,400,000',
    summary: 'Apartments facing the Pannipitiya Main Road in Thalawathugoda, about 200 m from Thalawathugoda Junction, with a roof-top pool, gym and function area.',
    description: 'Zion by Access Residencies stands at No. 733, Pannipitiya Road in Thalawathugoda town, facing the Pannipitiya Main Road (Borella Road), about 200 m from Thalawathugoda Junction and near the Austasia Sports & Leisure Club, with a panoramic view of Diyawanna Lake and the surrounding greenery.\n\nThe available apartments are Types C to G, from 1,404 to 1,456 sq ft; Types A and B are sold. Apartments have imported porcelain tiles, air conditioning in the bedrooms and living and dining area, Duravit sanitary ware and Hansgrohe taps, a mahogany pantry with a cooker, hood and hob, and private balconies. The building has a roof-top swimming pool, gym and function area, two high-speed lifts, a standby generator, 24-hour security with CCTV, a fire protection system, a central gas system and allocated basement and ground-floor parking with an EV charging point at each car park.',
    highlights: ['Types C to G available, 1,404 to 1,456 sq ft', 'Roof-top swimming pool, gym and function area', 'About 200 m from Thalawathugoda Junction', 'Panoramic view of Diyawanna Lake'],
    pricingNotes: ["The developer's site shows these starting prices: Type C Rs 27.8M, Type D Rs 27.6M, Type E Rs 27.9M, Type F Rs 28.1M, Type G Rs 27.4M (each 'and upwards'), read 2026-12-09."],
    parking: 'Allocated car parks in the basement and ground floor', locationBadges: ['Prime Location'],
    gallery, heroImage: gallery[0].image, floorPlans, roadMapImages: [{ label: 'Location map', image: roadMap }],
    amenities: amenityDefs.map(([name, description]) => ({ name, ...(description ? { description } : {}) })), unitFeatures,
    sourceUrl: AR + '?page_id=4558',
    referenceLinks: [{ label: 'Access Residencies: Zion project page', url: AR + '?page_id=4558', note: 'Read 2026-12-09: specifications, facilities, types and prices.' }, { label: 'Access Residencies website', url: AR, note: 'Phone and email on the site are placeholders.' }],
  }
  await payload.update({ collection: 'projects', id: z.id, data: data as never, overrideAccess: true, context: { allowEmptyArrays: true } })
  const todos: any = (await payload.find({ collection: 'listing-todos', where: { project: { equals: z.id } }, limit: 5, depth: 0, overrideAccess: true })).docs
  const notes = 'REBUILT 2026-12-09 from the developer\'s own site (accessresidencies.com), not PropertyGuide. To confirm with Access Residencies: bedroom and bathroom counts per type (not published), number of floors and units, handover / construction status, the real phone and email (the site shows placeholders "8 000 000" and admin@site.com, so no contact is set), a brochure, more photos (the site has only 3) and a map pin. Types A and B are marked SOLD, so they are not listed. Badge: "Prime Location" follows the developer\'s own wording ("heart of Thalawathugoda"); swap if you prefer. Prices are the developer\'s own, each "and upwards".'
  if (todos[0]) await payload.update({ collection: 'listing-todos', id: todos[0].id, data: { notes, sourceLinks: AR + '?page_id=4558' } as never, overrideAccess: true })
  console.log('Zion rebuilt')
}
process.exit(0)
