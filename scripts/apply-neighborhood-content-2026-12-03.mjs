// Applies researched neighbourhood text (one JSON per area) to Supabase `neighborhoods`, and links 8 Rush projects to their pages.
// Owner 2026-12-03: "build out the pages that are not done, update all my neighborhood pages".
//   node scripts/apply-neighborhood-content-2026-12-03.mjs <dir with <slug>.json files>            (dry run, writes nothing)
//   node scripts/apply-neighborhood-content-2026-12-03.mjs <dir> --apply                            (writes)
//   add --only=a,b,c to limit to some slugs; --links to also link the 8 projects (needs their pages to exist)
// Existing page: replaces description, approxLocation, highlights, faqs, sources; adds nearby places that have lat/lng; sets district,
// province, population, latitude, longitude only when the research supplies them. Never touches photos, hero, isPublished or slug.
// New page: created as a DRAFT (isPublished false) because it has no photos yet; preview at /neighborhood-preview/<slug>.
import fs from 'node:fs'
import path from 'node:path'
import crypto from 'node:crypto'

const dir = process.argv[2]
const apply = process.argv.includes('--apply')
const onlyArg = process.argv.find((a) => a.startsWith('--only='))
const only = onlyArg ? new Set(onlyArg.slice(7).split(',')) : null
const doLinks = process.argv.includes('--links')
const holdArg = process.argv.find((a) => a.startsWith('--hold='))
const hold = holdArg ? new Set(holdArg.slice(7).split(',')) : new Set()
const nocoordsArg = process.argv.find((a) => a.startsWith('--nocoords='))
const nocoords = nocoordsArg ? new Set(nocoordsArg.slice(11).split(',')) : new Set()
if (!dir) throw new Error('Usage: node scripts/apply-neighborhood-content-2026-12-03.mjs <dir> [--apply] [--only=a,b] [--links]')

const env = Object.fromEntries(
  fs.readFileSync(path.join(process.cwd(), '.env.local'), 'utf8').split(/\r?\n/).filter((l) => l && !l.startsWith('#') && l.includes('='))
    .map((l) => { const i = l.indexOf('='); return [l.slice(0, i), l.slice(i + 1).replace(/^"|"$/g, '')] }),
)
const base = `${env.NEXT_PUBLIC_SUPABASE_URL}/rest/v1`
const H = { apikey: env.SUPABASE_SERVICE_ROLE_KEY, Authorization: `Bearer ${env.SUPABASE_SERVICE_ROLE_KEY}`, 'Content-Type': 'application/json', Prefer: 'return=minimal' }
const get = async (q) => { const r = await fetch(`${base}/${q}`, { headers: H }); if (!r.ok) throw new Error(`${q} ${r.status} ${await r.text()}`); return r.json() }
const id = () => crypto.randomBytes(12).toString('hex')
const words = (s) => String(s ?? '').split(/\s+/).filter(Boolean).length
const BAD = /(\bRs\.?\s?\d|LKR\s?\d|lankapropertyweb|ikman|propertyguide|\bperfect\b|dream home|best in)/i

const existing = new Map((await get('neighborhoods?select=slug,name,city,province,data')).map((r) => [r.slug, r]))
const files = fs.readdirSync(dir).filter((f) => f.endsWith('.json') && !f.startsWith('backup')).sort()
let ok = 0, bad = 0
const problems = []
for (const f of files) {
  const slug = f.replace(/\.json$/, '')
  if (only && !only.has(slug)) continue
  if (hold.has(slug)) { console.log('HOLD  ' + slug + ' (not applied)'); continue }
  let r
  try { r = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')) } catch (e) { problems.push(`${slug}: invalid JSON`); bad++; continue }
  const w = words(r.description)
  const errs = []
  if (r.slug !== slug) errs.push('slug mismatch')
  if (w < 250 || w > 520) errs.push(`description ${w} words`)
  if (BAD.test(r.description ?? '')) errs.push('description has a price / portal name / promo word')
  if (!Array.isArray(r.sources) || r.sources.filter((s) => /^https?:\/\//.test(s?.url ?? '')).length < 2) errs.push('fewer than 2 sources with URLs')
  if (!Array.isArray(r.faqs) || r.faqs.length < 2 || r.faqs.some((q) => !q.question || !q.answer)) errs.push('faqs')
  if (!Array.isArray(r.highlights) || r.highlights.length < 4) errs.push('highlights')
  if (!r.approxLocation) errs.push('approxLocation')
  const cur = existing.get(slug)
  if (!cur && (r.latitude == null || r.longitude == null || !r.district)) errs.push('new page needs district + latitude + longitude')
  if (errs.length) { problems.push(`${slug}: ${errs.join('; ')}`); bad++; continue }

  const nearby = [...(cur?.data.nearby ?? [])]
  const have = new Set(nearby.map((n) => n.name.toLowerCase()))
  let added = 0
  for (const n of r.nearbyAdd ?? []) {
    if (!n?.name || typeof n.lat !== 'number' || typeof n.lng !== 'number' || have.has(n.name.toLowerCase())) continue
    nearby.push({ id: id(), category: n.category || 'Landmark', name: n.name, lat: n.lat, lng: n.lng, distanceKm: n.distanceKm ?? null })
    have.add(n.name.toLowerCase()); added++
  }
  const data = {
    ...(cur?.data ?? { slug, name: r.name ?? slug, city: r.city ?? r.name ?? slug, noIndex: false, isPublished: false, gallery: [], heroImage: '' }),
    description: r.description.trim(),
    approxLocation: r.approxLocation,
    highlights: r.highlights,
    faqs: r.faqs.map((q) => ({ id: id(), question: q.question, answer: q.answer })),
    sources: r.sources.filter((s) => /^https?:\/\//.test(s.url)).map((s) => ({ id: id(), label: s.label, url: s.url })),
    nearby,
    ...(r.district ? { district: r.district } : {}),
    ...(r.province ? { province: r.province } : {}),
    ...(r.population ? { population: r.population } : {}),
    ...(!nocoords.has(slug) && typeof r.latitude === 'number' && typeof r.longitude === 'number' ? { latitude: r.latitude, longitude: r.longitude } : {}),
  }
  if (!cur) { data.name = cur?.name ?? r.name ?? data.name; data.nearbyAreas = data.nearbyAreas ?? [] }
  console.log(`${apply ? 'APPLY' : 'dry  '} ${cur ? 'update' : 'CREATE (draft)'} ${slug}: ${w} words, +${added} nearby, ${data.sources.length} sources${r.flags?.length ? `, ${r.flags.length} flags` : ''}`)
  if (apply) {
    const row = { slug, name: data.name, city: data.city, province: data.province ?? cur?.province ?? null, data }
    const res = cur
      ? await fetch(`${base}/neighborhoods?slug=eq.${slug}`, { method: 'PATCH', headers: H, body: JSON.stringify(row) })
      : await fetch(`${base}/neighborhoods`, { method: 'POST', headers: H, body: JSON.stringify(row) })
    if (!res.ok) { problems.push(`${slug}: write failed ${res.status} ${await res.text()}`); bad++; continue }
  }
  ok++
}

if (doLinks) {
  const LINKS = {
    'rush-court-4-mount-lavinia': ['mount-lavinia', 'Mount Lavinia'],
    'rush-reliance-mount-lavinia': ['mount-lavinia', 'Mount Lavinia'],
    'rush-park-colombo-5': ['colombo-05', 'Colombo 05'],
    'rush-residencies-colombo-6': ['colombo-06', 'Colombo 06'],
    'rush-broadway-grandpass': ['colombo-14', 'Colombo 14'],
    'rush-residencies-kawdana': ['kawdana', 'Kawdana'],
    'rush-court-2-kolonnawa': ['kolonnawa', 'Kolonnawa'],
    'rush-residencies-watarappala': ['watarappala', 'Watarappala'],
  }
  for (const [pslug, [nslug, nname]] of Object.entries(LINKS)) {
    // Only link to a page that is already public; a draft page would make the project's area link a 404.
    const page = existing.get(nslug)
    if (!page || page.data.isPublished === false) { problems.push(`link ${pslug}: page ${nslug} is not public yet (link it after the page is published)`); continue }
    const [p] = await get(`projects?select=slug,neighborhood,data&slug=eq.${pslug}`)
    if (!p) { problems.push(`link ${pslug}: project not found`); continue }
    console.log(`${apply ? 'APPLY' : 'dry  '} link ${pslug} -> ${nslug}`)
    if (apply) {
      const res = await fetch(`${base}/projects?slug=eq.${pslug}`, { method: 'PATCH', headers: H, body: JSON.stringify({ neighborhood: nname, data: { ...p.data, neighborhood: nname, neighborhoodSlug: nslug } }) })
      if (!res.ok) problems.push(`link ${pslug}: write failed ${res.status} ${await res.text()}`)
    }
  }
}
console.log(`\n${ok} ok, ${bad} rejected${apply ? '' : ' (DRY RUN, nothing written)'}`)
if (problems.length) console.log('\nPROBLEMS:\n' + problems.join('\n'))
