/* eslint-disable @typescript-eslint/no-explicit-any -- one-off script */
// Owner, 2026-12-17: "make it live and check key features, amenities and other sections again" (the 5 Blue Ocean drafts 203-207).
// Re-check against the developer pages found two gaps, both filled from the developer's own data:
//  - Map pins: Blue Ocean's site embeds a map per project (coordinates in its page code), BOYD Cross Road gives its coordinates in its
//    walking-directions links. BOYD Initium Road gives only an address, so it has no pin.
//  - Nearby places: each page lists named places with distances; added as nearby rows (add-only).
// Key Features / Amenities: the pages list none for Urban Crown, Initium Road and Cross Road (Cross Road's pool terrace + rooftop come
// from its render captions), so nothing is made up. Then all 5 are published. Dry run by default; --apply writes.
//   NODE_ENV=production npx tsx scripts/publish-blue-ocean-drafts-2026-12-17.ts [--apply]
import path from 'node:path'
import { config as loadEnv } from 'dotenv'
loadEnv({ path: path.join(process.cwd(), '.env.local') })
const apply = process.argv.includes('--apply')
const cfg = ((await import('../payload.config')) as any).default
const { getPayload } = await import('payload')
const payload = await getPayload({ config: cfg })
type N = [string, string, number]
const FIX: Record<string, { coords?: [number, number]; nearby: N[] }> = {
  'blue-ocean-urban-crown-maharagama': { coords: [6.8041719, 79.944444], nearby: [['Shopping', 'Keells Supermarket', 1], ['Hospital', 'District Hospital', 2.5], ['Transport', 'Piliyandala Bus Stand', 2.5]] },
  'ramanathan-avenue-dehiwala': { coords: [6.8592145, 79.8617977], nearby: [['Shopping', 'Cargills Food City Dehiwala', 0.5], ['Transport', 'Dehiwala Station', 0.6], ['School', 'Holy Family Convent', 0.65], ['Hospital', 'Colombo South Teaching Hospital, Kalubowila', 2.5]] },
  'blue-ocean-moratuwa': { coords: [6.7632494, 79.8906176], nearby: [['Shopping', 'Keells Supermarket', 1], ['Transport', 'Koralawalla Railway Station', 1.8], ['School', 'Faculty of Engineering, University of Moratuwa', 5.5], ['Transport', 'Colombo International Airport, Ratmalana', 7.5]] },
  'boyd-heights-cross-road-mount-lavinia': { coords: [6.8349485, 79.86615], nearby: [['Shopping', 'Glomark', 0.12], ['School', "S. Thomas' College", 0.15], ['Landmark', 'Mount Lavinia Beach', 0.35], ['Landmark', 'Mount Lavinia Hotel', 0.4]] },
  'boyd-heights-initium-road-dehiwala': { nearby: [] },
}
for (const [slug, f] of Object.entries(FIX)) {
  const p: any = (await payload.find({ collection: 'projects', where: { slug: { equals: slug } }, depth: 0, limit: 1, overrideAccess: true })).docs[0]
  if (!p) throw new Error('missing ' + slug)
  const have = new Set((p.nearby ?? []).map((n: any) => n.name))
  const add = f.nearby.filter(([, name]) => !have.has(name)).map(([category, name, distanceKm]) => ({ category, name, distanceKm }))
  const data: Record<string, any> = { isPublished: true }
  if (f.coords && typeof p.coordinates?.lat !== 'number') data.coordinates = { ...(p.coordinates ?? {}), lat: f.coords[0], lng: f.coords[1] }
  if (add.length) data.nearby = [...(p.nearby ?? []).map(({ id: _i, ...x }: any) => x), ...add]
  console.log(slug, '| pin', data.coordinates ? 'added' : (f.coords ? 'already' : 'none (no developer data)'), '| nearby +', add.length, '| publish')
  if (apply) await payload.update({ collection: 'projects', id: p.id, data: data as never, overrideAccess: true })
}
console.log(apply ? 'APPLIED' : 'DRY RUN')
process.exit(0)
