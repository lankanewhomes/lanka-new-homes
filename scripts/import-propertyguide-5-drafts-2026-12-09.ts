/* eslint-disable @typescript-eslint/no-explicit-any -- one-off import script */
// Owner, 2026-12-09: "create 5 listings, I'll check it, then I approve, then you make it live" from the PropertyGuide PDF ("PropertyGuide listings to do + drafts", Part 2).
// Whole developers only: Invoke Pvt Ltd (Araliya Breeze, Araliya Terrace), Access Residencies (Aquaria, Zion), Excello (Sea Esta by Excello).
// UNPUBLISHED drafts. Every fact below was read on the PropertyGuide page of each project on 2026-12-09 (neither Invoke nor Access links its own site; excello.lk has no Sea Esta page).
// No developer price is published: "Contact for pricing" (price 0); PropertyGuide's price ranges are in the to-do only. Badges: Move-In Now for projects PropertyGuide lists as Ready,
// plus a location badge only where the page says it (Aquaria: waterfront; Sea Esta: gated community). Parking goes to the facts row, building items to Key Features, shared facilities to Amenities.
// Idempotent: a slug that exists is skipped. Dry run by default.   NODE_ENV=production npx tsx scripts/import-propertyguide-5-drafts-2026-12-09.ts [--apply]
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
const find = async (collection: string, slug: string) => ((await payload.find({ collection: collection as never, where: { slug: { equals: slug } }, limit: 1, overrideAccess: true, depth: 0 })).docs[0] as any) ?? null
const n1 = (v: string) => v.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()
const so = (o: Record<string, any>, name: string, opts: string[]) => { const v = o[name]; if (typeof v !== 'string' || !v) return; const hit = opts.find((x) => n1(x) === n1(v)); if (hit) { o[name] = hit; return } o[`${name}_other`] = v; delete o[name] }
const kebab = (x: string) => x.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')
const S3 = 'https://propertyguide-store.s3.ap-southeast-1.amazonaws.com/ikman/'
const fetchJpg = async (url: string) => { const res = await fetch(url); if (!res.ok) throw new Error(`${res.status} ${url}`); return sharp(Buffer.from(await res.arrayBuffer())).resize({ width: 2400, withoutEnlargement: true }).jpeg({ quality: 86 }).toBuffer() }
const amen = (list: [string, string?][]) => list.map(([name, description]) => { if (!(SO.AMENITY_NAME_OPTIONS as string[]).includes(name)) throw new Error('amenity not in vocabulary ' + name); return description ? { name, description } : { name } })
type KFRow = [string, string, string]
const CAT: Record<string, { key?: string; label: string }> = {
  Layout: { label: 'Layout & Space' }, Kitchen: { label: 'Kitchen' }, Bathrooms: { label: 'Bathrooms' }, Finishes: { label: 'Finishes' }, Comfort: { label: 'Comfort & Tech' },
  Safety: { key: 'safety-security', label: 'Safety & Security' }, Building: { key: 'building-services', label: 'Building Services' }, Utilities: { key: 'utilities', label: 'Utilities & Services' },
}
const kfGroups = (rows: KFRow[]) => { const groups: any[] = []; for (const [c, title, value] of rows) { const cat = CAT[c]; let g = groups.find((x) => x.label === cat.label); if (!g) { g = cat.key ? { key: cat.key, label: cat.label, items: [] } : { key: null, key_other: cat.label, label: cat.label, items: [] }; groups.push(g) } g.items.push({ field: null, field_other: title, value: null, value_other: value }) } return groups }
const PG = 'https://propertyguide.lk/en/new-projects/'
const NOTE = 'Read 2026-12-09 on PropertyGuide (third party).'

type Dev = { slug: string; name: string; logo?: string; description: string; website?: string; email?: string; phone?: string; address?: string }
const DEVS: Record<string, Dev> = {
  invoke: { slug: 'invoke-pvt-ltd', name: 'Invoke Pvt Ltd', logo: S3 + 'thumbnail_logo_white_22_ca00b661d1.png', description: 'Invoke (Pvt) Ltd is a Sri Lankan property development and marketing company. Its team is described as a core group of qualified property development and marketing specialists. Projects on LankaNewHomes: Araliya Breeze (Thalawathugoda) and Araliya Terrace (Nugegoda).' },
  access: { slug: 'access-residencies', name: 'Access Residencies', logo: S3 + 'thumbnail_Access_Residencies_07536b758b.jpeg', description: 'Access Residencies (Pvt) Ltd is a member of the Access Group of Companies and specialises in property development. Projects on LankaNewHomes: Aquaria (Colombo 5) and Zion (Thalawathugoda).' },
}
type Spec = { slug: string; name: string; dev: 'invoke' | 'access' | 'excello'; nb: string; city: string; location: string; type: string; status: 'Under Construction' | 'Completed'; ready: boolean; pgPath: string
  images: [string, string][]; amenities: [string, string?][]; kf: KFRow[]; parking: string; units?: number; floors?: number; floorArea: string; bedrooms?: string; locationBadges?: string[]
  summary: string; description: string; highlights: string[]; todo: string; contact?: any }
const SPECS: Spec[] = [
  { slug: 'araliya-breeze-thalawathugoda', name: 'Araliya Breeze', dev: 'invoke', nb: 'thalawathugoda', city: 'Thalawathugoda', location: 'Thalawathugoda', type: 'Apartments', status: 'Under Construction', ready: false, pgPath: 'araliya-breeze-thalawathugoda',
    images: [['large_Araliya_Breeze_7b75bf3086.jpg', 'Araliya Breeze exterior'], ['medium_Araliya_Breeze_Living_Room_0ea7f6d3fc.jpg', 'Living room'], ['medium_Araliya_Breeze_Dining_bc3b1b8ae1.jpg', 'Dining'], ['medium_Araliya_Breeze_Terrace_fe6deba17e.jpg', 'Terrace'], ['medium_Araliya_Breeze_Pool_d0d7955c49.jpg', 'Pool']],
    amenities: [['Pool'], ['Gym'], ["Children's Area", 'Kids play area'], ['Rooftop', 'Rooftop recreation areas with a sky lounge'], ['BBQ Area', 'Gathering area with BBQ facilities']],
    kf: [['Utilities', 'Waste Management', 'Waste disposal'], ['Building', 'Power Backup', 'Available'], ['Safety', 'Security', 'Gated security'], ['Safety', 'CCTV', 'CCTV security'], ['Safety', 'Fire Safety', 'Fire detection and safety'], ['Comfort', 'Air Conditioning', 'Available'], ['Bathrooms', 'Hot Water System', 'Available']],
    parking: 'Parking space', units: 24, floors: 7, floorArea: '1,600 - 2,350 sq ft', bedrooms: '2-3',
    summary: 'Two- and three-bedroom apartments in Thalawathugoda, 16 km from central Colombo, with a pool, gym, kids play area and rooftop sky lounge.',
    description: 'Araliya Breeze is a seven-floor apartment complex in Thalawathugoda, about 16 km from central Colombo, with 24 apartments and a penthouse on the seventh floor. Each floor has four units, with a choice of two-bedroom and three-bedroom layouts of 1,600 to 2,350 sq ft.\n\nShared facilities include a swimming pool, gymnasium, kids play area and a rooftop with a sky lounge and a gathering area with BBQ facilities. Building features include air conditioning, hot water, fire detection and safety, a power backup, CCTV and gated security.',
    highlights: ['24 apartments and a penthouse across 7 floors', '2 and 3 bedrooms, 1,600 to 2,350 sq ft', 'Swimming pool, gym and rooftop sky lounge', '16 km from central Colombo'],
    todo: 'DRAFT from PropertyGuide only (the developer links no website of its own). To confirm with Invoke Pvt Ltd: price (PropertyGuide shows Rs 35m to 58m, not used), units still available, handover date, floor plans and bathroom counts per type (none published), street address, map pin, brochure, contact phone and email. Amenities, Key Features and the parking line are PropertyGuide\'s list, not the developer\'s. Badge: none added; no stated fact fits one (suggest asking the developer what to highlight).' },
  { slug: 'araliya-terrace-nugegoda', name: 'Araliya Terrace', dev: 'invoke', nb: 'nugegoda', city: 'Nugegoda', location: 'Nugegoda', type: 'Apartments', status: 'Completed', ready: true, pgPath: 'araliya-terrace-nugegoda',
    images: [['Araliya_Terrace_d00054e9b0.jpg', 'Araliya Terrace exterior'], ['medium_Araliya_Terrace_Living_Room_36ef3dbb2d.jpeg', 'Living room'], ['medium_Araliya_Terrace_TV_Room_f1dfd3b55c.jpeg', 'TV room'], ['medium_Araliya_Terrace_Pantry_6d0af79df2.jpeg', 'Pantry'], ['medium_Araliya_Terrace_Bathroom_f0c634cb00.jpeg', 'Bathroom']],
    amenities: [["Children's Area", 'Kids play area']],
    kf: [['Finishes', 'Main Door', 'Mahogany main door with sash and frame'], ['Finishes', 'Internal Doors', 'Plywood sash with powder-coated aluminium frames and tempered glass where needed'], ['Finishes', 'Flooring', '2\' x 2\' grade A porcelain tiles in the living, dining, pantry and bedrooms; non-slip rustic tiles in the lobby and balconies'], ['Comfort', 'Air Conditioning', 'Fully air-conditioned: one unit per bedroom and two for the living and dining area'], ['Comfort', 'Switches & Sockets', 'Orange brand or similar'], ['Bathrooms', 'Bathroom Fittings', 'Rocell fittings or equivalent'], ['Bathrooms', 'Hot Water System', 'Available'], ['Layout', 'Private Garden', 'Two select units have private gardens'], ['Building', 'Elevators', 'Available'], ['Building', 'Power Backup', 'Backup generator'], ['Safety', 'Security', '24-hour security'], ['Safety', 'CCTV', 'CCTV security'], ['Safety', 'Fire Safety', 'Fire detection and safety'], ['Utilities', 'Waste Management', 'Waste disposal']],
    parking: 'Dedicated parking', units: 9, floors: 5, floorArea: '1,612 - 2,000 sq ft', bedrooms: '3',
    summary: 'Eight three-bedroom apartments and a 2,000 sq ft penthouse in Nugegoda, ready to move in.',
    description: 'Araliya Terrace is a five-floor apartment building in Nugegoda with eight three-bedroom units and a penthouse of 2,000 sq ft on the fifth floor, in sizes from 1,612 to 2,000 sq ft. Two select units have private gardens.\n\nThe apartments are fully air-conditioned, with a mahogany main door, grade A porcelain floor tiles and Rocell or equivalent bathroom fittings. The building has an elevator, a backup generator, 24-hour security with CCTV, fire detection and dedicated parking.',
    highlights: ['8 three-bedroom units and a 2,000 sq ft penthouse', 'Fully air-conditioned', 'Two units with private gardens', 'Elevator, generator and 24-hour security'],
    todo: 'DRAFT from PropertyGuide only (no developer site). To confirm with Invoke Pvt Ltd: price (PropertyGuide shows Rs 32m to 49m, not used), units still available, floor plans and bathroom counts, address, map pin, brochure, contact phone and email. The doors, tiles and fittings text is from PropertyGuide\'s description. Badge: Move-In Now (PropertyGuide status Ready); confirm the building is complete.' },
  { slug: 'aquaria-colombo-05', name: 'Aquaria', dev: 'access', nb: 'colombo-05', city: 'Colombo 5', location: 'Kirimandala Mawatha, Colombo 5', type: 'Apartments', status: 'Completed', ready: true, pgPath: 'aquaria-colombo-5', locationBadges: ['Waterfront'],
    images: [['large_Aquaria_8b6a6dc4fe.jpg', 'Aquaria exterior'], ['medium_Aquaria_687847cd45.jpg', 'Aquaria'], ['medium_Aquaria_Swimming_Pool_55759454da.jpg', 'Swimming pool'], ['medium_Aquaria_Living_Room_b5541ea35a.jpg', 'Living room'], ['medium_Aquaria_Bedroom_5f8522bc39.jpg', 'Bedroom']],
    amenities: [['Pool', 'Rooftop swimming pool'], ['Gym'], ['Rooftop'], ['Function Room', 'Banquet hall']],
    kf: [['Utilities', 'Waste Management', 'Waste disposal'], ['Utilities', 'Sewerage', 'Waste water treatment plant'], ['Building', 'Elevators', 'Available'], ['Safety', 'Security', '24/7 security'], ['Safety', 'Fire Safety', 'Fire detection and safety'], ['Comfort', 'Air Conditioning', 'Air conditioning units'], ['Bathrooms', 'Hot Water System', 'Available'], ['Finishes', 'Imported Tiles', 'Imported porcelain tiles'], ['Finishes', 'Imported Fittings', 'Imported light fittings']],
    parking: 'Parking space', units: 56, floorArea: '506 - 1,363 sq ft',
    summary: 'Waterfront apartments on Kirimandala Mawatha, Colombo 5, with a rooftop pool, gym and banquet hall. Ready to move in.',
    description: 'Aquaria is an apartment building of 56 apartments on a 45-perch land in Colombo 5, overlooking a waterfront along Kirimandala Mawatha. Apartments range from 506 to 1,363 sq ft.\n\nThe rooftop has a swimming pool, a gymnasium and a function area, and the building has a banquet hall, elevators, 24/7 security and fire detection and safety. Apartments have air conditioning, hot water and imported porcelain tiles and light fittings, and the project has a waste water treatment plant.',
    highlights: ['56 apartments on a 45-perch land', 'Overlooks a waterfront on Kirimandala Mawatha', 'Rooftop pool, gym and function area', '506 to 1,363 sq ft'],
    todo: 'DRAFT from PropertyGuide only (the developer links no website). To confirm with Access Residencies: price (PropertyGuide shows Rs 56m to 60m, not used), units still available, floor plans and bedroom / bathroom counts (none published; only resale classifieds show 2 and 3 bedrooms), the number of floors (PropertyGuide says both 13 and 8: not entered), street address, map pin, brochure, contact phone and email. The amenities list is PropertyGuide\'s (10 of 17 shown). Badges: Move-In Now (PropertyGuide status Ready) and Waterfront (the description says so); confirm both.' },
  { slug: 'zion-thalawathugoda', name: 'Zion', dev: 'access', nb: 'thalawathugoda', city: 'Thalawathugoda', location: 'Pannipitiya Main Road (Borella Road), Thalawathugoda', type: 'Apartments', status: 'Completed', ready: true, pgPath: 'zion-talawathugoda',
    images: [['large_Zion_Residencies_External_View_3250081d72.jpg', 'Zion exterior'], ['medium_Zion_Residencies_Living_Room_8b764ebde8.jpg', 'Living room'], ['medium_Zion_Residencies_Dining_Room_f09fe809a0.jpg', 'Dining room'], ['medium_Zion_Residencies_Bedroom_0b23c052b3.jpg', 'Bedroom'], ['medium_Zion_Residencies_Bathroom_bfc40fb3e4.jpg', 'Bathroom']],
    amenities: [['Pool'], ['Gym'], ['Rooftop'], ['EV Charging', 'Electric car charging infrastructure']],
    kf: [['Utilities', 'Waste Management', 'Waste disposal'], ['Utilities', 'Sewerage', 'Wastewater treatment plant'], ['Building', 'Elevators', 'Available'], ['Building', 'Power Backup', 'Available'], ['Safety', 'Security', '24/7 security'], ['Safety', 'CCTV', 'CCTV security'], ['Safety', 'Fire Safety', 'Fire detection and safety'], ['Comfort', 'Air Conditioning', 'Available'], ['Finishes', 'Imported Tiles', 'Imported porcelain tiles on the floors, bathrooms and pantry walls'], ['Finishes', 'Imported Fittings', 'Imported light fittings']],
    parking: 'Parking space', units: 63, floors: 11, floorArea: '763 - 1,456 sq ft', bedrooms: '1-3',
    summary: 'One-, two- and three-bedroom apartments facing the Pannipitiya Main Road in Thalawathugoda, with a rooftop pool and gym. Ready to move in.',
    description: 'Zion is an 11-floor apartment building of 63 apartments in Thalawathugoda town, facing the Pannipitiya Main Road (Borella Road), with Thalawathugoda Junction and the Austasia Sports & Leisure Club within walking distance and views of Diyawanna Lake. It is about a 20-minute drive to Colombo. Apartments are one-, two- and three-bedroom, from 763 to 1,456 sq ft.\n\nShared facilities include a swimming pool, gymnasium and rooftop, with electric car charging infrastructure. The building has elevators, a power backup, 24/7 security with CCTV, fire detection and safety, and a wastewater treatment plant.',
    highlights: ['63 apartments across 11 floors', '1, 2 and 3 bedrooms, 763 to 1,456 sq ft', 'Walking distance to Thalawathugoda Junction', 'Views of Diyawanna Lake'],
    todo: 'DRAFT from PropertyGuide only (the developer links no website). To confirm with Access Residencies: price (PropertyGuide shows Rs 27.8m to 35m, not used), units still available, floor plans and bedroom / bathroom counts per type (none published), exact address, map pin, brochure, contact phone and email. The amenities list is PropertyGuide\'s (10 of 17 shown). Badge: Move-In Now (PropertyGuide status Ready); confirm. No location badge: "Lake View" is not in the badge list.' },
  { slug: 'sea-esta-mount-lavinia', name: 'Sea Esta by Excello', dev: 'excello', nb: 'mount-lavinia', city: 'Mount Lavinia', location: 'Mount Lavinia', type: 'Villas', status: 'Completed', ready: true, pgPath: 'sea-estate-by-excello-mount-lavinia', locationBadges: ['Gated Community'],
    images: [['medium_Sea_Esta_By_Excello_dabc5d8e61.jpg', 'Sea Esta exterior'], ['medium_Sea_Esta_By_Excello_Entrance_e3de968770.jpg', 'Entrance'], ['medium_Sea_Esta_By_Excello_Dining_Room_e324bbf70a.jpg', 'Dining room'], ['medium_Sea_Esta_By_Excello_Garden_eb8a1bb412.jpg', 'Garden']],
    amenities: [['Gated Community', 'Luxury gated community by the beach'], ['Roof Terrace', 'Landscaped roof terraces']],
    kf: [['Layout', "Maid's Room", 'Separate servant room and bathroom'], ['Layout', 'Powder Room', 'Available'], ['Layout', 'Utility Room', 'Available'], ['Layout', 'Private Terrace', 'Landscaped roof terrace'], ['Kitchen', 'Imported Kitchen', 'Imported Italian kitchen'], ['Kitchen', 'Wet & Dry Kitchen', 'Separate wet and dry kitchens'], ['Finishes', 'Lighting', 'Recessed minimalist lights and fans, and pendant lights'], ['Comfort', 'Air Conditioning', 'Master bedrooms, upon request'], ['Bathrooms', 'Solar Hot Water', 'Solar water heater system'], ['Safety', 'Security', '24/7 security'], ['Safety', 'CCTV', 'CCTV security'], ['Safety', 'Automated Gate', 'Automated gate system for each villa'], ['Safety', 'Fire Safety', 'Fire detection and safety'], ['Building', 'Power Backup', 'Available'], ['Utilities', 'Waste Management', 'Waste disposal']],
    parking: 'Parking for two vehicles per villa', units: 16, floorArea: '2,771 - 3,173 sq ft', bedrooms: '3-4',
    summary: 'Sixteen luxury villas in a gated community by the beach in Mount Lavinia, three and four bedrooms, five floor plans. Ready to move in.',
    description: 'Sea Esta by Excello is a gated community of sixteen luxury villas in Mount Lavinia, by the beach, each on a six to seven perch land. There are five floor plans with three- and four-bedroom options, from 2,771 to 3,173 sq ft, with parking for two vehicles at each villa.\n\nVillas have imported Italian kitchens with separate wet and dry kitchens, a separate servant room and bathroom, a powder room, a utility room, landscaped roof terraces, recessed lights and pendant lights and a solar water heater system, with air conditioning for the master bedrooms upon request. Each villa has an automated gate and the community has 24/7 security with CCTV.',
    highlights: ['16 villas in a gated community by the beach', '3 and 4 bedrooms, 2,771 to 3,173 sq ft', 'Five floor plans, each villa on 6 to 7 perches', 'Imported Italian kitchens and landscaped roof terraces'],
    contact: { name: 'Excello', email: 'inquiry@excello.lk', phone: '+94770222000', address: 'No. 16, St. Rita\'s Road, Mount Lavinia' },
    todo: 'DRAFT from PropertyGuide only: excello.lk has no Sea Esta page (its project list shows 6 other projects). To confirm with Excello: that the project is still selling and how many villas remain (PropertyGuide shows Rs 52m to 70m, not used), the floor plans and bedroom / bathroom counts per plan (none published), street address, map pin, brochure. The contact is Excello\'s office phone and email from excello.lk. Badges: Move-In Now (PropertyGuide status Ready) and Gated Community (PropertyGuide: "luxury gated community"); confirm both.' },
]

const devRecord: Record<string, any> = {}
for (const [k, d] of Object.entries(DEVS)) {
  let rec = await find('developers', d.slug)
  console.log('developer', d.slug, rec ? `exists ${rec.id}` : apply ? 'creating' : 'would create')
  if (!rec && apply) {
    const logo = d.logo ? await mirrorToR2(`logos/developers/${d.slug}-logo.png`, await sharp(Buffer.from(await (await fetch(d.logo)).arrayBuffer())).png().toBuffer(), 'image/png') : undefined
    rec = await payload.create({ collection: 'developers', overrideAccess: true, data: { slug: d.slug, name: d.name, ...(logo ? { logo } : {}), description: d.description, referenceLinks: [{ label: 'PropertyGuide developer page', url: PG, note: NOTE }] } as never })
  }
  devRecord[k] = rec
}
devRecord.excello = await find('developers', 'excello-developers')
for (const s of SPECS) {
  if (await find('projects', s.slug)) { console.log('exists, skipped:', s.slug); continue }
  const dev = devRecord[s.dev]; const nb = await find('neighborhoods', s.nb)
  console.log(`${s.slug}: developer ${dev?.id ?? '(new)'} | neighbourhood ${nb?.slug ?? 'NONE'} | ${s.images.length} images | amenities ${s.amenities.length} | key features ${s.kf.length} | ${s.ready ? 'Move-In Now' : 'no badge'}${s.locationBadges ? ' + ' + s.locationBadges.join(',') : ''}`)
  if (!apply) continue
  const gallery: any[] = []
  for (const [file, label] of s.images) gallery.push({ label, image: await mirrorToR2(`projects/${s.slug}/gallery/${s.slug}_${kebab(label)}.jpg`, await fetchJpg(S3 + file), 'image/jpeg') })
  const data: Record<string, any> = {
    slug: s.slug, name: s.name, developer: dev.id, isPublished: false, type: s.type, status: s.status, ...(s.ready ? { constructionStatus: 'Ready to Move In', isMoveInNow: true } : {}),
    district: 'Colombo', province: 'Western', city: s.city, location: s.location, heroImage: gallery[0].image, gallery, floorPlans: [],
    startingPriceLkr: 0, units: s.units, ...(s.floors ? { floors: s.floors } : {}), floorAreaRange: s.floorArea, ...(s.bedrooms ? { bedrooms: s.bedrooms } : {}), parking: s.parking,
    summary: s.summary, description: s.description, highlights: s.highlights, amenities: amen(s.amenities), unitFeatures: kfGroups(s.kf),
    ...(s.locationBadges ? { locationBadges: s.locationBadges } : {}), ...(s.contact ? { contact: s.contact } : {}), sourceUrl: PG + s.pgPath,
    referenceLinks: [{ label: 'PropertyGuide project page', url: PG + s.pgPath, note: NOTE }],
  }
  if (nb) { data.neighborhood = nb.id; data.neighborhoodSlug = nb.slug }
  so(data, 'city', SO.CITY_OPTIONS)
  for (let attempt = 0; attempt < 6; attempt++) {
    try { const created: any = await payload.create({ collection: 'projects', data: data as never, overrideAccess: true }); await payload.create({ collection: 'listing-todos', overrideAccess: true, data: { title: `${s.name}: check before publishing`, listingType: 'project', project: created.id, notes: s.todo, sourceLinks: PG + s.pgPath } as never }); console.log('  created', created.id, 'published:', created.isPublished, '| gallery', created.gallery?.length, '| amenities', created.amenities?.length); break } catch (e: any) {
      const bad = [...new Set((e?.data?.errors ?? []).map((x: any) => String(x.path ?? '').split('.')[0]).filter(Boolean))] as string[]
      if (!bad.length) throw e
      console.log('  VALIDATION dropping', bad.join(','), JSON.stringify(e.data.errors).slice(0, 300)); for (const f of bad) delete data[f]
    }
  }
}
process.exit(0)
