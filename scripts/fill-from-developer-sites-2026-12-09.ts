/* eslint-disable @typescript-eslint/no-explicit-any -- one-off script */
// Owner, 2026-12-09: "check developers website for missing infos, check all of them". Facts below were read on each developer's OWN site on 2026-12-09
// (web-fetch reports; short wording kept). ADD-ONLY: amenities, Key Features groups, the Parking fact and a backend source link are only added when missing; nothing is
// replaced. Where the owner's rules apply: shared facilities -> Amenities (names from our list), building/unit items -> Key Features (titled boxes), Parking -> the
// facts row ("parking" field). No prices, no payment plans, nothing the page does not state. Floor plans are NOT touched here (drawings found, but most pages give no beds/baths/sq ft).
// Also: UDA 191-195 get the Parking fact and lose the Parking box in Key Features (owner: "parking can be in the facts section").
// Dry run by default.  NODE_ENV=production npx tsx scripts/fill-from-developer-sites-2026-12-09.ts [--apply]
import path from 'node:path'
import { config as loadEnv } from 'dotenv'
loadEnv({ path: path.join(process.cwd(), '.env.local') })
const apply = process.argv.includes('--apply')
const cfg = ((await import('../payload.config')) as any).default
const { getPayload } = await import('payload')
const SO = (await import('../src/collections/shared-fields')) as any
const payload = await getPayload({ config: cfg })
type KF = [string, string, string][] // [category, title, value]
type Spec = { amenities?: string[]; amenityNotes?: Record<string, string>; kf?: KF; parking?: string; url: string; label?: string }
const CAT: Record<string, { key?: string; label: string }> = {
  Layout: { label: 'Layout & Space' }, Kitchen: { label: 'Kitchen' }, Bathrooms: { label: 'Bathrooms' }, Finishes: { label: 'Finishes' }, Comfort: { label: 'Comfort & Tech' }, Views: { label: 'Views & Orientation' },
  Safety: { key: 'safety-security', label: 'Safety & Security' }, Building: { key: 'building-services', label: 'Building Services' }, Structure: { key: 'building-structure', label: 'Building & Structure' }, Sustain: { key: 'sustainability', label: 'Sustainability' },
}
const S: Record<string, Spec> = {
  'aathavan-apartments-dehiwala': { url: 'https://excello.lk/projects/aathavan-dehiwala-apartment', parking: 'Available', amenities: ['Outdoor Gym', 'Multifunctional Room'], amenityNotes: { 'Multifunctional Room': 'Community hall', 'Outdoor Gym': 'Outdoor exercise areas' }, kf: [['Layout', "Maid's Room", 'Selected three-bedroom apartments'], ['Kitchen', 'Separate Kitchen', 'Available'], ['Kitchen', 'Kitchen Balcony', 'Available'], ['Sustain', 'Rainwater Management', 'Rainwater-management provisions']] },
  'bayfonte-marina': { url: 'https://www.homelandsskyline.lk/apartment-project/bayfonte-marina-resort-apartment-for-sale-in-negombo', amenities: ['Spa', 'Kids Pool', 'Pool', 'Cafe', 'Gym', 'Restaurant', 'Bar', 'EV Charging', 'Yoga & Meditation Area', 'Jogging Track', 'Karaoke Room', 'Water Sports'], parking: 'A dedicated parking slot with every apartment' },
  'waterdale-residencies-colombo-07': { url: 'https://www.homelandsskyline.lk/apartment-project/waterdale-residencies-for-sale-in-colombo-7-border', parking: '1 to 2 parking slots, depending on the unit', amenities: ['Gym', 'Cafe', "Children's Area", 'EV Charging', 'BBQ Area', 'Jogging Track'], kf: [['Structure', 'Sub Structure', 'Pile foundation with RCC ground slab as suggested by the Structural Engineer'], ['Safety', 'Security', '24-hour security']] },
  'canterbury-crest': { url: 'https://www.homelandsskyline.lk/apartment-project/canterbury-crest-resort-apartments-piliyandala', parking: '1 parking slot for every apartment' },
  'greendale-retirement-cottages': { url: 'https://www.homelandsskyline.lk/housing-project/greendale-retirement-cottage-for-sale-in-athurugiriya', parking: '1 to 2 private parking spaces, depending on the unit' },
  'bungalow-ithiri': { url: 'https://www.maisonceylon.com/villas/off-plan-bungalow-sri-lanka', kf: [['Layout', 'Open Studio', 'Sleeping and living area in one open studio'], ['Layout', 'Private Terrace', 'Available'], ['Kitchen', 'Fitted Kitchenette', 'Available'], ['Bathrooms', 'Private Shower Room', 'Available'], ['Comfort', 'Air Conditioning', 'Available'], ['Bathrooms', 'Hot Water System', 'Available'], ['Finishes', 'Designer Furniture & Finishes', 'Included']] },
  'villa-samagi': { url: 'https://www.maisonceylon.com/villas/off-plan-3-bedroom-villa-sri-lanka', kf: [['Layout', 'Private Pool', 'Private pool with timber deck'], ['Layout', 'Private Garden', 'Landscaped tropical garden'], ['Kitchen', 'Fitted Kitchen', 'Fitted kitchen and appliances'], ['Comfort', 'Air Conditioning', 'Available'], ['Bathrooms', 'Hot Water System', 'Available'], ['Finishes', 'Fully Furnished', 'Designer furniture and full styling'], ['Finishes', 'Premium Finishes', 'Utility connections and premium finishes']] },
  'villa-senehasa': { url: 'https://www.maisonceylon.com/villas/off-plan-2-bedroom-villa-sri-lanka', kf: [['Layout', 'Private Pool', 'Private pool with timber deck'], ['Layout', 'Private Garden', 'Landscaped tropical garden'], ['Kitchen', 'Fitted Kitchen', 'Fitted kitchen and appliances'], ['Comfort', 'Air Conditioning', 'Available'], ['Bathrooms', 'Hot Water System', 'Available'], ['Finishes', 'Fully Furnished', 'Designer furniture and full styling'], ['Finishes', 'Premium Finishes', 'Utility connections and premium finishes']] },
  'skyhaus-colombo-07': { url: 'https://cpg.lk/projects/skyhaus/', parking: 'Three levels of underground parking, with valet', amenities: ['Rooftop Infinity Pool', 'Gym', 'Pickleball Court', 'Concierge', 'Valet Service', 'Sauna', 'Steam Room', 'Bar'] },
  'mantra-kandy': { url: 'https://cpg.lk/projects/mantra/', amenities: ['Butler Service', 'Golf Cart Access', 'Spa', 'Ayurveda & Wellness', 'Steam Room', 'Sauna', 'Gym', 'Pickleball Court', 'Restaurant', 'Bar', 'Yoga & Meditation Area'] },
  'yolo-kiribathgoda': { url: 'https://www.primelands.lk/apartment/yolo-kiribathgoda/en', amenities: ['Clubhouse', 'Pool', 'Bar', 'Games Room', 'Karaoke Room', 'Mini Mart', 'Laundry Service', 'Lounge'], amenityNotes: { Lounge: 'Business lounge', Bar: 'Pool bar', 'Laundry Service': 'Coin-operated laundry facilities', Clubhouse: 'Sports club and state-of-the-art clubhouse' } },
  'prime-kadawatha': { url: 'https://www.primelands.lk/apartment/prime-kadawatha/en', amenities: ['Pool', 'Kids Pool', 'Gym', 'Multifunctional Room', 'Garden', 'Gated Community'], amenityNotes: { Garden: 'Sky garden', 'Multifunctional Room': 'Multi-function hall' } },
  'prime-villas-dalugama': { url: 'https://www.primelands.lk/house/prime-villas-dalugama/en', parking: '2 vehicle parking slots', amenities: ['Pool', "Children's Area", 'Pet Friendly', 'Garden'], amenityNotes: { Garden: 'Fully landscaped garden' }, kf: [['Bathrooms', 'Hot Water System', 'Available'], ['Layout', 'Private Garden', 'Fully landscaped garden'], ['Safety', 'Security', '24x7 security']] },
  'elemint-suites-gampaha': { url: 'https://www.primelands.lk/house/ELEMINT-SUITES-GAMPAHA/en', amenities: ['Outdoor Gym', 'Jogging Track', "Children's Area"], amenityNotes: { 'Outdoor Gym': 'Open-air gym' } },
  'cest-la-vie': { url: 'https://www.primelands.lk/house/CEST-LA-VIE-THALAWATHUGODA/en', amenities: ['Pool', 'Kids Pool', 'Clubhouse', 'Badminton Court', "Children's Area", 'Roof Terrace', 'BBQ Area', 'Gym'], amenityNotes: { Clubhouse: 'The Club Lounge', Pool: 'Pool area with a sky drip', 'Roof Terrace': 'Rooftop terrace with a BBQ area' }, kf: [['Safety', 'CCTV', '24/7 CCTV surveillance across the property'], ['Safety', 'Security', 'Two security checkpoints'], ['Safety', 'Perimeter Wall', '8ft parapet walls with barbed wire fencing']] },
  'luxury-apartments-icon-v-talpe': { url: 'https://www.odiliyahomes.lk/residence/apartments/project-details/luxury-apartments-icon-v-talpe/', amenities: ['Infinity Pool', 'Gym', 'Restaurant', 'Lounge'], amenityNotes: { Lounge: 'Rooftop lounge' }, kf: [['Safety', 'Security', '24/7 security'], ['Finishes', 'Fully Furnished', 'Fully furnished interiors']] },
  'ultima-kadawatha': { url: 'https://www.odiliyahomes.lk/residence/residencies/project-details/ultima-kadawatha/', amenities: ['Pool', 'Outdoor Gym', 'Clubhouse', "Children's Area"], amenityNotes: { 'Outdoor Gym': 'Open gym', Clubhouse: 'Clubhouse and play area' }, kf: [['Views', 'Paddy Field View', 'Scenic paddy field views'], ['Safety', 'Security', '24-hour security']] },
  'platinum-10-negombo': { url: 'https://www.odiliyahomes.lk/residence/residencies/project-details/platinum-10-negombo/', parking: 'Secure parking', kf: [['Layout', 'Private Leisure Wing', 'Available'], ['Layout', 'Private Pool', 'Available'], ['Layout', 'Private Gym', 'Available'], ['Layout', 'Landscaped Grounds', 'Available'], ['Finishes', 'Fully Furnished', 'Fully furnished interiors']] },
  'ocean-breeze-residencies-hikkaduwa': { url: 'https://www.globalhousing.lk/projects/ocean-breeze-residencies-hikkaduwa', parking: 'Indoor parking', amenities: ['Pool', 'Gym', 'Reception & Lobby', 'Restaurant', 'Bar', 'Cafe', 'Function Room', 'Spa'], amenityNotes: { 'Function Room': 'Banquet hall', Pool: 'Beachfront swimming pool', Spa: 'Spa lounge', Cafe: 'Coffee shop' } },
  'lakefront-residencies': { url: 'https://www.globalhousing.lk/projects/lakefront-residencies', parking: 'Parking space', amenities: ['Pool', 'Gym', 'Reception & Lobby', 'Restaurant', 'Function Room', 'Garden', 'Lake View'], amenityNotes: { 'Function Room': 'Banquet hall', Pool: 'Heated pool', Garden: 'Landscaped gardens' }, kf: [['Safety', 'Security', '24/7 security'], ['Building', 'Elevators', 'Available'], ['Building', 'Power Backup', 'Standby generator']] },
  'park-road-colombo05': { url: 'https://www.globalhousing.lk/projects/park-road-colombo05', parking: 'Secure indoor parking', amenities: ['Pool', 'Gym', 'Reception & Lobby', 'Roof Terrace'], amenityNotes: { Pool: 'Rooftop pool', 'Reception & Lobby': 'Visitor lobby and reception' }, kf: [['Safety', 'Security', '24/7 security'], ['Building', 'Elevators', 'Passenger lifts'], ['Building', 'Power Backup', 'Backup power for common areas']] },
  'viman-ja-ela-apartments': { url: 'https://www.johnkeellsproperties.com/properties/newly-launched/viman-ja-ela-apartments', amenities: ['Gym', 'Ambalama Gathering Space', "Children's Area", 'Pool', 'Walking Track', 'EV Charging', 'Garden'], amenityNotes: { Garden: 'Lush landscaped areas', 'Ambalama Gathering Space': 'Ambalama outdoor spaces' } },
  'lake-road-battaramulla': { url: 'https://groundworthgroup.com/villas/lake-road-battaramulla/', parking: 'Garage for 2 vehicles' },
}
const UDA_PARKING: Record<number, string> = { 191: 'Dedicated parking area', 192: 'Dedicated parking area', 193: 'Dedicated parking area', 194: 'Dedicated parking area', 195: 'Common parking facility' }
const strip = ({ id: _id, ...r }: any) => r
const noParking = (v: any) => !v || v === '-' || !String(v).trim()
// 1. developer-site facts
for (const [slug, s] of Object.entries(S)) {
  const r: any = await payload.find({ collection: 'projects', where: { slug: { equals: slug } }, depth: 0, limit: 1, overrideAccess: true })
  const p = r.docs[0]
  if (!p) { console.log('SKIP (no such listing)', slug); continue }
  const data: Record<string, any> = {}; const log: string[] = []
  if (s.amenities?.length) {
    const have = (p.amenities ?? []).map(strip)
    const add = s.amenities.filter((n) => !have.some((a: any) => a.name === n))
    for (const n of add) if (!(SO.AMENITY_NAME_OPTIONS as string[]).includes(n)) throw new Error('amenity not in vocabulary ' + n)
    if (add.length) { data.amenities = [...have, ...add.map((name) => ({ name, ...(s.amenityNotes?.[name] ? { description: s.amenityNotes[name] } : {}) }))]; log.push('amenities +' + add.join(', ')) }
  }
  if (s.kf?.length) {
    const groups = (p.unitFeatures ?? []).map((g: any) => ({ ...strip(g), items: (g.items ?? []).map(strip) }))
    let n = 0
    for (const [c, title, value] of s.kf) {
      const cat = CAT[c]; let g = groups.find((x: any) => (cat.key && x.key === cat.key) || x.label === cat.label || x.key_other === cat.label)
      if (!g) { g = cat.key ? { key: cat.key, label: cat.label, items: [] } : { key: null, key_other: cat.label, label: cat.label, items: [] }; groups.push(g) }
      if (!g.items.some((i: any) => (i.field_other ?? i.field) === title)) { g.items.push({ field: null, field_other: title, value: null, value_other: value }); n++ }
    }
    if (n) { data.unitFeatures = groups; log.push('key features +' + n) }
  }
  if (s.parking && noParking(p.parking)) { data.parking = s.parking; log.push('parking fact') }
  const links = (p.referenceLinks ?? []).map(strip)
  if (!links.some((l: any) => l.url === s.url)) { links.push({ label: s.label ?? 'Developer site page', url: s.url, note: 'Read 2026-12-09 for amenities / key features / parking' }); data.referenceLinks = links; log.push('source link') }
  console.log(p.id, slug, '|', log.join(' | ') || 'nothing to add')
  if (apply && Object.keys(data).length) await payload.update({ collection: 'projects', id: p.id, data: data as never, overrideAccess: true })
}
// 2. UDA parking fact; Parking box leaves Key Features
for (const [idStr, parking] of Object.entries(UDA_PARKING)) {
  const id = Number(idStr)
  const p: any = await payload.findByID({ collection: 'projects', id, depth: 0, overrideAccess: true })
  const data: Record<string, any> = {}
  if (noParking(p.parking)) data.parking = parking
  const groups = (p.unitFeatures ?? []).map((g: any) => ({ ...strip(g), items: (g.items ?? []).filter((i: any) => (i.field_other ?? i.field) !== 'Parking').map(strip) })).filter((g: any) => g.items.length)
  if (groups.reduce((n: number, g: any) => n + g.items.length, 0) !== (p.unitFeatures ?? []).reduce((n: number, g: any) => n + (g.items?.length ?? 0), 0)) data.unitFeatures = groups
  console.log(id, p.slug, '| UDA parking fact:', data.parking ?? '(kept)', '| Parking box removed:', Boolean(data.unitFeatures))
  if (apply && Object.keys(data).length) await payload.update({ collection: 'projects', id, data: data as never, overrideAccess: true })
}
process.exit(0)
