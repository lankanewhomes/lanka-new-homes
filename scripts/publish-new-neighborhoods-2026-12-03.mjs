// Publishes the three new neighbourhood pages (owner 2026-12-03: "the 3 pages without photos make it live") and links their Rush projects.
//   node scripts/publish-new-neighborhoods-2026-12-03.mjs           (dry run)
//   node scripts/publish-new-neighborhoods-2026-12-03.mjs --apply
import fs from 'node:fs'
import path from 'node:path'
const apply = process.argv.includes('--apply')
const env = Object.fromEntries(fs.readFileSync(path.join(process.cwd(), '.env.local'), 'utf8').split(/\r?\n/).filter((l) => l && !l.startsWith('#') && l.includes('=')).map((l) => { const i = l.indexOf('='); return [l.slice(0, i), l.slice(i + 1).replace(/^"|"$/g, '')] }))
const base = `${env.NEXT_PUBLIC_SUPABASE_URL}/rest/v1`
const H = { apikey: env.SUPABASE_SERVICE_ROLE_KEY, Authorization: `Bearer ${env.SUPABASE_SERVICE_ROLE_KEY}`, 'Content-Type': 'application/json', Prefer: 'return=minimal' }
const get = async (q) => { const r = await fetch(`${base}/${q}`, { headers: H }); if (!r.ok) throw new Error(`${q} ${r.status}`); return r.json() }
const PAGES = { kawdana: ['Kawdana', 'rush-residencies-kawdana'], kolonnawa: ['Kolonnawa', 'rush-court-2-kolonnawa'], watarappala: ['Watarappala', 'rush-residencies-watarappala'] }
for (const [slug, [name, pslug]] of Object.entries(PAGES)) {
  const [n] = await get(`neighborhoods?select=slug,data&slug=eq.${slug}`)
  const [p] = await get(`projects?select=slug,data&slug=eq.${pslug}`)
  if (!n || !p) { console.log('missing', slug, pslug); continue }
  console.log(`${apply ? 'APPLY' : 'dry  '} publish ${slug}, link ${pslug}`)
  if (!apply) continue
  let r = await fetch(`${base}/neighborhoods?slug=eq.${slug}`, { method: 'PATCH', headers: H, body: JSON.stringify({ data: { ...n.data, isPublished: true } }) })
  if (!r.ok) throw new Error(`publish ${slug} ${r.status} ${await r.text()}`)
  r = await fetch(`${base}/projects?slug=eq.${pslug}`, { method: 'PATCH', headers: H, body: JSON.stringify({ neighborhood: name, data: { ...p.data, neighborhood: name, neighborhoodSlug: slug } }) })
  if (!r.ok) throw new Error(`link ${pslug} ${r.status} ${await r.text()}`)
}
