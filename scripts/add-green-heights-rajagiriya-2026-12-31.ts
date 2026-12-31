/* eslint-disable @typescript-eslint/no-explicit-any -- one-off import script */
// Owner, 2026-12-31: "i think there is projects do it and make it live. https://www.mhdplc.com/". Millennium Housing's site lists
// 9 housing + 2 apartment projects: all marked Sold except Camilia 01/02 (already our River View Katunayake listing) and
// Rajagiriya – The Green Heights (Upcoming). Sold ones are not added (standing rule). This adds The Green Heights, LIVE,
// from https://www.mhdplc.com/property/rajagiriya-the-green-heights/ (read 2026-12-31). The unit drawings (Units 1-8) give no
// sizes, so no floor plans; the typical floor, basement and ground floor drawings go in as block plans. No price: Contact for pricing.
//   $env:NODE_ENV="production"; npx tsx scripts/add-green-heights-rajagiriya-2026-12-31.ts [--apply]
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
const slug = 'the-green-heights-rajagiriya'
const PAGE = 'https://www.mhdplc.com/property/rajagiriya-the-green-heights/'
const U = 'https://www.mhdplc.com/wp-content/uploads/2023/06/'
if (await find('projects', slug)) { console.log('exists'); process.exit(0) }
const dev = await find('developers', 'millennium-housing-developers')
const nb = await find('neighborhoods', 'rajagiriya')
console.log('developer', dev?.id, 'neighbourhood', nb?.slug ?? 'NONE')
if (!dev) throw new Error('developer not found')
if (!apply) { console.log('DRY RUN'); process.exit(0) }
const grab = async (file: string, folder: string, label: string) => {
  const res = await fetch(U + file, { headers: { 'User-Agent': 'Mozilla/5.0' } }); if (!res.ok) throw new Error(`${res.status} ${file}`)
  const buf = await sharp(Buffer.from(await res.arrayBuffer())).flatten({ background: '#ffffff' }).resize({ width: 2400, withoutEnlargement: true }).jpeg({ quality: 86 }).toBuffer()
  return mirrorToR2(`projects/${slug}/${folder}/${slug}_${kebab(label)}.jpg`, buf, 'image/jpeg')
}
const gallery = [
  { label: 'The Green Heights building', image: await grab('The-Green-Heights-Rajagiriya1.jpg', 'gallery', 'The Green Heights building') },
  { label: 'The Green Heights building view', image: await grab('The-Green-Heights-Rajagiriya.jpg', 'gallery', 'The Green Heights building view') },
]
const blockPlanImages = []
for (const [f, l] of [['All-Unit-Floor.jpg', 'Typical floor plan (Units 1-8)'], ['basement1.jpg', 'Basement plan 1'], ['basement2.jpg', 'Basement plan 2'], ['groundfloor1.jpg', 'Ground floor plan 1'], ['groundfloor2.jpg', 'Ground floor plan 2']]) blockPlanImages.push({ label: l, image: await grab(f, 'block-plans', l) })
const data: Record<string, any> = {
  slug, name: 'The Green Heights', developer: dev.id, isPublished: true, type: 'Apartments', status: 'Coming Soon',
  location: 'Rajagiriya Road, Rajagiriya', road: 'Rajagiriya Road', district: 'Colombo', province: 'Western', city: 'Rajagiriya',
  units: 88, startingPriceLkr: 0, priceRange: 'Contact for pricing',
  summary: 'An upcoming 88-apartment building by Millennium Housing Developers on Rajagiriya Road, Rajagiriya, with a pool, a gym, solar power and rainwater harvesting for the common areas.',
  description: [
    'The Green Heights is an upcoming apartment building on Rajagiriya Road, Rajagiriya, by MC Universal Limited, a fully owned subsidiary of Millennium Housing Developers PLC (a Nawaloka Holdings company). The developer also calls it "The Green Heights at 504 Rajagiriya".',
    'It will have only 88 apartments. The developer says it stands on high ground in a quiet part of Rajagiriya, with views of the city, the sea, the hills and, on a clear day, Adam\'s Peak.',
    'Common areas run on a solar PV net-metering system and a rainwater harvesting system. The developer lists a swimming pool, a gym and air conditioning. Its drawings show apartments with a maid\'s room and balconies, but no sizes are published yet.',
    'It is close to the city, the Katunayake Expressway, Sri Jayewardenepura Kotte, and schools, hospitals and banks, according to the developer. Contact the sales team about prices, unit types and the launch date.',
  ].join('\n\n'),
  highlights: ['Only 88 apartments', 'Solar PV and rainwater harvesting for common areas', 'Swimming pool and gym', 'High-ground views, Adam\'s Peak on a clear day (developer)'],
  amenities: [{ name: 'Pool', description: 'Swimming pool' }, { name: 'Gym', description: 'Gym' }],
  unitFeatures: [
    { key: 'utilities', label: 'Utilities', items: [{ field_other: 'Solar Power', value_other: 'Solar PV net-metering system for the common areas' }, { field_other: 'Water', value_other: 'Rainwater harvesting system for the common areas' }] },
    { key_other: 'Apartment Features', label: 'Apartment Features', items: [{ field_other: 'Air Conditioning', value_other: 'Air conditioning' }] },
  ],
  heroImage: gallery[0].image, gallery, blockPlanImages,
  socialLinks: { whatsapp: 'https://wa.me/94742020180' },
  contact: { name: 'Millennium Housing Developers PLC', email: 'info@mhdplc.com', phone: '+94 11 2 916 916', address: 'No 66/9B, Green Path, Colombo 07', hours: 'Mon-Fri 8 am - 5 pm' },
  sourceUrl: PAGE,
  referenceLinks: [{ label: 'Developer project page', url: PAGE, note: 'Read 2026-12-31: Upcoming, 88 units.' }],
}
if (nb) { data.neighborhood = nb.id; data.neighborhoodSlug = nb.slug }
const created: any = await payload.create({ collection: 'projects', data: data as never, overrideAccess: true })
console.log('created LIVE', created.id)
process.exit(0)
