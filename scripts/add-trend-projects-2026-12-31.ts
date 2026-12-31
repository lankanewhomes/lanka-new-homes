/* eslint-disable @typescript-eslint/no-explicit-any -- one-off import script */
// Owner, 2026-12-31: "https://www.trend.lk/trend-havelock/ also add this if we dont have it", "https://www.trend.lk/trend-9th-avenue/",
// and Trend's contact details (info@trend.lk, +94 777 764 415, +94 777 631 067, 281-1/6, R A De Mel Mawatha, Colombo 03).
// Neither project nor the developer was on our site. Creates developer Trend Constructions and both listings LIVE, from trend.lk
// (read 2026-12-31). Unit drawings on trend.lk show bedrooms/bathrooms but no sizes, so no floor plans; Havelock's typical
// floor drawing goes in as a block plan. No prices published: Contact for pricing.
//   $env:NODE_ENV="production"; npx tsx scripts/add-trend-projects-2026-12-31.ts [--apply]
import path from 'node:path'
import { config as loadEnv } from 'dotenv'
loadEnv({ path: path.join(process.cwd(), '.env.local') })
const apply = process.argv.includes('--apply')
const cfg = ((await import('../payload.config')) as any).default
const { getPayload } = await import('payload')
const sharp = (await import('sharp')).default
const { mirrorToR2 } = await import('../src/lib/listing-import/mirror')
const payload = await getPayload({ config: cfg })
const find = async (collection: string, slug: string) =>
  ((await payload.find({ collection: collection as never, where: { slug: { equals: slug } }, limit: 1, overrideAccess: true, depth: 0 })).docs[0] as any) ?? null
const kebab = (x: string) => x.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')
const U = 'https://www.trend.lk/wp-content/uploads/2025/'
const fetchBuf = async (src: string) => { const r = await fetch(src, { headers: { 'User-Agent': 'Mozilla/5.0' } }); if (!r.ok) throw new Error(`${r.status} ${src}`); return Buffer.from(await r.arrayBuffer()) }
const grab = async (slug: string, file: string, folder: string, label: string) => {
  const buf = await sharp(await fetchBuf(U + file)).flatten({ background: '#ffffff' }).resize({ width: 2400, withoutEnlargement: true }).jpeg({ quality: 86 }).toBuffer()
  return mirrorToR2(`projects/${slug}/${folder}/${slug}_${kebab(label)}.jpg`, buf, 'image/jpeg')
}
const nbFor = async (slugs: string[]) => { for (const s of slugs) { const n = await find('neighborhoods', s); if (n) return n } return null }
const CONTACT = { name: 'Trend Constructions (Pvt) Ltd', email: 'info@trend.lk', phone: '+94 777 764 415', address: '281-1/6, R A De Mel Mawatha, Colombo 03', hours: 'Mon-Sat 9:00 am - 5:30 pm' }
const PHONES = 'Phone: +94 777 764 415 or +94 777 631 067'
const KEY_SEC = [{ field_other: 'Security', value_other: '24/7 security' }, { field_other: 'CCTV', value_other: 'CCTV cameras' }]

let dev = await find('developers', 'trend-constructions')
console.log('developer', dev ? `exists ${dev.id}` : 'NEW')
if (!dev && apply) {
  const logo = await mirrorToR2('logos/developers/trend-constructions-logo.png', await sharp(await fetchBuf(U + '02/Trend-Logo-8.png')).png().toBuffer(), 'image/png')
  dev = await payload.create({ collection: 'developers', overrideAccess: true, data: {
    name: 'Trend Constructions', slug: 'trend-constructions', logo,
    description: 'Trend Constructions (Pvt) Ltd and Trend Developers (Pvt) Ltd build apartment buildings in Colombo and its suburbs and call themselves "Connoisseurs of Condominiums". Earlier projects include Trend Residencies and Trend Homes, six-storey buildings of 24 apartments each.',
    contact_email: 'info@trend.lk', contact_phone: '+94 777 764 415', website: 'https://www.trend.lk', location: 'Level 6, No. 281, R.A. De Mel Mawatha, Colombo 03',
    socialLinks: { whatsapp: 'https://wa.me/94777764415' },
    lead_alerts: { enabled: true, email: 'info@trend.lk' },
  } as never })
  console.log('developer created', dev.id)
}

const PROJECTS: any[] = [
  {
    slug: 'trend-havelock-colombo-05', name: 'Trend Havelock', page: 'https://www.trend.lk/trend-havelock/', nb: ['havelock-town', 'colombo-05', 'havelock-road'],
    location: 'Havelock Town, Colombo 05', district: 'Colombo', city: 'Colombo', floors: 12, units: 77, bedrooms: '3', bathrooms: '2, 3',
    floorAreaRange: '1,570 sq ft', parking: '1 car park per apartment (developer)',
    summary: 'A 12-storey building of 77 three-bedroom apartments in 7 layouts near Havelock Park, Colombo 05, by Trend Constructions, with a swimming pool and a gym.',
    description: [
      'Trend Havelock is a 12-storey apartment building in Havelock Town, Colombo 05, near Havelock Park, by Trend Constructions. It will have 77 apartments in 7 layouts (Units A to G).',
      'All layouts have three bedrooms. Unit A has two bathrooms and Units B to G have three, according to the developer\'s drawings. The developer lists the apartments at 1,570 sq ft with one parking space.',
      'Facilities include 24/7 security, CCTV, a swimming pool, a gym, daily garbage disposal, vehicle parking and two large lifts. The developer says the upper floors look out to the Indian Ocean in the west and the city to the north.',
      `Contact Trend for prices and available units. ${PHONES}, email info@trend.lk.`,
    ].join('\n\n'),
    highlights: ['77 three-bedroom apartments in 7 layouts', '12 storeys near Havelock Park, Colombo 05', 'Swimming pool and gym', '24/7 security, CCTV and two lifts'],
    amenities: [{ name: 'Pool', description: 'Swimming pool' }, { name: 'Gym', description: 'Gymnasium' }, { name: 'Garden', description: 'Garden' }],
    keyItems: [...KEY_SEC, { field_other: 'Lifts', value_other: 'Two large elevators' }, { field_other: 'Garbage', value_other: 'Daily garbage disposal' }, { field_other: 'Internet', value_other: 'Internet' }, { field_other: 'Janitor', value_other: 'Janitor service' }, { field_other: 'Laundry', value_other: 'Laundry' }],
    gallery: [['08/Trend-Night.png', 'Trend Havelock at night'], ['05/03.jpg', 'Entrance'], ['08/Trend-Arial.png', 'Aerial view with rooftop pool'], ['05/Living.jpg', 'Living room'], ['05/kitchen.jpg', 'Kitchen'], ['05/jym.jpg', 'Gym']],
    blocks: [['05/Trend-Havelock-florr-plan.jpg', 'Typical floor plan (Units A-G)']],
  },
  {
    slug: 'trend-9th-avenue-dehiwala', name: 'Trend 9th Avenue', page: 'https://www.trend.lk/trend-9th-avenue/', nb: ['dehiwala', 'dehiwala-mount-lavinia'],
    location: 'No. 9, De Sampayo Road, Dehiwala', road: 'De Sampayo Road', district: 'Colombo', city: 'Dehiwala', floors: 10, units: 60, bedrooms: '2, 3', bathrooms: '2, 3',
    floorAreaRange: '1,415 - 1,570 sq ft', parking: '1 to 2 car parks per apartment (developer)',
    summary: 'A 10-level building of 60 two- and three-bedroom apartments at No. 9, De Sampayo Road, Dehiwala, by Trend Constructions, with a swimming pool and a gym.',
    description: [
      'Trend 9th Avenue (also shown as Trend Heights on the developer\'s site) is Trend\'s ninth apartment building, at No. 9, De Sampayo Road, Dehiwala. It will have 60 apartments, six on each of its ten levels.',
      'Apartments have two or three bedrooms and two or three bathrooms, from 1,415 to 1,570 sq ft, with one or two parking spaces, according to the developer.',
      'Facilities include a full-time manager, 24/7 security, CCTV, a daily janitor service, two lifts, a swimming pool, a gym, parking and a management committee. The developer says the windows look out over the city, the Indian Ocean and the hills.',
      `Contact Trend for prices and available units. ${PHONES}, email info@trend.lk.`,
    ].join('\n\n'),
    highlights: ['60 apartments, six per floor over ten levels', 'Two and three bedrooms, 1,415 to 1,570 sq ft', 'Swimming pool and gym', 'Full-time manager, 24/7 security and CCTV'],
    amenities: [{ name: 'Pool', description: 'Swimming pool' }, { name: 'Gym', description: 'Gymnasium' }, { name: 'Garden', description: 'Garden' }],
    keyItems: [...KEY_SEC, { field_other: 'Lifts', value_other: 'Two elevators' }, { field_other: 'Management', value_other: 'Full-time manager and a management committee' }, { field_other: 'Janitor', value_other: 'Daily janitorial service' }, { field_other: 'Internet', value_other: 'Internet' }, { field_other: 'Laundry', value_other: 'Laundry' }],
    gallery: [['05/9th-avenue-1.jpg', 'Trend 9th Avenue building'], ['05/10.png', 'Rooftop swimming pool'], ['05/01.png', 'Rooftop lounge'], ['05/07.png', 'Gym'], ['05/02.png', 'Bedroom']],
    blocks: [],
  },
]

for (const P of PROJECTS) {
  if (await find('projects', P.slug)) { console.log('exists', P.slug); continue }
  const nb = await nbFor(P.nb)
  console.log(P.slug, '| neighbourhood', nb?.slug ?? 'NONE')
  if (!apply) continue
  const gallery = []; for (const [f, l] of P.gallery) gallery.push({ label: l, image: await grab(P.slug, f, 'gallery', l) })
  const blockPlanImages = []; for (const [f, l] of P.blocks) blockPlanImages.push({ label: l, image: await grab(P.slug, f, 'block-plans', l) })
  const data: Record<string, any> = {
    slug: P.slug, name: P.name, developer: dev.id, isPublished: true, type: 'Apartments', status: 'Under Construction',
    location: P.location, road: P.road, district: P.district, province: 'Western', city: P.city,
    floors: P.floors, units: P.units, bedrooms: P.bedrooms, bathrooms: P.bathrooms, floorAreaRange: P.floorAreaRange, parking: P.parking,
    startingPriceLkr: 0, priceRange: 'Contact for pricing',
    summary: P.summary, description: P.description, highlights: P.highlights, amenities: P.amenities,
    unitFeatures: [{ key_other: 'Building Features', label: 'Building Features', items: P.keyItems }],
    heroImage: gallery[0].image, gallery, blockPlanImages,
    socialLinks: { whatsapp: 'https://wa.me/94777764415' }, contact: CONTACT,
    sourceUrl: P.page, referenceLinks: [{ label: 'Developer project page', url: P.page, note: 'Read 2026-12-31: listed under Ongoing Projects.' }],
  }
  if (nb) { data.neighborhood = nb.id; data.neighborhoodSlug = nb.slug }
  try {
    const c: any = await payload.create({ collection: 'projects', data: data as never, overrideAccess: true })
    console.log('created LIVE', c.id, P.slug)
  } catch (e: any) { console.log('FAILED', P.slug, e.message, JSON.stringify(e.data ?? '')) }
}
process.exit(0)
