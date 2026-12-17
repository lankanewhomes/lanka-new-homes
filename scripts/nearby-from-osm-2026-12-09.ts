/* eslint-disable @typescript-eslint/no-explicit-any -- one-off script */
// Owner, 2026-12-09: "check all the pages for School, Hospital, Shopping, Transport, Landmark and add it if it doesn't have it" / "do this" (source from OpenStreetMap).
// For every PUBLISHED project with a map pin that lacks any of the five nearby categories, finds the nearest NAMED real place of each missing category in OpenStreetMap
// (Overpass API, radius 5 km) and prints/saves the proposal. Distances are straight-line (haversine), rounded to 0.1 km. Never invents a place: no match = no row.
// Add-only: existing nearby rows are never changed. Dry run by default; --apply writes the proposals (rows are appended after the existing ones).
//   OUT=<folder> NODE_ENV=production npx tsx scripts/nearby-from-osm-2026-12-09.ts [--apply] [--only=slug,slug]
import fs from 'node:fs'
import path from 'node:path'
import { config as loadEnv } from 'dotenv'
loadEnv({ path: path.join(process.cwd(), '.env.local') })
const apply = process.argv.includes('--apply')
const only = (process.argv.find((a) => a.startsWith('--only='))?.slice(7) ?? '').split(',').filter(Boolean)
const outDir = process.env.OUT ?? ''
if (!outDir) throw new Error('Set OUT')
const cfg = ((await import('../payload.config')) as any).default
const { getPayload } = await import('payload')
const payload = await getPayload({ config: cfg })
const CATS = ['School', 'Hospital', 'Shopping', 'Transport', 'Landmark'] as const
const R = 5000
const filters: Record<string, string[]> = {
  School: ['["amenity"~"^(school|college|university)$"]'],
  Hospital: ['["amenity"="hospital"]'],
  Shopping: ['["shop"~"^(supermarket|mall|department_store)$"]'],
  Transport: ['["railway"~"^(station|halt)$"]', '["amenity"="bus_station"]'],
  Landmark: ['["tourism"~"^(attraction|museum|viewpoint)$"]', '["historic"]', '["leisure"="park"]', '["amenity"="place_of_worship"]'],
}
const hav = (a: number, b: number, c: number, d: number) => { const t = (x: number) => (x * Math.PI) / 180; const h = Math.sin(t(c - a) / 2) ** 2 + Math.cos(t(a)) * Math.cos(t(c)) * Math.sin(t(d - b) / 2) ** 2; return 6371 * 2 * Math.asin(Math.sqrt(h)) }
const query = (lat: number, lng: number, cats: string[]) => `[out:json][timeout:40];(${cats.flatMap((c) => filters[c].map((f) => `nwr${f}["name"](around:${c === 'Landmark' ? 3000 : R},${lat},${lng});`)).join('')});out tags center;`
// 2026-12-17: overpass-api.de (502) and private.coffee (500) were down; maps.mail.ru answered, so it goes first.
const ENDPOINTS = ['https://maps.mail.ru/osm/tools/overpass/api/interpreter', 'https://overpass-api.de/api/interpreter', 'https://overpass.kumi.systems/api/interpreter', 'https://overpass.private.coffee/api/interpreter']
async function overpass(q: string): Promise<any[]> {
  for (let attempt = 0; attempt < 24; attempt++) {
    const url = ENDPOINTS[attempt % ENDPOINTS.length]
    try {
      const res = await fetch(url, { method: 'POST', body: 'data=' + encodeURIComponent(q), headers: { 'content-type': 'application/x-www-form-urlencoded', 'user-agent': 'listing-nearby-check/1.0 (contact: site owner)' }, signal: AbortSignal.timeout(60000) })
      if (res.ok) { const j: any = await res.json(); if (!/runtime error|timed out|out of memory/i.test(String(j.remark ?? ''))) return j.elements ?? [] }
      else console.error('overpass', url, res.status)
    } catch (e: any) { console.error('overpass', url, e?.message) }
    await new Promise((r) => setTimeout(r, Math.min(30000, 4000 * (attempt + 1))))
  }
  throw new Error('overpass failed after retries')
}
const catOf = (t: any): string | null => {
  if (/^(school|college|university)$/.test(t.amenity)) return 'School'
  if (t.amenity === 'hospital') return 'Hospital'
  if (/^(supermarket|mall|department_store)$/.test(t.shop)) return 'Shopping'
  if (/^(station|halt)$/.test(t.railway) || t.amenity === 'bus_station') return 'Transport'
  if (t.tourism || t.historic || t.leisure === 'park' || t.amenity === 'place_of_worship') return 'Landmark'
  return null
}
const proposals: any[] = []
let page = 1
for (;;) {
  const r: any = await payload.find({ collection: 'projects', where: { isPublished: { equals: true } }, depth: 0, limit: 100, page, overrideAccess: true })
  for (const p of r.docs) {
    if (only.length && !only.includes(p.slug)) continue
    const have = new Set((p.nearby ?? []).map((n: any) => n.category))
    const missing = CATS.filter((c) => !have.has(c))
    const lat = p.coordinates?.lat, lng = p.coordinates?.lng
    if (!missing.length || typeof lat !== 'number' || typeof lng !== 'number') continue
    // 2026-12-17: one small query per category (the single big query timed out on every server).
    const els: any[] = []
    for (const c of missing) { els.push(...(await overpass(query(lat, lng, [c])))); await new Promise((r) => setTimeout(r, 1000)) }
    const best: Record<string, any> = {}
    for (const e of els) {
      const c = catOf(e.tags ?? {}); if (!c || !missing.includes(c as any)) continue
      const eLat = e.lat ?? e.center?.lat, eLng = e.lon ?? e.center?.lon; if (typeof eLat !== 'number') continue
      const d = hav(lat, lng, eLat, eLng)
      if (!best[c] || d < best[c].d) best[c] = { name: String(e.tags.name).trim(), d, lat: eLat, lng: eLng }
    }
    const rows = missing.filter((c) => best[c]).map((c) => ({ category: c, name: best[c].name, distanceKm: Math.max(0.1, Math.round(best[c].d * 10) / 10), lat: Math.round(best[c].lat * 1e6) / 1e6, lng: Math.round(best[c].lng * 1e6) / 1e6 }))
    proposals.push({ id: p.id, slug: p.slug, missing, rows })
    console.log(p.id, p.slug, '| missing', missing.join(','), '| found', rows.map((x) => `${x.category}: ${x.name} ${x.distanceKm}km`).join(' ; ') || 'none')
    if (apply && rows.length) {
      const existing = (p.nearby ?? []).map(({ id: _i, ...x }: any) => x)
      await payload.update({ collection: 'projects', id: p.id, data: { nearby: [...existing, ...rows] } as never, overrideAccess: true })
    }
    await new Promise((r) => setTimeout(r, 1500))
  }
  if (page >= r.totalPages) break
  page++
}
fs.mkdirSync(outDir, { recursive: true })
fs.writeFileSync(path.join(outDir, 'nearby-proposals.json'), JSON.stringify(proposals, null, 1))
console.log('listings checked', proposals.length, '| rows proposed', proposals.reduce((n, x) => n + x.rows.length, 0), apply ? '(APPLIED)' : '(dry run)')
process.exit(0)
