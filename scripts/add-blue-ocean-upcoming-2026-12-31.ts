/* eslint-disable @typescript-eslint/no-explicit-any -- one-off import script */
// Owner, 2026-12-31: "also do this. https://blueoceangroup.lk/ ... 4 upcoming: The Address 25 (No. 25, Chapel Road, Nugegoda),
// Piliyandala (No. 160, Kottawa Road, Kesbawa), Mount Lavinia, Nawala ... make it live".
// Blue Ocean's project list (blueoceangroup.lk/apartments-for-sale-colombo, read 2026-12-31) shows these four as UPCOMING,
// "Luxury Apartment", "Coming soon", with no project page of their own: only the name, address and one picture each.
// So the listings carry only that: no prices (Contact for pricing), no floors, units or plans. The Address 25 picture is a
// building render; the other three are Blue Ocean's own photos of the site area, labelled that way.
// Created LIVE (owner said make it live). Idempotent: an existing slug is skipped. Dry run by default; --apply writes.
//   $env:NODE_ENV="production"; npx tsx scripts/add-blue-ocean-upcoming-2026-12-31.ts [--apply]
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
const LIST = 'https://blueoceangroup.lk/apartments-for-sale-colombo/'
const WHATSAPP = 'https://wa.me/94777546546'
const BO_CONTACT = { email: 'info@blueocean.lk', phone: '+94 112 582 582', address: 'Blue Ocean Group, No. 9A, De Fonseka Place, Colombo 04' }
const TAIL = 'Blue Ocean lists it as an upcoming luxury apartment project, coming soon. The developer has not yet published floors, unit types, sizes, prices or a launch date, so contact the sales team to register your interest.'
const SPECS = [
  { slug: 'the-address-25-nugegoda', name: 'The Address 25', nb: 'nugegoda', city: 'Nugegoda', location: 'No. 25, Chapel Road, Nugegoda', road: 'Chapel Road',
    summary: 'An upcoming Blue Ocean luxury apartment building at No. 25, Chapel Road, Nugegoda.',
    description: `The Address 25 is an upcoming Blue Ocean apartment development at No. 25, Chapel Road, Nugegoda. ${TAIL}`,
    highlights: ['Upcoming Blue Ocean luxury apartments', 'No. 25, Chapel Road, Nugegoda', 'Coming soon (developer)'],
    image: ['https://images.blueoceangroup.lk/images/Nugegoda-Chapel%20lane/Nugegoda.webp', 'The Address 25 building render'] },
  { slug: 'blue-ocean-piliyandala', name: 'Blue Ocean Piliyandala', nb: 'piliyandala', city: 'Piliyandala', location: 'No. 160, Kottawa Road, Kesbawa, Piliyandala', road: 'Kottawa Road',
    summary: 'An upcoming Blue Ocean luxury apartment project at No. 160, Kottawa Road, Kesbawa, Piliyandala.',
    description: `Blue Ocean Piliyandala is an upcoming Blue Ocean apartment development at No. 160, Kottawa Road, Kesbawa, Piliyandala. ${TAIL}`,
    highlights: ['Upcoming Blue Ocean luxury apartments', 'No. 160, Kottawa Road, Kesbawa', 'Coming soon (developer)'],
    image: ['https://blueoceangroup.lk/assets/Upcoming-Project-in-Piliyandala-BDoiGEon.png', 'Kottawa Road near the site (developer photo)'] },
  { slug: 'blue-ocean-mount-lavinia', name: 'Blue Ocean Mount Lavinia', nb: 'mount-lavinia', city: 'Mount Lavinia', location: 'Mount Lavinia', road: null,
    summary: 'An upcoming Blue Ocean luxury apartment project in Mount Lavinia.',
    description: `Blue Ocean Mount Lavinia is an upcoming Blue Ocean apartment development in Mount Lavinia. The street address has not been published yet. ${TAIL}`,
    highlights: ['Upcoming Blue Ocean luxury apartments', 'Mount Lavinia', 'Coming soon (developer)'],
    image: ['https://blueoceangroup.lk/assets/Upcoming-Project-Desaram-DcFQJq3N.png', 'Street near the site (developer photo)'] },
  { slug: 'blue-ocean-nawala', name: 'Blue Ocean Nawala', nb: 'nawala', city: 'Nawala', location: 'Nawala', road: null,
    summary: 'An upcoming Blue Ocean luxury apartment project in Nawala.',
    description: `Blue Ocean Nawala is an upcoming Blue Ocean apartment development in Nawala. The street address has not been published yet. ${TAIL}`,
    highlights: ['Upcoming Blue Ocean luxury apartments', 'Nawala', 'Coming soon (developer)'],
    image: ['https://images.blueoceangroup.lk/images/nawala/nawala.webp', 'Nawala area (developer photo)'] },
]
const dev = await find('developers', 'blue-ocean-group')
if (!dev) throw new Error('developer blue-ocean-group not found')
for (const s of SPECS) {
  if (await find('projects', s.slug)) { console.log('exists, skipped:', s.slug); continue }
  const nb = await find('neighborhoods', s.nb)
  console.log(`${s.slug}: neighbourhood ${nb?.slug ?? 'NONE'}`)
  if (!apply) continue
  const [url, label] = s.image
  const res = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0' } }); if (!res.ok) throw new Error(`${res.status} ${url}`)
  const buf = await sharp(Buffer.from(await res.arrayBuffer())).flatten({ background: '#ffffff' }).resize({ width: 2400, withoutEnlargement: true }).jpeg({ quality: 86 }).toBuffer()
  const gallery = [{ label, image: await mirrorToR2(`projects/${s.slug}/gallery/${s.slug}_${kebab(label)}.jpg`, buf, 'image/jpeg') }]
  const data: Record<string, any> = {
    slug: s.slug, name: s.name, developer: dev.id, isPublished: true, type: 'Apartments', status: 'Coming Soon',
    location: s.location, ...(s.road ? { road: s.road } : {}), district: 'Colombo', province: 'Western', city: s.city,
    startingPriceLkr: 0, priceRange: 'Contact for pricing',
    summary: s.summary, description: s.description, highlights: s.highlights,
    heroImage: gallery[0].image, gallery,
    socialLinks: { whatsapp: WHATSAPP }, contact: BO_CONTACT,
    sourceUrl: LIST,
    referenceLinks: [{ label: 'Blue Ocean project list', url: LIST, note: 'Lists this project as upcoming, coming soon (read 2026-12-31).' }],
  }
  if (nb) { data.neighborhood = nb.id; data.neighborhoodSlug = nb.slug }
  const created: any = await payload.create({ collection: 'projects', data: data as never, overrideAccess: true })
  console.log('created LIVE', created.id, s.slug)
}
console.log(apply ? 'APPLIED' : 'DRY RUN')
process.exit(0)
