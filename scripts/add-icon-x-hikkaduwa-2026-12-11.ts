/* eslint-disable @typescript-eslint/no-explicit-any -- one-off import script */
// Owner request 2026-12-11: "create icon x Icon X Hikkaduwa" + the developer page
// https://odiliyahomes.lk/icon/project-details/discover-icon-x-hikkaduwa/ + "publish it" + "theres video make sure you add them also"
// + a Facebook video link. Odiliya Homes (developer 35) is already on the site; ICON X Hikkaduwa was not.
// Every figure is from the developer's page, read 2026-12-11. The page gives NO unit types, sizes or floor plan drawings ("To be confirmed"),
// so no floor plan rows are made up; a to-do asks for them. The 20 renders on the page are the gallery. The page itself carries no video;
// the one video is the Facebook reel the owner sent (a Kassa page post, embedded through Facebook's player).
// Idempotent: skipped when the slug exists. Dry run by default.
//   ICX_DIR=<folder with the 20 downloaded renders 01.jpg..20.jpg> NODE_ENV=production npx tsx scripts/add-icon-x-hikkaduwa-2026-12-11.ts [--apply]
import fs from 'node:fs'
import path from 'node:path'
import { config as loadEnv } from 'dotenv'
loadEnv({ path: path.join(process.cwd(), '.env.local') })
const apply = process.argv.includes('--apply')
const dir = process.env.ICX_DIR ?? ''
if (!dir) throw new Error('Set ICX_DIR')
const cfg = ((await import('../payload.config')) as any).default
const { getPayload } = await import('payload')
const sharp = (await import('sharp')).default
const { mirrorToR2 } = await import('../src/lib/listing-import/mirror')
const SO = (await import('../src/collections/shared-fields')) as any
const payload = await getPayload({ config: cfg })
const find = async (collection: string, slug: string) =>
  ((await payload.find({ collection: collection as never, where: { slug: { equals: slug } }, limit: 1, overrideAccess: true, depth: 0 })).docs[0] as any) ?? null
const kebab = (x: string) => x.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')

const SLUG = 'icon-x-hikkaduwa'
const PAGE = 'https://odiliyahomes.lk/icon/project-details/discover-icon-x-hikkaduwa/'
const FB = 'https://www.facebook.com/reel/1641480893767364/'
const IMAGES: [string, string][] = [
  ['01.jpg', 'Aerial view of ICON X on the Hikkaduwa coast'], ['02.jpg', 'X-shaped tower and entrance'], ['03.jpg', 'Approach road to ICON X'],
  ['04.jpg', 'Aerial view along the coast road'], ['05.jpg', 'ICON X seen from the sea'], ['06.jpg', 'Sunset over the ocean from the tower'],
  ['08.jpg', 'ICON X at dusk'], ['09.jpg', 'ICON X from the beach at sunset'], ['10.jpg', 'Infinity pool above the ocean'],
  ['07.jpg', 'Gymnasium'], ['11.jpg', 'Reception lobby'], ['12.jpg', 'Restaurant'], ['13.jpg', 'Rooftop retreat'],
  ['14.jpg', 'Studio apartment, living and bed area'], ['15.jpg', 'Studio apartment, bed and kitchenette'], ['20.jpg', 'Type D apartment, living room'],
  ['18.jpg', 'Type D apartment, dining area'], ['19.jpg', 'Type D apartment, pantry'], ['17.jpg', 'Type D apartment, bedroom'], ['16.jpg', 'Type D apartment, bathroom'],
]
for (const [f] of IMAGES) if (!fs.existsSync(path.join(dir, f))) throw new Error('missing ' + f)

const dev = await find('developers', 'odiliya-homes')
if (!dev) throw new Error('developer odiliya-homes not found')
if (await find('projects', SLUG)) { console.log('exists, skipped:', SLUG); process.exit(0) }
const nb = await find('neighborhoods', 'hikkaduwa')
const amen = (names: [string, string?][]) => names.map(([name, description]) => { if (!(SO.AMENITY_NAME_OPTIONS as string[]).includes(name)) throw new Error('amenity not allowed: ' + name); return { name, ...(description ? { description } : {}) } })
console.log(`${SLUG}: ${IMAGES.length} images, developer ${dev.id} ${dev.name}, neighbourhood ${nb?.slug ?? 'NONE'}, price 33000000`)
if (!apply) { console.log('DRY RUN'); process.exit(0) }

const gallery: any[] = []
for (const [file, label] of IMAGES) {
  const buf = await sharp(path.join(dir, file)).resize({ width: 2400, withoutEnlargement: true }).jpeg({ quality: 86 }).toBuffer()
  gallery.push({ label, image: await mirrorToR2(`projects/${SLUG}/gallery/${SLUG}_${kebab(label)}.jpg`, buf, 'image/jpeg') })
}
const data: Record<string, any> = {
  slug: SLUG, name: 'ICON X Hikkaduwa', developer: dev.id, isPublished: true, type: 'Apartments', status: 'Now Selling',
  location: 'Hikkaduwa, Galle District (oceanfront)', district: 'Galle', province: 'Southern', city: 'Hikkaduwa',
  coordinates: { lat: 6.1524722, lng: 80.09649999999999 },
  floors: 18, units: 78, bedrooms: 'Studio-2',
  startingPriceLkr: 33000000, priceRange: 'From LKR 33 million',
  paymentPlanBadge: 'Interest-Free Installments',
  paymentPlanItems: ['60-month interest-free payment plan (advertised; confirm the terms with the sales team)', 'Early-bird benefits advertised (confirm with the sales team)'],
  incentives: ['20 free nights across the ICON Hotel Chain (subject to the developer\'s promotional terms)'],
  rentalIncome: 'The developer says: potential monthly income starting from LKR 350,000 upwards, as advertised. Not a guaranteed return: actual income depends on occupancy, operating expenses, management arrangements and market conditions.',
  marketingBadges: ['Hotel Management Option'], locationBadges: ['Beachfront', 'Ocean View'],
  summary: 'An 18-storey X-shaped oceanfront development in Hikkaduwa with 78 fully furnished hotel-style apartments in seven types, from LKR 33 million, with a 60-month interest-free payment plan.',
  description: 'ICON X Hikkaduwa by Odiliya is an oceanfront residential development on the coast at Hikkaduwa, introducing the ICON brand\'s approach to luxury apartment living and vacation investment. The 18-storey building has 78 fully furnished homes in seven apartment types and is promoted as Sri Lanka\'s first and longest cantilevered X-shaped apartment development. Apartments have contemporary bedrooms and bathrooms, living and dining areas, stylish furniture and large windows facing the ocean. Facilities include an infinity swimming pool, a rooftop retreat, a reception lobby, a cafe, a restaurant, a gymnasium, a game room and a kids\' play area. The project is presented as a vacation investment that combines apartment ownership with hospitality services by experienced hotel staff, daily income tracking through the ICON mobile application, 20 free nights across the ICON Hotel Chain and a 60-month interest-free payment plan, from LKR 33 million. The developer says potential monthly income starts from LKR 350,000 upwards; this is advertised, not guaranteed. The project is open to foreign buyers, subject to Sri Lankan ownership rules. Contact the sales team for current availability, pricing and payment schedules.',
  highlights: ['18 floors, 78 homes in seven fully furnished apartment types', 'Sri Lanka\'s first and longest cantilevered X-shaped apartment development, as promoted', 'Oceanfront in Hikkaduwa with ocean-facing apartments', 'From LKR 33 million with a 60-month interest-free payment plan', 'Infinity pool, rooftop retreat, restaurant and gymnasium', 'Hotel-style management, daily income tracking in the ICON app and 20 free nights across the ICON Hotel Chain'],
  amenities: amen([['Infinity Pool'], ['Rooftop', 'Rooftop retreat'], ['Reception & Lobby'], ['Cafe'], ['Restaurant'], ['Gym'], ['Games Room'], ["Children's Area", "Kids' play area"]]),
  unitFeatures: [{ key_other: 'Finishes', label: 'Finishes', items: [{ field_other: 'Fully Furnished', value_other: 'Fully furnished apartments' }] }],
  heroImage: gallery[0].image, gallery,
  videos: [{ label: 'Introducing ICON X Hikkaduwa (Facebook video)', embedUrl: `https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(FB)}&show_text=false` }],
  socialLinks: { whatsapp: 'https://wa.me/94706669899' },
  contact: { email: 'info@odiliyahomes.lk', phone: '+94 70 666 9899', address: 'Odiliya Homes, No 29, Negombo Road, Wattala, Sri Lanka 11300' },
  sourceUrl: PAGE,
  referenceLinks: [{ label: 'Developer project page', url: PAGE, note: 'Read 2026-12-11. Unit types, sizes and floor plans were "To be confirmed" on the page.' }, { label: 'Facebook video (Kassa)', url: FB, note: 'Sent by the owner 2026-12-11. Embedded through the Facebook player; check it plays on the live page.' }],
}
if (nb) { data.neighborhood = nb.id; data.neighborhoodSlug = nb.slug }
const created: any = await payload.create({ collection: 'projects', data: data as never, overrideAccess: true })
await payload.create({ collection: 'listing-todos', overrideAccess: true, data: { title: 'ICON X Hikkaduwa: floor plans and details missing on the developer page', listingType: 'project', project: created.id, notes: 'The developer page lists seven apartment types but gives no unit types, sizes or floor plan drawings ("To be confirmed"), and says "Property Advisor: To be confirmed". No floor plan rows were made up. Ask Odiliya for the seven plans (sizes, bedrooms, prices), the completion date and the construction stage, then add every plan. Also confirm: the contact email (the page hides it, info@odiliyahomes.lk is the developer email used on ICON V Talpe), that "Hotel Management Option" is the right badge, and that the Facebook video (a Kassa post) plays on the live page. Renders show a Studio and a Type D (unit 07) only.', sourceLinks: `${PAGE}\n${FB}` } as never })
console.log('created', created.id, 'published', created.isPublished, '| gallery', created.gallery?.length, '| videos', created.videos?.length, '| amenities', created.amenities?.length, '| neighbourhood', created.neighborhoodSlug)
console.log('APPLIED')
process.exit(0)
