/* eslint-disable @typescript-eslint/no-explicit-any -- one-off import script */
// Owner, 2026-12-31: gave 19 completed Blue Ocean projects (blueoceangroup.lk/<page>/) — "also do these these are complted.
// but double check all of them and add it and push it" (same session as "make it live" for the Blue Ocean upcoming ones).
// Each page was read on 2026-12-31 (data in scripts/data/blue-ocean-completed-pages-2026-12-31.json). Every page says
// COMPLETED and Freehold; none says sold out, none gives prices or homes left, so: status Completed, "Contact for pricing".
// Facts only from those pages: address, floors, units, car park levels, facilities in the page highlights, specifications,
// nearby places with distances, gallery photos (not the landmark photos), typical floor layouts as block plans
// (they have no per-unit bedroom/bathroom/size figures, so no floor plans). Created LIVE. Existing slugs are skipped.
//   $env:NODE_ENV="production"; npx tsx scripts/add-blue-ocean-completed-2026-12-31.ts [--apply] [--only=a,b]
import path from 'node:path'
import fs from 'node:fs'
import { config as loadEnv } from 'dotenv'
loadEnv({ path: path.join(process.cwd(), '.env.local') })
const apply = process.argv.includes('--apply')
const onlyArg = process.argv.find((a) => a.startsWith('--only='))
const only = onlyArg ? onlyArg.slice(7).split(',') : null
const pages: Record<string, any> = JSON.parse(fs.readFileSync(path.join(process.cwd(), 'scripts/data/blue-ocean-completed-pages-2026-12-31.json'), 'utf8'))
const cfg = ((await import('../payload.config')) as any).default
const { getPayload } = await import('payload')
const sharp = (await import('sharp')).default
const { mirrorToR2 } = await import('../src/lib/listing-import/mirror')
const SO = (await import('../src/collections/shared-fields')) as any
const payload = await getPayload({ config: cfg })
const find = async (collection: string, slug: string) =>
  ((await payload.find({ collection: collection as never, where: { slug: { equals: slug } }, limit: 1, overrideAccess: true, depth: 0 })).docs[0] as any) ?? null
const kebab = (x: string) => x.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')
const num = (s: any) => (s == null ? null : Number(String(s).replace(/\D/g, '')) || null)
const WHATSAPP = 'https://wa.me/94777546546'
const BO_CONTACT = { email: 'info@blueocean.lk', phone: '+94 112 582 582', address: 'Blue Ocean Group, No. 9A, De Fonseka Place, Colombo 04' }

// page key -> [slug, name, neighbourhood, city]
const META: Record<string, [string, string, string, string]> = {
  'alfred-house-gardens-colombo-03': ['king-alfred-palace-colombo-03', 'King Alfred Palace', 'kollupitiya', 'Colombo 3'],
  'inner-flower-road-colombo-03': ['blue-ocean-inner-flower-road-colombo-03', 'Blue Ocean Inner Flower Road', 'kollupitiya', 'Colombo 3'],
  'galle-road-colombo-03': ['blue-ocean-galle-road-colombo-03', 'Blue Ocean Galle Road, Colombo 03', 'kollupitiya', 'Colombo 3'],
  'frankfurt-place-colombo-4': ['blue-ocean-frankfurt-place-colombo-04', 'Blue Ocean Frankfurt Place', 'bambalapitiya', 'Colombo 4'],
  'retreat-road-colombo-4': ['blue-ocean-retreat-road-colombo-04', 'Blue Ocean Retreat Road', 'bambalapitiya', 'Colombo 4'],
  'havelock-road-colombo-05': ['blue-ocean-havelock-road-colombo-05', 'Blue Ocean Havelock Road', 'colombo-05', 'Colombo 5'],
  'moors-road-colombo-06': ['blue-ocean-moors-road-colombo-06', "Blue Ocean Moor's Road", 'wellawatte', 'Colombo 6'],
  'boswell-place-colombo-06': ['blue-ocean-boswell-place-colombo-06', 'Blue Ocean Boswell Place', 'wellawatte', 'Colombo 6'],
  'gregorys-road-colombo-07': ['blue-ocean-gregorys-road-colombo-07', "Blue Ocean Gregory's Road", 'colombo-07', 'Colombo 7'],
  'de-alwis-place-dehiwala': ['blue-ocean-de-alwis-place-dehiwala', 'Blue Ocean De Alwis Place', 'dehiwala', 'Dehiwala'],
  'railway-avenue-nugegoda': ['blue-ocean-railway-avenue-nugegoda', 'Blue Ocean Railway Avenue', 'nugegoda', 'Nugegoda'],
  'barnes-avenuemount-lavinia': ['blue-ocean-barnes-avenue-mount-lavinia', 'Blue Ocean Barnes Avenue', 'mount-lavinia', 'Mount Lavinia'],
  'de-alwis-avenue-mount-lavinia': ['blue-ocean-de-alwis-avenue-mount-lavinia', 'Blue Ocean De Alwis Avenue', 'mount-lavinia', 'Mount Lavinia'],
  'lillian-avenue-mount-lavinia': ['blue-ocean-lillian-avenue-mount-lavinia', 'Blue Ocean Lillian Avenue', 'mount-lavinia', 'Mount Lavinia'],
  'beach-road-mount-lavinia': ['blue-ocean-beach-road-mount-lavinia', 'Blue Ocean Beach Road', 'mount-lavinia', 'Mount Lavinia'],
  'siripala-road-mount-lavinia': ['blue-ocean-siripala-road-mount-lavinia', 'Blue Ocean Siripala Road', 'mount-lavinia', 'Mount Lavinia'],
  'college-avenue-mount-lavinia': ['blue-ocean-college-avenue-mount-lavinia', 'Blue Ocean College Avenue', 'mount-lavinia', 'Mount Lavinia'],
  'templers-road-mount-lavinia': ['blue-ocean-templers-road-mount-lavinia', 'Blue Ocean Templers Road', 'mount-lavinia', 'Mount Lavinia'],
  'samudra-mawatha-mount-lavinia': ['blue-ocean-samudra-mawatha-mount-lavinia', 'Blue Ocean Samudra Mawatha', 'mount-lavinia', 'Mount Lavinia'],
}
const AMEN: [RegExp, string, string][] = [
  [/swimming pool/i, 'Pool', 'Swimming pool'], [/fitness|gym/i, 'Gym', 'Fitness center'], [/function (hall|area)/i, 'Function Room', 'Function hall'],
  [/barbecue|bbq/i, 'BBQ Area', 'Barbecue pavilion'], [/rooftop garden/i, 'Roof Terrace', 'Rooftop garden'], [/beachfront/i, 'Beachfront', 'Beachfront address'],
]
const distKm = (s: string) => { const m = s.match(/([\d.]+)\s*(km|m)\b/i); return m ? (m[2].toLowerCase() === 'km' ? Number(m[1]) : Number(m[1]) / 1000) : null }
const cat = (n: string) => (/school|college|vidyalaya|institute|campus|esoft|icbt|university|convent|sigma|bcas/i.test(n) ? 'School' : /hospital/i.test(n) ? 'Hospital' : /station/i.test(n) ? 'Transport' : /food city|keells|odel|liberty|super|cargills/i.test(n) ? 'Shopping' : /pizza|burger/i.test(n) ? 'Restaurant' : 'Landmark')
const KF_GROUP = (line: string): [string, string, string] => {
  if (/cctv|intercom|security/i.test(line)) return ['safety-security', 'Safety & Security', 'Security']
  if (/fire|wet riser/i.test(line)) return ['safety-security', 'Safety & Security', 'Fire Safety']
  if (/standby power|generator/i.test(line)) return ['building-services', 'Building Services', 'Standby Power']
  if (/elevator|lift/i.test(line)) return ['building-services', 'Building Services', 'Elevators']
  if (/electricity/i.test(line)) return ['utilities', 'Utilities', 'Electricity']
  if (/water supply/i.test(line)) return ['utilities', 'Utilities', 'Water']
  return ['', '', '']
}
const dev = await find('developers', 'blue-ocean-group')
if (!dev) throw new Error('developer blue-ocean-group not found')
for (const [key, pg] of Object.entries<any>(pages)) {
  const [slug, name, nbSlug, city] = META[key]
  if (only && !only.includes(slug)) continue
  if (await find('projects', slug)) { console.log('exists, skipped:', slug); continue }
  const nb = await find('neighborhoods', nbSlug)
  const url = `https://blueoceangroup.lk/${key}/`
  const floors = num(pg.floors), units = num(pg.units)
  const cp = num(pg.carpark) ?? num(((pg.overview ?? []).join(' ') + ' ' + (pg.highlights ?? []).join(' ')).match(/(\d+) (levels of (secure |dedicated |spacious )?car park|car park levels)/i)?.[1])
  const ov = (pg.overview ?? []).join(' ')
  const klass = (ov.match(/^(First|Business|Economy) Class/i) ?? [])[1]
  const bedM = ov.match(/(\d) to (\d) (spacious )?bedrooms/i) ?? ov.match(/(two|2)[- ]+and (three|3)[- ]?bedroom/i)
  const bedrooms = bedM ? (/\d/.test(bedM[1]) && /\d/.test(bedM[2]) ? `${bedM[1]}-${bedM[2]}` : '2, 3') : null
  // landmarks: pairs until the parse ran into the next section
  const landmarks = (pg.landmarks as [string, string][]).filter(([n, d]) => !/PROJECT|LOCATION|HIGHLIGHTS|SPECIFICATIONS|Allow optional|third-party|Built Around|General Spec|Apartment Spec|Kitchen/i.test(`${n} ${d}`) && n.length < 45 && d.length < 25 && /\d|walking|opposite/i.test(d))
  const highlights: string[] = pg.highlights
  const facLine = highlights.find((h) => /pool|fitness|gym|function|barbecue|bbq|garden|beachfront/i.test(h)) ?? ''
  const amenities = AMEN.filter(([re]) => re.test(facLine)).map(([, n, d]) => { if (!(SO.AMENITY_NAME_OPTIONS as string[]).includes(n)) throw new Error('amenity ' + n); return { name: n, description: d } })
  // key features from the specification list (facility line is left out: amenities come from the page highlights)
  const groups: Record<string, any> = {}
  let section = ''
  for (const line of pg.spec as string[]) {
    if (/^(General Specifications|Apartment Specifications|Kitchen & Bathroom)$/.test(line)) { section = line; continue }
    if (/swimming pool|fitness center|barbecue/i.test(line) || /car parking/i.test(line)) continue
    let [k, label, field] = KF_GROUP(line)
    if (!k) { label = section === 'Kitchen & Bathroom' ? 'Kitchen & Bathroom' : 'Apartment Finishes'; field = section === 'Kitchen & Bathroom' ? (/sink|pantry|counter|oven|cooker|washing|refrigerator/i.test(line) ? 'Kitchen' : 'Bathroom') : (/floor/i.test(line) ? 'Flooring' : /door/i.test(line) ? 'Doors' : /window/i.test(line) ? 'Windows' : /air condition/i.test(line) ? 'Air Conditioning' : /light/i.test(line) ? 'Lighting' : /telephone|television/i.test(line) ? 'Connectivity' : /wardrobe/i.test(line) ? 'Storage' : 'Other') }
    const g = (groups[label] ||= { ...(k ? { key: k } : { key_other: label }), label, items: [] })
    g.items.push({ field_other: field, value_other: line })
  }
  const unitFeatures = Object.values(groups)
  const parkingLine = (pg.spec as string[]).find((l) => /car parking/i.test(l))
  const parking = [cp ? `${cp} car park levels` : /ground (level|floor) car park/i.test(ov + highlights.join(' ')) ? 'Ground floor car park' : null, parkingLine].filter(Boolean).join('; ')
  const near = landmarks.map(([n, d]) => `${n} (${d})`).join(', ')
  const summary = `A completed Blue Ocean apartment building at ${pg.address}${units && floors ? `, with ${units} homes on ${floors} residential floors` : ''}. Freehold.`
  const description = [
    `${name} is a completed Blue Ocean apartment building at ${pg.address}.${units && floors ? ` It has ${units} apartments on ${floors} residential floors${cp ? `, with ${cp} levels of car parking` : ''}.` : ''}${klass ? ` Blue Ocean describes it as a ${klass.toLowerCase()} class luxury apartment.` : ''}${bedrooms ? ` The developer lists ${bedrooms === '2, 3' ? 'two and three' : bedrooms.replace('-', ' to ')} bedroom apartments.` : ''} Ownership is freehold.`,
    amenities.length ? `Facilities listed by the developer: ${facLine.replace(/\.$/, '')}.` : '',
    near ? `Nearby, according to the developer: ${near}.` : '',
    'The building is finished. Blue Ocean does not show prices or which apartments are still available, so contact the sales team about any homes for sale here.',
  ].filter(Boolean).join('\n\n')
  console.log(`${slug}: nb ${nb?.slug ?? 'NONE'} | ${floors} fl ${units} units cp ${cp} | beds ${bedrooms} | photos ${pg.gallery.length} | layouts ${pg.plans.length} | amen ${amenities.map((a) => a.name).join(',')} | kf ${unitFeatures.reduce((a: number, g: any) => a + g.items.length, 0)} | near ${landmarks.length}`)
  if (!apply) continue
  const grab = async (src: string, folder: string, label: string) => {
    const res = await fetch(src, { headers: { 'User-Agent': 'Mozilla/5.0' } }); if (!res.ok) throw new Error(`${res.status} ${src}`)
    const buf = await sharp(Buffer.from(await res.arrayBuffer())).flatten({ background: '#ffffff' }).resize({ width: 2400, withoutEnlargement: true }).jpeg({ quality: 86 }).toBuffer()
    return mirrorToR2(`projects/${slug}/${folder}/${slug}_${kebab(label)}.jpg`, buf, 'image/jpeg')
  }
  const gallery: any[] = []
  for (const [i, src] of (pg.gallery as string[]).entries()) { const label = i === 0 ? `${name} building` : `${name} view ${i}`; gallery.push({ label, image: await grab(src, 'gallery', label) }) }
  const blockPlanImages: any[] = []
  for (const [i, src] of (pg.plans as string[]).entries()) { const label = pg.planLabels?.[i] || (pg.plans.length > 1 ? `Typical floor plan ${i + 1}` : 'Typical floor plan'); blockPlanImages.push({ label, image: await grab(src, 'block-plans', label) }) }
  const data: Record<string, any> = {
    slug, name, developer: dev.id, isPublished: true, type: 'Apartments', status: 'Completed',
    location: pg.address, district: 'Colombo', province: 'Western', city,
    ...(floors ? { floors } : {}), ...(units ? { units } : {}), ...(bedrooms ? { bedrooms } : {}), ...(parking ? { parking } : {}),
    startingPriceLkr: 0, priceRange: 'Contact for pricing', ownership: 'Freehold',
    summary, description, highlights: highlights.slice(0, 6),
    amenities, unitFeatures,
    ownershipServices: [{ key: 'Ownership & Purchase', items: [{ field: 'Freehold / Leasehold', value: 'Freehold (developer)' }] }],
    nearby: landmarks.map(([n, d]) => ({ category: cat(n), name: n, ...(distKm(d) != null ? { distanceKm: distKm(d) } : {}) })),
    heroImage: gallery[0]?.image, gallery, ...(blockPlanImages.length ? { blockPlanImages } : {}),
    socialLinks: { whatsapp: WHATSAPP }, contact: BO_CONTACT,
    sourceUrl: url,
    referenceLinks: [{ label: 'Developer project page', url, note: 'Read 2026-12-31: Completed, freehold.' }],
  }
  if (nb) { data.neighborhood = nb.id; data.neighborhoodSlug = nb.slug }
  const created: any = await payload.create({ collection: 'projects', data: data as never, overrideAccess: true })
  console.log('  created LIVE', created.id)
}
console.log(apply ? 'APPLIED' : 'DRY RUN')
process.exit(0)
