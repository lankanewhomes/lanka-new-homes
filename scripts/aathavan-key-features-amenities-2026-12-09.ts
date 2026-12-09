/* eslint-disable @typescript-eslint/no-explicit-any -- one-off script */
// Owner, 2026-12-09: "aathavan apartment needs to have key features, check online". Aathavan by Excello (project 46, Carron Place, Dehiwala).
// Only what two press articles state (both are the developer's own launch release): Daily Mirror 2026-07-21 and Hiru News 2026-07-16. Nothing about finishes, fittings,
// kitchen, bathrooms, parking or security is published, so none is added.
//   Key Features: Building Services > Service Lift (service lift that doubles as a bed lift); Sustainability > Solar Power, Water Recycling.
//   Amenities: Gym, Jogging Track, Walking Track, Rooftop (the rooftop community hub with tracks and a fully equipped gym).
//   Ownership & Services > After-Sales & Services > Property Management (Excello manages the property directly for the first two years after completion).
//   Backend reference links: the two articles. Add-only. Also prints (read-only) what rush-tower-2-dehiwala holds. Dry run by default.
//   NODE_ENV=production npx tsx scripts/aathavan-key-features-amenities-2026-12-09.ts [--apply]
import path from 'node:path'
import { config as loadEnv } from 'dotenv'
loadEnv({ path: path.join(process.cwd(), '.env.local') })
const apply = process.argv.includes('--apply')
const cfg = ((await import('../payload.config')) as any).default
const { getPayload } = await import('payload')
const SO = (await import('../src/collections/shared-fields')) as any
const payload = await getPayload({ config: cfg })
const strip = ({ id: _id, ...r }: any) => r
const p: any = await payload.findByID({ collection: 'projects', id: 46, depth: 0, overrideAccess: true })
if (p.slug !== 'aathavan-apartments-dehiwala') throw new Error('unexpected project')
console.log('before: amenities', p.amenities?.length ?? 0, '| key feature groups', p.unitFeatures?.length ?? 0, '| ownership groups', p.ownershipServices?.length ?? 0, '| links', p.referenceLinks?.length ?? 0)
const row = (field_other: string, value_other: string) => ({ field: null, field_other, value: null, value_other })
const unitFeatures = (p.unitFeatures ?? []).map((g: any) => ({ ...strip(g), items: (g.items ?? []).map(strip) }))
const addGroup = (key: string, label: string, rows: [string, string][]) => {
  let g = unitFeatures.find((x: any) => x.key === key); if (!g) { g = { key, label, items: [] }; unitFeatures.push(g) }
  for (const [f, v] of rows) if (!g.items.some((i: any) => (i.field_other ?? i.field) === f)) g.items.push(row(f, v))
}
addGroup('building-services', 'Building Services', [['Service Lift', 'Service lift that doubles as a bed lift for safe transport of invalid or unwell residents']])
addGroup('sustainability', 'Sustainability', [['Solar Power', 'The entire complex runs on solar power'], ['Water Recycling', 'On-site water recycling system supplies the vehicle washing bays and garden']])
const AMEN = ['Gym', 'Jogging Track', 'Walking Track', 'Rooftop']
for (const n of AMEN) if (!(SO.AMENITY_NAME_OPTIONS as string[]).includes(n)) throw new Error('amenity not in vocabulary ' + n)
const amenities = (p.amenities ?? []).map(strip)
for (const n of AMEN) if (!amenities.some((a: any) => a.name === n)) amenities.push({ name: n, ...(n === 'Rooftop' ? { description: 'Rooftop community hub with walking and jogging tracks and a fully equipped gymnasium' } : {}) })
const ownershipServices = (p.ownershipServices ?? []).map((g: any) => ({ ...strip(g), items: (g.items ?? []).map(strip) }))
let og = ownershipServices.find((g: any) => g.key === 'After-Sales & Services' || g.label === 'After-Sales & Services')
if (!og) { og = { key: 'After-Sales & Services', label: 'After-Sales & Services', items: [] }; ownershipServices.push(og) }
if (!og.items.some((i: any) => (i.field ?? i.field_other) === 'Property Management')) og.items.push({ field: 'Property Management', value: 'Excello manages the property directly for the first two years after completion' })
const links = (p.referenceLinks ?? []).map(strip)
for (const l of [{ label: 'Daily Mirror: Excello unveils Aathavan (2026-07-21)', url: 'https://www.dailymirror.lk/business-news/Excello-Developers-unveils-newest-residential-landmark-Aathavan/273-346136', note: 'Solar, service/bed lift, water recycling, rooftop tracks and gym, 2 years management' }, { label: 'Hiru News: Excello launches Aathavan (2026-07-16)', url: 'https://hirunews.lk/english/business/477957/excello-developers-launches-solar-powered-aathavan-luxury-apartments-in-dehiwala', note: 'Same facts; says solar "will operate", completion within two years' }]) if (!links.some((x: any) => x.url === l.url)) links.push(l)
console.log('after: amenities', amenities.map((a: any) => a.name).join(', '), '| key features', unitFeatures.map((g: any) => `${g.label}: ${g.items.map((i: any) => i.field_other ?? i.field).join(', ')}`).join(' | '), '| ownership', ownershipServices.map((g: any) => `${g.label}: ${g.items.map((i: any) => i.field ?? i.field_other).join(', ')}`).join(' | '))
if (apply) { await payload.update({ collection: 'projects', id: 46, data: { amenities, unitFeatures, ownershipServices, referenceLinks: links } as never, overrideAccess: true }); console.log('saved') }
const rt: any = (await payload.find({ collection: 'projects', where: { slug: { contains: 'rush-tower' } }, depth: 0, limit: 5, overrideAccess: true })).docs
for (const x of rt) console.log('RUSH', x.id, x.slug, x.isPublished ? 'pub' : 'draft', '| amenities', x.amenities?.length ?? 0, '| KF items', (x.unitFeatures ?? []).reduce((n: number, g: any) => n + (g.items?.length ?? 0), 0), '| floor plans', x.floorPlans?.length ?? 0)
process.exit(0)
