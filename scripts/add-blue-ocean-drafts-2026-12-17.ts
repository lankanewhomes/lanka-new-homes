/* eslint-disable @typescript-eslint/no-explicit-any -- one-off import script */
// Owner, 2026-12-17: "lets work on the new projects listings. you got a list from the propertyguide.lk" (Blue Ocean first, as suggested).
// Blue Ocean's own project list (blueoceangroup.lk/apartments-for-sale, read 2026-12-17) shows 16 ongoing + 6 upcoming. Every one with its own
// page is already on our site EXCEPT these five, which are created here as DRAFTS (not published) for the owner to review:
//   Blue Ocean Urban Crown (Maharagama, ongoing), Ramanathan Avenue (Dehiwala, upcoming), Blue Ocean Moratuwa (upcoming),
//   BOYD Heights Cross Road (Mount Lavinia) and BOYD Heights Initium Road (Dehiwala), both listed by Blue Ocean as ongoing; BOYD is Blue Ocean
//   Group + YD Constructions (boyd.lk), so they sit under the Blue Ocean developer record.
// Every fact is from the developer's own page. No prices are published: "Contact for pricing" (price 0). The pages show plan DRAWINGS only
// (no bedrooms/bathrooms/size per type), so no floor plans are created (owner rule 2026-12-15); plan drawings are not put in the gallery either.
// Nearby-place photos on the pages are not of the project and are left out. Security/CCTV, power backup, lifts go in Key Features (owner 2026-12-17).
// Idempotent: a slug that exists is skipped. Dry run by default; --apply writes.
//   NODE_ENV=production npx tsx scripts/add-blue-ocean-drafts-2026-12-17.ts [--apply]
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
const find = async (collection: string, slug: string) =>
  ((await payload.find({ collection: collection as never, where: { slug: { equals: slug } }, limit: 1, overrideAccess: true, depth: 0 })).docs[0] as any) ?? null
const kebab = (x: string) => x.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')
const amen = (names: [string, string?][]) => names.map(([name, description]) => { if (!(SO.AMENITY_NAME_OPTIONS as string[]).includes(name)) throw new Error('amenity not allowed: ' + name); return { name, ...(description ? { description } : {}) } })
const kf = (label: string, key: string | null, items: [string, string][]) => ({ ...(key ? { key } : { key_other: label }), label, items: items.map(([f, v]) => ({ field_other: f, value_other: v })) })
const BO = 'https://images.blueoceangroup.lk/images/'
const WHATSAPP = 'https://wa.me/94777546546'
const BO_CONTACT = { email: 'info@blueocean.lk', phone: '+94 112 582 582', address: 'Blue Ocean Group, No. 9A, De Fonseka Place, Colombo 04' }

type Spec = { slug: string; name: string; nb: string; city: string; district: string; location: string; status: string; floors: number; units: number; parking: string
  page: string; summary: string; description: string; highlights: string[]; amenities: [string, string?][]; keyFeatures: any[]; images: [string, string][]; bedrooms?: string; todo: string }
const SPECS: Spec[] = [
  { slug: 'blue-ocean-urban-crown-maharagama', name: 'Blue Ocean Urban Crown', nb: 'maharagama', city: 'Maharagama', district: 'Colombo', location: 'No. 94, Piliyandala Road, Maharagama', status: 'Under Construction', floors: 12, units: 60, parking: '3 car park levels',
    page: 'https://blueoceangroup.lk/apartment-for-sale-in-maharagama',
    summary: 'A 12-floor Blue Ocean apartment building on Piliyandala Road, Maharagama, with 60 homes and three car park levels.',
    description: 'Blue Ocean Urban Crown is an ongoing Blue Ocean apartment development at No. 94, Piliyandala Road, Maharagama. It has 60 homes across 12 residential floors, with three levels of car parking. The developer says it is close to schools, healthcare, supermarkets, railway stations and public transport, with Keells Supermarket about 1 km away, BOC Kesbewa about 1.5 km away, and the District Hospital and Piliyandala Bus Stand about 2.5 km away. Contact the sales team for prices, unit types and availability.',
    highlights: ['60 homes on 12 residential floors', 'Three car park levels', 'On Piliyandala Road, Maharagama', 'Keells Supermarket about 1 km away (developer)'],
    amenities: [], keyFeatures: [],
    images: [['Maharagama/Maharagama-3D-Cutout-1.webp', 'Urban Crown building exterior'], ['Maharagama/Living%20Room.webp', 'Living room'], ['Maharagama/Bedroom.webp', 'Bedroom'], ['Maharagama/kitchen.webp', 'Kitchen'], ['Maharagama/bathroom.webp', 'Bathroom']],
    todo: 'Developer page gives no prices, unit types or sizes; it shows five unit drawings (Unit A-E) without bedroom/bathroom/size figures, so no floor plans were made. Ask Blue Ocean for prices, plan details and completion date. No map pin set.' },
  { slug: 'ramanathan-avenue-dehiwala', name: 'Ramanathan Avenue by Blue Ocean', nb: 'dehiwala', city: 'Dehiwala', district: 'Colombo', location: 'No. 14, Ramanathan Avenue, Dehiwala', status: 'Coming Soon', floors: 18, units: 90, parking: '7 car park levels, individual reserved parking',
    page: 'https://blueoceangroup.lk/apartment-for-sale-in-dehiwala-ramanathan-avenue',
    summary: 'An upcoming 18-floor Blue Ocean building on Ramanathan Avenue, Dehiwala, with 90 business class apartments, a rooftop pool and a gym.',
    description: 'Ramanathan Avenue is an upcoming Blue Ocean development at No. 14, Ramanathan Avenue, Dehiwala. It will have 90 business class apartments on 18 residential floors, with seven levels of parking and an individual reserved car park for each home. Facilities include a rooftop swimming pool, a fully equipped gym, and greenery on the rooftop and ground floor. The building has two lifts, 24-hour standby power, a CCTV security system, and fire extinguishers with emergency lighting. The developer says Dehiwala Station, Cargills Food City and Holy Family Convent are all within about 650 metres, and Colombo South Teaching Hospital in Kalubowila is about 2.5 km away. Contact the sales team about the launch, prices and unit types.',
    highlights: ['90 business class apartments on 18 floors', 'Rooftop swimming pool and gym', 'Dehiwala Station about 600 m away (developer)', 'Individual reserved car parking'],
    amenities: [['Pool', 'Rooftop swimming pool'], ['Gym', 'Fully equipped gymnasium'], ['Garden', 'Rooftop and ground floor greenery']],
    keyFeatures: [kf('Building Services', 'building-services', [['Elevators', 'Two elevators'], ['Standby Power', '24-hour standby power backup']]), kf('Safety & Security', 'safety-security', [['CCTV', 'CCTV-enabled security system'], ['Fire Safety', 'Fire extinguishers and emergency lighting']])],
    images: [['Ramanathan-avenue/Ramanathan-Avenue-Exterior.webp', 'Ramanathan Avenue building exterior'], ['Ramanathan-avenue/Ramanathan-Avenue.webp', 'Ramanathan Avenue building view'], ['Ramanathan-avenue/living.webp', 'Living room'], ['Ramanathan-avenue/dining.webp', 'Dining area'], ['Ramanathan-avenue/pantry.webp', 'Pantry'], ['Ramanathan-avenue/bed.webp', 'Bedroom'], ['Ramanathan-avenue/1.webp', 'Project view 1'], ['Ramanathan-avenue/2.webp', 'Project view 2'], ['Ramanathan-avenue/3.webp', 'Project view 3'], ['Ramanathan-avenue/4.webp', 'Project view 4'], ['Ramanathan-avenue/5.webp', 'Project view 5'], ['Ramanathan-avenue/car%20park.webp', 'Car park']],
    todo: 'Upcoming (not launched). Developer page gives no prices or unit types; one floor plan drawing (ramanathan-avenue-floor-plan.jpeg) without per-unit figures, so no floor plans were made. Check the gallery captions "Project view 1-5" against the images. No map pin set.' },
  { slug: 'blue-ocean-moratuwa', name: 'Blue Ocean Moratuwa', nb: 'moratuwa', city: 'Moratuwa', district: 'Colombo', location: '65/27, Riverside Garden, Koralawella, Moratuwa', status: 'Coming Soon', floors: 4, units: 16, parking: 'Ground floor parking, individual reserved parking',
    page: 'https://blueoceangroup.lk/projects/moratuwa',
    summary: 'An upcoming four-floor Blue Ocean building in Riverside Garden, Koralawella, Moratuwa, with 16 business class homes.',
    description: 'Blue Ocean Moratuwa is an upcoming Blue Ocean development at 65/27, Riverside Garden, Koralawella, Moratuwa. It has 16 business class homes across four residential floors, with dedicated ground floor parking and an individual reserved car park for each home. The building has one lift, 24-hour standby power, a CCTV security system, and fire extinguishers with emergency lighting. The developer says Keells Supermarket is about 1 km away, Koralawalla Railway Station about 1.8 km, the University of Moratuwa engineering faculty about 5.5 km, and Ratmalana airport about 7.5 km. Contact the sales team about prices and unit types.',
    highlights: ['16 homes on 4 residential floors', 'Quiet Riverside Garden address in Koralawella', 'Koralawalla Railway Station about 1.8 km away (developer)'],
    amenities: [],
    keyFeatures: [kf('Building Services', 'building-services', [['Elevator', 'One elevator'], ['Standby Power', '24-hour standby power backup']]), kf('Safety & Security', 'safety-security', [['CCTV', 'CCTV-enabled security system'], ['Fire Safety', 'Fire extinguishers and emergency lighting']])],
    images: [['moratuwa/moratuwa-exterior.webp', 'Blue Ocean Moratuwa exterior'], ['moratuwa/moratuwa.webp', 'Blue Ocean Moratuwa building view'], ['moratuwa/Living.webp', 'Living room'], ['moratuwa/Bedroom.webp', 'Bedroom'], ['moratuwa/pantry.webp', 'Pantry'], ['moratuwa/bathroom.webp', 'Bathroom']],
    todo: 'Upcoming. Developer page gives no prices, unit types, sizes or floor plans. No map pin set.' },
  { slug: 'boyd-heights-cross-road-mount-lavinia', name: 'BOYD Heights Cross Road', nb: 'mount-lavinia', city: 'Mount Lavinia', district: 'Colombo', location: 'No. 19, Cross Road, Mount Lavinia', status: 'Under Construction', floors: 9, units: 45, parking: 'Dedicated car parking level', bedrooms: '2-3',
    page: 'https://boyd.lk/our-projects/cross-road/',
    summary: 'A nine-floor building of 45 two and three bedroom apartments on Cross Road, Mount Lavinia, by Blue Ocean Group and YD Constructions.',
    description: 'BOYD Heights Cross Road is an apartment development at No. 19, Cross Road, Mount Lavinia, built jointly by Blue Ocean Group and YD Constructions under the BOYD name. It has 45 homes across nine residential floors, in two bedroom and three bedroom layouts, with a dedicated car parking level. The renders show a pool terrace and a rooftop. The developer says Glomark is about 120 m away, S. Thomas\' College about 150 m, Mount Lavinia Beach about 350 m and the Mount Lavinia Hotel about 400 m. Contact the sales team for prices and availability.',
    highlights: ['45 two and three bedroom apartments on 9 floors', 'About 350 m from Mount Lavinia Beach (developer)', 'S. Thomas\' College about 150 m away (developer)', 'By Blue Ocean Group and YD Constructions'],
    amenities: [['Pool', 'Pool terrace (shown in the renders)'], ['Rooftop']],
    keyFeatures: [],
    images: [],
    todo: 'BOYD = Blue Ocean Group + YD Constructions (boyd.lk); put under the Blue Ocean developer record, owner may want a separate BOYD developer. Developer page gives no prices; unit drawings A-E have no size figures, so no floor plans. Gallery images are on boyd.lk (PNG/JPEG) and were copied. Pool and rooftop amenities are from the render captions only: confirm. No map pin set.' },
  { slug: 'boyd-heights-initium-road-dehiwala', name: 'BOYD Heights Initium Road', nb: 'dehiwala', city: 'Dehiwala', district: 'Colombo', location: 'No. 29, Initium Road, Dehiwala', status: 'Under Construction', floors: 8, units: 16, parking: '2 car park levels',
    page: 'https://boyd.lk/our-projects/initium-road/',
    summary: 'A boutique eight-floor building of 16 homes on Initium Road, Dehiwala, by Blue Ocean Group and YD Constructions.',
    description: 'BOYD Heights Initium Road is a boutique apartment development at No. 29, Initium Road, Dehiwala, built jointly by Blue Ocean Group and YD Constructions under the BOYD name. It has 16 homes across eight residential floors, with two levels of car parking. The developer describes it as a new chapter for this landmark development, with modern architecture and quality-focused finishes, in an established residential area with easy access to Colombo. Contact the sales team for prices, unit types and availability.',
    highlights: ['Only 16 homes on 8 residential floors', 'Two car park levels', 'By Blue Ocean Group and YD Constructions'],
    amenities: [], keyFeatures: [], images: [],
    todo: 'BOYD = Blue Ocean Group + YD Constructions (boyd.lk); under the Blue Ocean developer record. "A new chapter for this landmark development" suggests a taken-over building: ask the stage of construction. No prices, unit types or sizes; unit drawings A-B have no figures, so no floor plans. No map pin set.' },
]
// boyd.lk gallery files (full URLs)
const BOYD_IMAGES: Record<string, [string, string][]> = {
  'boyd-heights-cross-road-mount-lavinia': [['https://boyd.lk/assets/cross%20road/BOYD%20Heights%20Architectural%20Cutout%20(4).png', 'BOYD Heights Cross Road exterior'], ['https://boyd.lk/assets/cross%20road/Boyd%20Heights%20Panoramic%20Residence.webp', 'Panoramic view of the building'], ['https://boyd.lk/assets/cross%20road/Extended%20Sunset%20Pool%20Terrace%20(1)%20(1).png', 'Pool terrace'], ['https://boyd.lk/assets/cross%20road/Sunny%20Aluminum-Frame%20Rooftop%20by%20the%20Sea.png', 'Rooftop']],
  'boyd-heights-initium-road-dehiwala': [['https://boyd.lk/assets/Isolated%20BOYD%20Heights%20Apartment%20Tower.png', 'BOYD Heights Initium Road exterior'], ['https://boyd.lk/assets/initium%20road/living.png', 'Living room'], ['https://boyd.lk/assets/initium%20road/dining%20(1).png', 'Dining area'], ['https://boyd.lk/assets/initium%20road/pantry.png', 'Pantry'], ['https://boyd.lk/assets/initium%20road/bed.png', 'Bedroom']],
}

const dev = await find('developers', 'blue-ocean-group')
if (!dev) throw new Error('developer blue-ocean-group not found')
for (const s of SPECS) {
  if (await find('projects', s.slug)) { console.log('exists, skipped:', s.slug); continue }
  const nb = await find('neighborhoods', s.nb)
  const imgs = s.images.length ? s.images.map(([p, l]) => [BO + p, l] as [string, string]) : BOYD_IMAGES[s.slug]
  console.log(`${s.slug}: ${imgs.length} images, neighbourhood ${nb?.slug ?? 'NONE'}, ${s.units} units, ${s.floors} floors, ${s.status}`)
  if (!apply) continue
  const gallery: any[] = []
  for (const [url, label] of imgs) {
    const res = await fetch(url); if (!res.ok) throw new Error(`${res.status} ${url}`)
    const buf = await sharp(Buffer.from(await res.arrayBuffer())).flatten({ background: '#ffffff' }).resize({ width: 2400, withoutEnlargement: true }).jpeg({ quality: 86 }).toBuffer()
    gallery.push({ label, image: await mirrorToR2(`projects/${s.slug}/gallery/${s.slug}_${kebab(label)}.jpg`, buf, 'image/jpeg') })
  }
  const data: Record<string, any> = {
    slug: s.slug, name: s.name, developer: dev.id, isPublished: false, type: 'Apartments', status: s.status,
    location: s.location, district: s.district, province: 'Western', city: s.city,
    floors: s.floors, units: s.units, ...(s.bedrooms ? { bedrooms: s.bedrooms } : {}), parking: s.parking,
    startingPriceLkr: 0, priceRange: 'Contact for pricing',
    summary: s.summary, description: s.description, highlights: s.highlights,
    amenities: amen(s.amenities), unitFeatures: s.keyFeatures,
    heroImage: gallery[0].image, gallery,
    socialLinks: { whatsapp: WHATSAPP }, contact: BO_CONTACT,
    sourceUrl: s.page,
    referenceLinks: [{ label: 'Developer project page', url: s.page, note: 'Read 2026-12-17.' }, { label: 'Blue Ocean project list', url: 'https://blueoceangroup.lk/apartments-for-sale', note: 'Lists this project as ongoing/upcoming (2026-12-17).' }],
  }
  if (nb) { data.neighborhood = nb.id; data.neighborhoodSlug = nb.slug }
  const created: any = await payload.create({ collection: 'projects', data: data as never, overrideAccess: true })
  await payload.create({ collection: 'listing-todos', overrideAccess: true, data: { title: `${s.name}: draft from Blue Ocean's site, check before publishing`, listingType: 'project', project: created.id, notes: `Created 2026-12-17 as a draft. ${s.todo}`, sourceLinks: s.page } as never })
  console.log('created', created.id, s.slug, '| gallery', created.gallery?.length, '| draft')
}
console.log(apply ? 'APPLIED' : 'DRY RUN')
process.exit(0)
