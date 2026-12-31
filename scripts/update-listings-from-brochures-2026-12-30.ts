/* eslint-disable @typescript-eslint/no-explicit-any -- one-off update script */
// Owner, 2026-12-30: "you can also update some of the listings" (UDA brochures for Green Arcade, Viyathpura, Harbour View, ...),
// "https://www.ruresidencies.com/residences also this has floor plans", "check the links all they have floor plans please update",
// "if there more infos please also update it. ex. amentities."
// ADD-ONLY: a field is set only when it is empty now; floor plans are appended (a plan with the same name is skipped); "fill" sets only empty
// (0/null) values on an existing plan; key features and amenities are appended when not there yet. Conflicts are NOT applied (owner decides).
// Data: scripts/data/listing-updates-2026-12-30.json  { "<slug>": { add, addFloorPlans, fillFloorPlans, addKeyFeatures, addAmenities } }
// Dry run by default; --apply writes.   $env:NODE_ENV="production"; npx tsx scripts/update-listings-from-brochures-2026-12-30.ts [--apply]
import path from 'node:path'
import fs from 'node:fs'
import { config as loadEnv } from 'dotenv'
loadEnv({ path: path.join(process.cwd(), '.env.local') })
const apply = process.argv.includes('--apply')
// --data <file> picks another update file (default: the UDA + Ru Residencies one).
const dataArg = process.argv.indexOf('--data')
const data = JSON.parse(fs.readFileSync(path.join(process.cwd(), dataArg > 0 ? process.argv[dataArg + 1] : 'scripts/data/listing-updates-2026-12-30.json'), 'utf8'))
const cfg = ((await import('../payload.config')) as any).default
const { getPayload } = await import('payload')
const sharp = (await import('sharp')).default
const { mirrorToR2 } = await import('../src/lib/listing-import/mirror')
const { OWNERSHIP_FIELD_OPTIONS } = await import('../src/collections/shared-fields')
const payload = await getPayload({ config: cfg })
const empty = (v: any) => v == null || v === '' || v === 0 || (Array.isArray(v) && v.length === 0)
const kebab = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
// A drawing can be a web address or a local file (a page cut from a brochure PDF that has no web image).
const readImage = async (src: string): Promise<Buffer> => {
  if (!/^https?:\/\//i.test(src)) return fs.readFileSync(src)
  const res = await fetch(src, { headers: { 'User-Agent': 'Mozilla/5.0' } })
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  return Buffer.from(await res.arrayBuffer())
}
const GROUP_KEY: Record<string, string> ={ 'Safety & Security': 'safety-security', 'Building Services': 'building-services', Utilities: 'utilities' }
for (const [slug, u] of Object.entries<any>(data)) {
  if (slug.startsWith('_')) continue
  const r: any = await payload.find({ collection: 'projects', where: { slug: { equals: slug } }, depth: 0, limit: 1, overrideAccess: true })
  const p = r.docs[0]
  if (!p) { console.log('NOT FOUND', slug); continue }
  const set: any = {}
  const log: string[] = []
  for (const [k, v] of Object.entries<any>(u.add ?? {})) {
    if (!(k in p)) { log.push(`skip ${k} (no such field)`); continue }
    if (!empty(p[k])) { log.push(`keep ${k}`); continue }
    set[k] = v
    log.push(`add ${k}`)
  }
  // floor plans
  let plans = (p.floorPlans ?? []).map((x: any) => ({ ...x }))
  let plansChanged = false
  for (const f of u.fillFloorPlans ?? []) {
    const fp = plans.find((x: any) => f.match.startsWith(x.planName))
    if (!fp) { log.push(`fill: no plan "${f.match}"`); continue }
    for (const [k, v] of Object.entries<any>(f.set)) if (empty(fp[k])) { fp[k] = v; plansChanged = true; log.push(`fill ${fp.planName}.${k}=${v}`) }
  }
  for (const f of u.addFloorPlans ?? []) {
    if (plans.some((x: any) => x.planName === f.planName)) { log.push(`plan exists ${f.planName}`); continue }
    let image: string | undefined
    if (f.imageUrl) {
      try {
        const buf = await sharp(await readImage(f.imageUrl)).rotate().resize({ width: 2400, withoutEnlargement: true }).jpeg({ quality: 85 }).toBuffer()
        image = apply ? await mirrorToR2(`projects/${slug}/floor-plans/${slug}_${kebab(f.planName)}.jpg`, buf, 'image/jpeg') : f.imageUrl
      } catch (e: any) { log.push(`plan image failed ${f.planName}: ${e.message}`) }
    }
    plans.push({ planName: f.planName, bedrooms: f.bedrooms, bathrooms: f.bathrooms, floorAreaSqFt: f.floorAreaSqFt, interiorSizeSqFt: f.interiorSizeSqFt ?? null, balconySizeSqFt: f.balconySizeSqFt ?? null, floorRange: f.floorRange ?? null, startingPriceLkr: f.startingPriceLkr ?? 0, availability: f.availability ?? 'Available', ...(image ? { image } : {}) })
    plansChanged = true
    log.push(`plan + ${f.planName}${image ? ' (with drawing)' : ''}`)
  }
  if (plansChanged) set.floorPlans = plans
  // whole-floor / master plans (appended when that label is not there yet)
  const blocks = [...(p.blockPlanImages ?? [])]
  let blocksChanged = false
  for (const [url, label] of u.addBlockPlans ?? []) {
    if (blocks.some((b: any) => b.label === label)) { log.push(`block plan exists ${label}`); continue }
    try {
      const buf = await sharp(await readImage(url)).rotate().resize({ width: 2400, withoutEnlargement: true }).jpeg({ quality: 85 }).toBuffer()
      blocks.push({ label, image: apply ? await mirrorToR2(`projects/${slug}/block-plans/${slug}_${kebab(label)}.jpg`, buf, 'image/jpeg') : url })
      blocksChanged = true
      log.push(`block plan + ${label}`)
    } catch (e: any) { log.push(`block plan failed ${label}: ${e.message}`) }
  }
  if (blocksChanged) set.blockPlanImages = blocks
  // key features
  const groups = (p.unitFeatures ?? []).map((g: any) => ({ ...g, items: [...(g.items ?? [])] }))
  let kfChanged = false
  for (const [group, field, value] of u.addKeyFeatures ?? []) {
    const key = GROUP_KEY[group] ?? null
    let g = groups.find((x: any) => (key && x.key === key) || x.label === group || x.key_other === group)
    if (!g) { g = key ? { key, key_other: null, label: group, items: [] } : { key: null, key_other: group, label: group, items: [] }; groups.push(g) }
    if (groups.some((x: any) => x.items.some((i: any) => (i.field_other ?? i.field ?? '').toLowerCase() === field.toLowerCase()))) { log.push(`kf exists ${field}`); continue }
    g.items.push({ field: null, field_other: field, value: null, value_other: value })
    kfChanged = true
    log.push(`kf + ${group}: ${field}`)
  }
  if (kfChanged) set.unitFeatures = groups
  // amenities
  const am = [...(p.amenities ?? [])]
  let amChanged = false
  for (const [name, text] of u.addAmenities ?? []) {
    if (am.some((a: any) => a.name === name)) { log.push(`amenity exists ${name}`); continue }
    am.push({ name, description: text ?? null })
    amChanged = true
    log.push(`amenity + ${name}`)
  }
  if (amChanged) set.amenities = am
  // Ownership & Services: [[group, field, value]], group "Ownership & Purchase" or "After-Sales & Services"
  const own = (p.ownershipServices ?? []).map((g: any) => ({ ...g, items: [...(g.items ?? [])] }))
  let ownChanged = false
  for (const [group, field, value] of u.addOwnership ?? []) {
    let g = own.find((x: any) => x.key === group)
    if (!g) { g = { key: group, items: [] }; own.push(g) }
    if (g.items.some((i: any) => (i.field ?? i.field_other) === field)) { log.push(`ownership exists ${field}`); continue }
    // Fields outside the fixed list (e.g. "Rental Returns") go in field_other, like the backend form does.
    g.items.push(OWNERSHIP_FIELD_OPTIONS.includes(field) ? { field, value } : { field_other: field, value })
    ownChanged = true
    log.push(`ownership + ${group}: ${field}`)
  }
  if (ownChanged) set.ownershipServices = own
  console.log(`${slug} (id ${p.id}): ${log.join('; ')}`)
  if (apply && Object.keys(set).length) { await payload.update({ collection: 'projects', id: p.id, data: set, overrideAccess: true }); console.log('  -> saved') }
}
process.exit(0)
