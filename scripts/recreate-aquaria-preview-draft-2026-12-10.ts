/* eslint-disable @typescript-eslint/no-explicit-any -- one-off script */
// Owner, 2026-12-10: "show me Aquaria by Access ... need a preview link". Aquaria is SOLD OUT on the developer's own site (all unit types A to G tagged SOLD), so it is
// rebuilt ONLY as a hidden, unpublished draft for the owner to look at (never to publish: rule "never add sold-out listings"). All data is from https://accessresidencies.com/?page_id=4588
// (read 2026-12-09/10); nothing from PropertyGuide. Plans are marked Sold Out; only Type A's drawing was read, so only Type A has one. No contact (the site shows placeholders).
// Dry run by default.   NODE_ENV=production npx tsx scripts/recreate-aquaria-preview-draft-2026-12-10.ts [--apply]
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
const slug = 'aquaria-colombo-05'
if ((await payload.find({ collection: 'projects', where: { slug: { equals: slug } }, limit: 1, depth: 0, overrideAccess: true })).docs[0]) { console.log('already exists'); process.exit(0) }
const dev: any = (await payload.find({ collection: 'developers', where: { slug: { equals: 'access-residencies' } }, limit: 1, depth: 0, overrideAccess: true })).docs[0]
const nb: any = (await payload.find({ collection: 'neighborhoods', where: { slug: { equals: 'colombo-05' } }, limit: 1, depth: 0, overrideAccess: true })).docs[0]
const row = (field_other: string, value_other: string) => ({ field: null, field_other, value: null, value_other })
const grp = (label: string, key: string | null, rows: [string, string][]) => ({ key, ...(key ? {} : { key_other: label }), label, items: rows.map(([a, b]) => row(a, b)) })
const unitFeatures = [
  grp('Finishes', null, [['Flooring', 'Imported porcelain tiles for floors, toilets and pantry walls'], ['Lighting', 'Imported light fittings'], ['Doors', 'Mahogany timber doors'], ['Windows', 'Powder-coated aluminium windows']]),
  grp('Kitchen', null, [['Pantry', 'Mahogany pantry unit with granite top'], ['Cooker', 'Cooker, cooker hood and hob'], ['Washing Machine', 'Provision for a washing machine']]),
  grp('Bathrooms', null, [['Sanitary Ware', 'Duravit'], ['Taps & Fittings', 'Hansgrohe'], ['Hot Water System', 'Hot water geyser in the toilets']]),
  grp('Comfort & Tech', null, [['Air Conditioning', 'Units in the bedrooms and the living and dining area'], ['Ceiling Fans', 'KDK fans'], ['Intercom', 'Intercom to the ground-floor reception'], ['Separate Electricity Meter', 'Available'], ['Separate Water Meter', 'Available']]),
  grp('Layout & Space', null, [['Balcony', 'Private balconies in all apartments']]),
  grp('Utilities & Services', 'utilities', [['Gas', 'Central gas system'], ['Sewerage', 'Waste water treatment plant; the treated water is used for the green zones and for washing vehicles'], ['Waste Management', 'Garbage storage area']]),
  grp('Building Services', 'building-services', [['Elevators', 'Two Sigma high-speed lifts, 16 passengers each'], ['Power Backup', 'Standby generator']]),
  grp('Safety & Security', 'safety-security', [['Security', '24-hour security'], ['CCTV', 'CCTV'], ['Fire Safety', 'Fire protection system']]),
]
const amenityDefs: [string, string?][] = [['Pool', 'Rooftop swimming pool'], ['Gym'], ['Function Room', 'Function area'], ['Garden', 'Green zones'], ['Reception & Lobby', 'Ground-floor visitors lobby and reception'], ['EV Charging', 'Individual EV charging point at each allocated car park']]
for (const [n] of amenityDefs) if (!(SO.AMENITY_NAME_OPTIONS as string[]).includes(n)) throw new Error('amenity not in vocabulary ' + n)
const TYPES: [string, number][] = [['Type A', 1183], ['Type B', 484], ['Type C', 456], ['Type D', 1124.5], ['Type E', 900], ['Type F', 688.6], ['Type G', 945]]
console.log('Aquaria draft:', dev ? 'developer ' + dev.id : 'NO developer', '| neighbourhood', nb?.slug, '| plans', TYPES.length)
if (apply) {
  const gallery: any[] = []
  for (const [f, label] of [['2021/01/imgpsh_fullsize-00.png', 'Aquaria exterior'], ['2020/02/img3.jpg', 'Aquaria'], ['2020/02/img2.jpg', 'Aquaria view']]) gallery.push({ label, image: await mirrorToR2(`projects/${slug}/gallery/${slug}_${kebab(label)}.jpg`, await img(W + f), 'image/jpeg') })
  const typeA = await mirrorToR2(`projects/${slug}/floor-plans/${slug}_type-a.jpg`, await img(W + '2020/02/Type-A-Floor-Plan-1024x1024.jpg'), 'image/jpeg')
  const map = await mirrorToR2(`projects/${slug}/road-map/${slug}_location-map.jpg`, await img(W + '2021/01/Site-Location-Map-768x768.jpg'), 'image/jpeg')
  const data: Record<string, any> = {
    slug, name: 'Aquaria', developer: dev.id, isPublished: false, type: 'Apartments', status: 'Completed', district: 'Colombo', province: 'Western', city: 'Colombo 5', location: 'No. 160/20, Kirimandala Mawatha, Colombo 5',
    ...(nb ? { neighborhood: nb.id, neighborhoodSlug: nb.slug } : {}), heroImage: gallery[0].image, gallery, startingPriceLkr: 0, floorAreaRange: '456 - 1,183 sq ft', parking: 'Allocated car parks in the basement and ground floor', locationBadges: ['Waterfront'],
    floorPlans: TYPES.map(([n, sqft]) => ({ planName: n, bedrooms: 0, bathrooms: 0, floorAreaSqFt: sqft, startingPriceLkr: 0, availability: 'Sold Out', ...(n === 'Type A' ? { image: typeA } : {}) })),
    roadMapImages: [{ label: 'Location map', image: map }],
    summary: 'Waterfront apartments on Kirimandala Mawatha, Colombo 5, with a roof-top pool, gym and function area. All unit types are sold.',
    description: 'Aquaria by Access Residencies stands at No. 160/20, Kirimandala Mawatha, Colombo 5, on a waterfront about 750 m from Elvitigala Mawatha / Narahenpita Road and 650 m from Nawala / Rajagiriya Road, within walking distance of Ninewells, Asiri Surgical and Oasis hospitals.\n\nThe seven unit types, A to G, range from 456 to 1,183 sq ft and are all marked sold on the developer\'s site. Apartments have imported porcelain tiles, air conditioning, Duravit sanitary ware and Hansgrohe taps, and private balconies. The building has a roof-top swimming pool, gym and function area, two high-speed lifts, a standby generator, 24-hour security with CCTV, a fire protection system and a central gas system.',
    highlights: ['Waterfront on Kirimandala Mawatha, Colombo 5', 'Roof-top swimming pool, gym and function area', 'Unit types A to G, 456 to 1,183 sq ft', 'All unit types sold'],
    amenities: amenityDefs.map(([name, description]) => ({ name, ...(description ? { description } : {}) })), unitFeatures, sourceUrl: AR + '?page_id=4588',
    referenceLinks: [{ label: 'Access Residencies: Aquaria project page', url: AR + '?page_id=4588', note: 'Read 2026-12-10. Every unit type is tagged SOLD.' }],
  }
  const created: any = await payload.create({ collection: 'projects', data: data as never, overrideAccess: true })
  await payload.create({ collection: 'listing-todos', overrideAccess: true, data: { title: 'Aquaria: SOLD OUT, do not publish', listingType: 'project', project: created.id, notes: 'Recreated 2026-12-10 only so the owner can look at it. All unit types A to G are tagged SOLD on accessresidencies.com, so by the owner\'s rule (no sold-out listings) it must NOT be published. Only Type A\'s drawing was read.', sourceLinks: AR + '?page_id=4588' } as never })
  console.log('created', created.id, 'published:', created.isPublished)
}
process.exit(0)
