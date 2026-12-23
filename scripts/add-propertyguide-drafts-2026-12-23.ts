/* eslint-disable @typescript-eslint/no-explicit-any -- one-off import script */
// Owner, 2026-12-23: "acutally make all the lisitinhs and i will check and confirm it." (after the 2026-12-22 PropertyGuide check,
// "find developments which we have not lsited and list them give me pdf").
// Makes UNPUBLISHED drafts for the PropertyGuide projects that are not on our site and that the developer's OWN website shows as still selling
// or coming soon. Owner rules (docs/owner-rules/listing-data-rules.md, key-features-and-ownership.md): PropertyGuide is only the list; facts,
// photos and plans come from the developer's own site or brochure; no fully sold-out listings; a floor plan only when bedrooms, bathrooms and size
// are published; no price = "Contact for pricing" (0); Security/CCTV in Key Features (2026-12-17); parking in the facts row (2026-12-09).
// Every spec in the data file was written from the developer's page and then checked against it again by a second, separate pass.
// New developer profiles are created HIDDEN (hide_from_site) so nothing shows on the public site before the owner says publish.
// Data: scripts/data/propertyguide-drafts-2026-12-23.json  { newDevelopers: [...], listings: [...] }
// Safe to re-run: an existing slug (or an existing listing with the same name) is skipped, an existing developer slug is reused.
// Dry run by default (--check-images also downloads every photo to test it); --apply writes; --only a,b limits to those listing slugs.
//   $env:NODE_ENV="production"; npx tsx scripts/add-propertyguide-drafts-2026-12-23.ts [--check-images] [--only slug1,slug2] [--data file.json]
//   to write:  $env:PG_DRAFTS_APPLY="yes"; ... --apply
import path from 'node:path'
import fs from 'node:fs'
import { config as loadEnv } from 'dotenv'
loadEnv({ path: path.join(process.cwd(), '.env.local') })
const argv = process.argv.slice(2)
const arg = (name: string) => (argv.includes(name) ? argv[argv.indexOf(name) + 1] : undefined)
// Writing needs both --apply and PG_DRAFTS_APPLY=yes, so a dry-run check can never write by accident.
const apply = argv.includes('--apply') && process.env.PG_DRAFTS_APPLY === 'yes'
if (argv.includes('--apply') && !apply) { console.log('Refusing to write: --apply also needs PG_DRAFTS_APPLY=yes in the environment.'); process.exit(1) }
const checkImages = apply || argv.includes('--check-images')
const only = arg('--only') ? new Set(arg('--only')!.split(',').map((s) => s.trim())) : null
const dataFile = arg('--data') ?? path.join(process.cwd(), 'scripts/data/propertyguide-drafts-2026-12-23.json')
const cfg = ((await import('../payload.config')) as any).default
const { getPayload } = await import('payload')
const sharp = (await import('sharp')).default
const { mirrorToR2 } = await import('../src/lib/listing-import/mirror')
const SO = (await import('../src/collections/shared-fields')) as any
const payload = await getPayload({ config: cfg })

const TODAY = '2026-12-23'
const PROJECT_STATUS = ['Now Selling', 'Coming Soon', 'Under Construction', 'Launching Soon', 'Nearly Sold Out', 'Sold Out', 'Nearly Complete', 'Completed']
const AVAILABILITY_BADGES = ['Limited Units', 'Last Few Units']
const LOCATION_BADGES = ['Beachfront', 'Ocean View', 'City View', 'Mountain View', 'Nature View', 'Prime Location', 'Gated Community', 'Waterfront']
const MARKETING_BADGES = ['Premium', 'Luxury', 'Exclusive', 'Popular', 'Best Seller', 'Special Offer', 'Price Reduced', 'Early Bird', 'Investor Friendly', 'High Rental Potential', 'BOI Approved Project', 'Hospitality', 'Profit-Share Model', 'Rent Out or Hotel-Managed', 'Hotel Management Option', 'Fractional Ownership', 'Resort Apartments']
const KF_KEYS = ['general-features', 'building-structure', 'building-services', 'indoor', 'outdoor', 'interior', 'finishes', 'utilities', 'safety-security', 'sustainability']
const KF_LABEL: Record<string, string> = { 'general-features': 'General Features', 'building-structure': 'Building & Structure', 'building-services': 'Building Services', indoor: 'Indoor Features', outdoor: 'Outdoor Features', interior: 'Interior', finishes: 'Finishes', utilities: 'Utilities & Services', 'safety-security': 'Safety & Security', sustainability: 'Sustainability' }
const NEARBY = ['School', 'Hospital', 'Shopping', 'Restaurant', 'Transport', 'Landmark']
const PLAN_AVAILABILITY = ['Available', 'Limited', 'Sold Out']
const NOT_AMENITIES = ['Parking', 'Security', 'CCTV'] // owner: parking is the facts row (2026-12-09); security/CCTV are Key Features (2026-12-17)
const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36'

type Pair = [string, string?]
type NewDev = { slug: string; name: string; website?: string | null; logoUrl?: string | null; description: string; email?: string | null; phone?: string | null; location?: string | null
  socialLinks?: Record<string, string | null> | null; establishedYear?: number | null; officeHours?: { day: string; open: boolean; from?: string; to?: string }[] | null
  awards?: { title: string; issuer?: string; year?: string; description?: string; url?: string }[] | null; sourceUrls?: string[] | null }
type Plan = { planName: string; bedrooms: number; bathrooms: number; floorAreaSqFt: number; startingPriceLkr?: number | null; availability?: string | null; unitsInPlan?: number | null; unitsAvailable?: number | null
  interiorSizeSqFt?: number | null; balconySizeSqFt?: number | null; terraceSqFt?: number | null; floorRange?: string | null; image?: string | null }
type Spec = { pgSlug?: string; slug: string; name: string; developerSlug: string; type: string; status: string; statusNote?: string | null; constructionStatus?: string | null; constructionStageNote?: string | null
  isMoveInNow?: boolean; completionYear?: number | null; availabilityBadge?: string | null; locationBadges?: string[] | null; marketingBadges?: string[] | null
  location?: string | null; road?: string | null; city: string; district: string; province: string; neighborhoodSlug?: string | null; coordinates?: { lat: number; lng: number } | null
  floors?: number | null; units?: number | null; availableUnits?: number | null; carparkLevels?: number | null; bedrooms?: string | null; bathrooms?: string | null; floorAreaRange?: string | null
  parking?: string | null; ownership?: string | null; startingPriceLkr?: number | null; priceRange?: string | null; paymentPlan?: string | null
  summary: string; description: string; highlights: string[]; amenities?: Pair[] | null; keyFeatures?: { key?: string | null; label?: string | null; items: [string, string][] }[] | null
  floorPlans?: Plan[] | null; images: [string, string][]; brochureUrl?: string | null; videos?: [string, string][] | null; nearby?: [string, string, number | null][] | null
  contact?: { name?: string | null; email?: string | null; phone?: string | null; address?: string | null; hours?: string | null } | null; whatsapp?: string | null
  sourceUrl: string; referenceLinks?: [string, string, string?][] | null; todo?: string | null; pgUrl?: string | null
  // Other page sections (owner 2026-12-23: "make the listing also with sections and also floor plans").
  blockPlanImages?: [string, string][] | null; roadMapImages?: [string, string][] | null
  ownershipServices?: { group: string; items: [string, string][] }[] | null
  pricingDetails?: { paymentPlanItems?: string[] | null; downPayment?: string | null; installmentSchedule?: string | null; reservationDeposit?: string | null; bankingPartners?: string | null; financingOptions?: string | null; incentives?: string[] | null } | null
  constructionUpdates?: { date: string; image: string; note?: string | null }[] | null
  planDrawingsWithoutDetails?: [string, string][] | null }

const data = JSON.parse(fs.readFileSync(dataFile, 'utf8').replace(/^\uFEFF/, '')) as { newDevelopers?: NewDev[]; listings: Spec[] }
const kebab = (x: string) => x.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')
const n1 = (v: string) => v.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()
const clean = (o: Record<string, any>) => { for (const k of Object.keys(o)) if (o[k] === null || o[k] === undefined || o[k] === '' || (Array.isArray(o[k]) && !o[k].length)) delete o[k]; return o }
// selectWithOther fields: exact option (case/space-insensitive) or the "_other" free text.
const so = (o: Record<string, any>, name: string, opts: string[]) => { const v = o[name]; if (typeof v !== 'string' || !v) return; const hit = opts.find((x) => n1(x) === n1(v)); if (hit) { o[name] = hit; return } o[`${name}_other`] = v; delete o[name] }
const find = async (collection: string, slug: string) => ((await payload.find({ collection: collection as never, where: { slug: { equals: slug } }, limit: 1, overrideAccess: true, depth: 0 })).docs[0] as any) ?? null

async function getImage(url: string, referer: string, { keepAlpha = false } = {}) {
  const res = await fetch(url, { redirect: 'follow', headers: { 'User-Agent': UA, Referer: referer, Accept: 'image/avif,image/webp,image/png,image/jpeg,image/*;q=0.8,*/*;q=0.5' }, signal: AbortSignal.timeout(45_000) })
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  const buf = Buffer.from(await res.arrayBuffer())
  const meta = await sharp(buf).metadata().catch(() => null)
  if (!meta?.width) throw new Error(`not an image (${res.headers.get('content-type')})`)
  if (!keepAlpha && meta.width < 500) throw new Error(`too small (${meta.width}px wide)`)
  if (keepAlpha) {
    // Logos: SVGs are drawn large enough to stay sharp. A white logo on a transparent background would vanish on our white
    // developer cards, so it is put on the brand's dark ink colour instead.
    const src = () => (meta.format === 'svg' ? sharp(buf, { density: 300 }) : sharp(buf)).resize({ width: 800, withoutEnlargement: meta.format !== 'svg' })
    const { data, info } = await src().ensureAlpha().raw().toBuffer({ resolveWithObject: true })
    let sum = 0, seen = 0
    for (let i = 0; i < data.length; i += info.channels) if (data[i + 3] > 128) { sum += 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2]; seen++ }
    const light = seen > 0 && sum / seen > 225 && Boolean(meta.hasAlpha)
    return { buf: await (light ? src().flatten({ background: '#1f1f1f' }) : src()).png().toBuffer(), width: meta.width, light }
  }
  return { buf: await sharp(buf).flatten({ background: '#ffffff' }).resize({ width: 2400, withoutEnlargement: true }).jpeg({ quality: 86 }).toBuffer(), width: meta.width, light: false }
}

function problems(s: Spec, devSlugs: Set<string>, nbSlugs: Set<string>): string[] {
  const p: string[] = []
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(s.slug ?? '')) p.push(`bad slug "${s.slug}"`)
  if (!s.name?.trim()) p.push('no name')
  if (!devSlugs.has(s.developerSlug)) p.push(`unknown developer "${s.developerSlug}"`)
  if (!PROJECT_STATUS.includes(s.status)) p.push(`bad status "${s.status}"`)
  if (s.status === 'Sold Out') p.push('status Sold Out: sold-out projects are not added')
  if (s.constructionStatus && !SO.CONSTRUCTION_STATUS_OPTIONS.includes(s.constructionStatus)) p.push(`bad constructionStatus "${s.constructionStatus}"`)
  if (!SO.DISTRICT_OPTIONS.includes(s.district)) p.push(`bad district "${s.district}"`)
  if (!SO.PROVINCE_OPTIONS.includes(s.province)) p.push(`bad province "${s.province}"`)
  if (!s.city?.trim()) p.push('no city')
  if (s.neighborhoodSlug && !nbSlugs.has(s.neighborhoodSlug)) p.push(`unknown neighbourhood "${s.neighborhoodSlug}"`)
  if (s.availabilityBadge && !AVAILABILITY_BADGES.includes(s.availabilityBadge)) p.push(`bad availabilityBadge "${s.availabilityBadge}"`)
  for (const b of s.locationBadges ?? []) if (!LOCATION_BADGES.includes(b)) p.push(`bad location badge "${b}"`)
  for (const b of s.marketingBadges ?? []) if (!MARKETING_BADGES.includes(b)) p.push(`bad marketing badge "${b}"`)
  if (s.completionYear != null && (s.completionYear < 2015 || s.completionYear > 2035)) p.push(`odd completionYear ${s.completionYear}`)
  if (s.coordinates && !(s.coordinates.lat > 5.8 && s.coordinates.lat < 10 && s.coordinates.lng > 79.4 && s.coordinates.lng < 82)) p.push('coordinates outside Sri Lanka')
  if (!s.summary?.trim() || !s.description?.trim()) p.push('no summary/description')
  if (!Array.isArray(s.highlights) || s.highlights.length < 2) p.push('needs 2+ highlights')
  if (!Array.isArray(s.images) || !s.images.length) p.push('no images')
  for (const [url] of s.images ?? []) if (!/^https?:\/\//.test(url ?? '')) p.push(`bad image url "${url}"`)
  for (const [name] of s.amenities ?? []) {
    if (!(SO.AMENITY_NAME_OPTIONS as string[]).includes(name)) p.push(`amenity not in list "${name}"`)
    if (NOT_AMENITIES.includes(name)) p.push(`"${name}" must not be an amenity`)
  }
  for (const g of s.keyFeatures ?? []) {
    if (g.key && !KF_KEYS.includes(g.key)) p.push(`bad key feature category "${g.key}"`)
    if (!g.key && !g.label?.trim()) p.push('key feature group without key or label')
    if (!g.items?.length) p.push(`empty key feature group ${g.key ?? g.label}`)
    for (const [f, v] of g.items ?? []) if (!f?.trim() || !v?.trim() || n1(f) === n1(v)) p.push(`key feature item "${f}: ${v}" needs a field and a value that is not the field name`)
  }
  for (const fp of s.floorPlans ?? []) {
    if (!fp.planName || !(fp.bedrooms >= 0) || !(fp.bathrooms > 0) || !(fp.floorAreaSqFt > 0)) p.push(`floor plan "${fp.planName}" needs bedrooms, bathrooms and size`)
    if (fp.availability && !PLAN_AVAILABILITY.includes(fp.availability)) p.push(`bad plan availability "${fp.availability}"`)
  }
  for (const n of s.nearby ?? []) if (!NEARBY.includes(n[0]) || !n[1]) p.push(`bad nearby "${n.join(' | ')}"`)
  if (!/^https?:\/\//.test(s.sourceUrl ?? '')) p.push('no sourceUrl (developer page)')
  if (/propertyguide|ikman|lankapropertyweb|lamudi/i.test(s.sourceUrl ?? '')) p.push('sourceUrl must be the developer page, not a portal')
  for (const [url] of s.images ?? []) if (/propertyguide|ikman|lankapropertyweb|lamudi/i.test(url ?? '')) p.push(`portal image "${url}"`)
  if (!(typeof s.startingPriceLkr === 'number' || s.startingPriceLkr == null)) p.push('startingPriceLkr must be a number')
  for (const g of s.ownershipServices ?? []) {
    if (!(SO.OWNERSHIP_GROUP_OPTIONS as string[]).includes(g.group)) p.push(`bad Ownership & Services group "${g.group}"`)
    if (!g.items?.length) p.push(`empty Ownership & Services group ${g.group}`)
    for (const [f, v] of g.items ?? []) if (!f?.trim() || !v?.trim()) p.push(`Ownership & Services item "${f}: ${v}" needs a field and a value`)
  }
  for (const u of s.constructionUpdates ?? []) if (!/^\d{4}-\d{2}(-\d{2})?$/.test(u.date ?? '') || !/^https?:\/\//.test(u.image ?? '')) p.push(`construction update needs a date (YYYY-MM or YYYY-MM-DD) and an image URL`)
  for (const [url] of [...(s.blockPlanImages ?? []), ...(s.roadMapImages ?? [])]) if (!/^https?:\/\//.test(url ?? '') || /propertyguide|ikman|lankapropertyweb|lamudi/i.test(url)) p.push(`bad plan/map image url "${url}"`)
  return p
}

const existingDevs = (await payload.find({ collection: 'developers', depth: 0, limit: 2000, pagination: false, overrideAccess: true })).docs as any[]
const devBySlug = new Map<string, any>(existingDevs.map((d) => [d.slug, d]))
const newDevs = new Map<string, NewDev>()
for (const d of data.newDevelopers ?? []) if (!devBySlug.has(d.slug)) newDevs.set(d.slug, d)
const nbs = (await payload.find({ collection: 'neighborhoods', depth: 0, limit: 2000, pagination: false, overrideAccess: true })).docs as any[]
const nbBySlug = new Map<string, any>(nbs.map((n) => [n.slug, n]))
const devSlugs = new Set([...devBySlug.keys(), ...newDevs.keys()])

const listings = data.listings.filter((s) => !only || only.has(s.slug))
let bad = 0
for (const s of listings) { const p = problems(s, devSlugs, new Set(nbBySlug.keys())); if (p.length) { bad++; console.log(`PROBLEM ${s.slug}: ${p.join('; ')}`) } }
const dupSlugs = listings.map((s) => s.slug).filter((x, i, a) => a.indexOf(x) !== i)
if (dupSlugs.length) { bad++; console.log('PROBLEM duplicate slugs in data:', dupSlugs.join(', ')) }
if (bad) { console.log(`${bad} listing(s) with problems: fix the data file first.`); process.exit(1) }

// Developers first (only those a listing to be created uses).
const usedDevSlugs = new Set(listings.map((s) => s.developerSlug))
for (const d of newDevs.values()) {
  if (!usedDevSlugs.has(d.slug)) continue
  let logo: string | undefined
  let lightLogo = false
  if (d.logoUrl && checkImages) {
    try { const img = await getImage(d.logoUrl, d.website ?? d.logoUrl, { keepAlpha: true }); lightLogo = img.light; logo = apply ? await mirrorToR2(`logos/developers/${d.slug}-logo.png`, img.buf, 'image/png') : 'ok' } catch (e: any) { console.log(`  logo failed for ${d.slug}: ${e.message}`) }
  }
  console.log(`developer NEW ${d.slug} "${d.name}" | logo ${logo ? (lightLogo ? 'yes (white logo, put on a dark background)' : 'yes') : !d.logoUrl ? 'none' : checkImages ? 'FAILED' : 'not tested'} | ${d.website ?? 'no website'} | hidden until publish`)
  if (!apply) continue
  const social = clean({ ...(d.socialLinks ?? {}) })
  const rec: any = await payload.create({ collection: 'developers', overrideAccess: true, data: clean({
    slug: d.slug, name: d.name, logo, description: d.description, contact_email: d.email, contact_phone: d.phone, website: d.website, location: d.location,
    socialLinks: Object.keys(social).length ? social : undefined, establishedYear: d.establishedYear ?? undefined,
    officeHours: (d.officeHours ?? []).filter((h) => DAYS.includes(h.day)).map((h) => clean({ day: h.day, open: !!h.open, from: h.from, to: h.to })),
    awards: (d.awards ?? []).filter((a) => a.title).map((a) => clean({ title: a.title, issuer: a.issuer, year: a.year, description: a.description, url: a.url })),
    hide_from_site: true,
    referenceLinks: [...(d.website ? [{ label: 'Developer website', url: d.website, note: `Read ${TODAY}.` }] : []), ...(d.sourceUrls ?? []).filter((u) => u && u !== d.website).map((u) => ({ label: 'Developer page', url: u, note: `Read ${TODAY}.` }))],
  }) as never })
  devBySlug.set(d.slug, rec)
  console.log(`  created developer ${rec.id} (hidden)`)
}

const summary: string[] = []
// --out <file>: a JSON list of the drafts created (used for the owner's list by developer).
const createdList: { slug: string; id: number | string; developer: string; hero: string | null; gallery: number; plans: number; amenities: number; keyFeatureGroups: number; photoProblems: string[] }[] = []
for (const s of listings) {
  if (await find('projects', s.slug)) { console.log(`exists, skipped: ${s.slug}`); summary.push(`SKIP ${s.slug} (exists)`); continue }
  const sameName = (await payload.find({ collection: 'projects', where: { name: { equals: s.name } }, limit: 1, overrideAccess: true, depth: 0 })).docs[0] as any
  if (sameName) { console.log(`same name exists (${sameName.slug}), skipped: ${s.slug}`); summary.push(`SKIP ${s.slug} (same name as ${sameName.slug})`); continue }
  const dev = devBySlug.get(s.developerSlug)
  const nb = s.neighborhoodSlug ? nbBySlug.get(s.neighborhoodSlug) : null
  const referer = s.sourceUrl
  // Photos: download, check, convert to JPEG, copy to our storage (never hot-link the developer's site).
  const gallery: { label: string; image: string }[] = []
  const usedKeys = new Set<string>()
  const failed: string[] = []
  if (checkImages) {
    for (const [url, label] of s.images) {
      try {
        const img = await getImage(url, referer)
        let key = `${s.slug}_${kebab(label) || 'photo'}`
        for (let i = 2; usedKeys.has(key); i++) key = `${s.slug}_${kebab(label) || 'photo'}-${i}`
        usedKeys.add(key)
        gallery.push({ label, image: apply ? await mirrorToR2(`projects/${s.slug}/gallery/${key}.jpg`, img.buf, 'image/jpeg') : url })
      } catch (e: any) { failed.push(`${label} (${e.message})`) }
    }
  }
  // Block/master plans and location maps go to their own lists (never the hero or gallery, owner rule).
  const mirrorList = async (list: [string, string][] | null | undefined, folder: string) => {
    const out: { label: string; image: string }[] = []
    if (!checkImages) return out
    for (const [url, label] of list ?? []) {
      try { const img = await getImage(url, referer); out.push({ label, image: apply ? await mirrorToR2(`projects/${s.slug}/${folder}/${s.slug}_${kebab(label) || folder}-${out.length + 1}.jpg`, img.buf, 'image/jpeg') : url }) } catch (e: any) { failed.push(`${folder} ${label} (${e.message})`) }
    }
    return out
  }
  const blockPlans = await mirrorList(s.blockPlanImages, 'block-plans')
  const roadMaps = await mirrorList(s.roadMapImages, 'maps')
  const updates: { date: string; image: string; note?: string }[] = []
  for (const u of s.constructionUpdates ?? []) {
    if (!checkImages) break
    try { const img = await getImage(u.image, referer); updates.push(clean({ date: u.date.length === 7 ? `${u.date}-01` : u.date, image: apply ? await mirrorToR2(`projects/${s.slug}/progress/${s.slug}_${u.date}-${updates.length + 1}.jpg`, img.buf, 'image/jpeg') : u.image, note: u.note }) as any) } catch (e: any) { failed.push(`progress photo ${u.date} (${e.message})`) }
  }
  const plans: any[] = []
  for (const fp of s.floorPlans ?? []) {
    let image: string | undefined
    if (fp.image && checkImages) {
      try { const img = await getImage(fp.image, referer); image = apply ? await mirrorToR2(`projects/${s.slug}/floor-plans/${s.slug}_${kebab(fp.planName)}.jpg`, img.buf, 'image/jpeg') : fp.image } catch (e: any) { failed.push(`plan ${fp.planName} drawing (${e.message})`) }
    }
    plans.push(clean({ planName: fp.planName, bedrooms: fp.bedrooms, bathrooms: fp.bathrooms, floorAreaSqFt: fp.floorAreaSqFt, interiorSizeSqFt: fp.interiorSizeSqFt, balconySizeSqFt: fp.balconySizeSqFt,
      terraceSqFt: fp.terraceSqFt, floorRange: fp.floorRange, startingPriceLkr: fp.startingPriceLkr ?? 0, availability: fp.availability ?? 'Available', unitsInPlan: fp.unitsInPlan, unitsAvailable: fp.unitsAvailable, image }))
  }
  const line = `${s.slug}: ${newDevs.has(s.developerSlug) ? 'NEW dev ' + s.developerSlug : dev ? s.developerSlug : '?'} | ${s.status}${s.constructionStatus ? '/' + s.constructionStatus : ''} | nb ${nb?.slug ?? 'NONE'} | photos ${checkImages ? gallery.length + '/' + s.images.length : s.images.length + ' (not tested)'} | plans ${plans.length} | amenities ${(s.amenities ?? []).length} | key features ${(s.keyFeatures ?? []).reduce((a, g) => a + g.items.length, 0)} | price ${s.startingPriceLkr ? s.startingPriceLkr.toLocaleString('en-US') : 'Contact'} | pin ${s.coordinates ? 'yes' : 'no'} | nearby ${(s.nearby ?? []).length} | ownership ${(s.ownershipServices ?? []).reduce((a, g) => a + g.items.length, 0)} | block plans ${(s.blockPlanImages ?? []).length} | maps ${(s.roadMapImages ?? []).length} | drawings without sizes ${(s.planDrawingsWithoutDetails ?? []).length}`
  console.log(line + (failed.length ? `\n  photo problems: ${failed.join('; ')}` : ''))
  summary.push(line)
  if (!apply) continue
  if (!gallery.length) { console.log(`  NOT CREATED ${s.slug}: no photo could be copied`); summary.push(`FAIL ${s.slug} (no photos)`); continue }
  const doc: Record<string, any> = clean({
    slug: s.slug, name: s.name, developer: dev.id, isPublished: false, type: s.type, status: s.status, statusNote: s.statusNote, constructionStatus: s.constructionStatus,
    constructionStageNote: s.constructionStageNote, isMoveInNow: !!s.isMoveInNow, completionYear: s.completionYear, availabilityBadge: s.availabilityBadge,
    locationBadges: s.locationBadges, marketingBadges: s.marketingBadges,
    location: s.location, road: s.road, city: s.city, district: s.district, province: s.province,
    coordinates: s.coordinates ? { lat: s.coordinates.lat, lng: s.coordinates.lng } : undefined,
    floors: s.floors, units: s.units, availableUnits: s.availableUnits, carparkLevels: s.carparkLevels, bedrooms: s.bedrooms, bathrooms: s.bathrooms, floorAreaRange: s.floorAreaRange,
    parking: s.parking, ownership: s.ownership, startingPriceLkr: s.startingPriceLkr ?? 0, priceRange: s.priceRange || (s.startingPriceLkr ? undefined : 'Contact for pricing'), paymentPlan: s.paymentPlan,
    summary: s.summary, description: s.description, highlights: s.highlights,
    amenities: (s.amenities ?? []).map(([name, description]) => (description ? { name, description } : { name })),
    unitFeatures: (s.keyFeatures ?? []).map((g) => ({ ...(g.key ? { key: g.key, label: KF_LABEL[g.key] } : { key: null, key_other: g.label, label: g.label }), items: g.items.map(([f, v]) => ({ field: null, field_other: f, value: null, value_other: v })) })),
    ownershipServices: (s.ownershipServices ?? []).map((g) => ({ key: g.group, items: g.items.map(([f, v]) => {
      const hit = (SO.OWNERSHIP_FIELD_OPTIONS as string[]).find((x) => n1(x) === n1(f))
      return hit ? { field: hit, value: v } : { field: null, field_other: f, value: v }
    }) })),
    paymentPlanItems: s.pricingDetails?.paymentPlanItems, downPayment: s.pricingDetails?.downPayment, installmentSchedule: s.pricingDetails?.installmentSchedule,
    reservationDeposit: s.pricingDetails?.reservationDeposit, bankingPartners: s.pricingDetails?.bankingPartners, financingOptions: s.pricingDetails?.financingOptions,
    incentives: s.pricingDetails?.incentives, pricingUpdated: s.startingPriceLkr || (s.floorPlans ?? []).some((p) => p.startingPriceLkr) ? `Checked on the developer's site ${TODAY}` : undefined,
    blockPlanImages: blockPlans, roadMapImages: roadMaps, constructionUpdates: updates,
    floorPlans: plans, heroImage: gallery[0].image, gallery, brochureUrl: s.brochureUrl,
    videos: (s.videos ?? []).map(([label, embedUrl]) => ({ label, embedUrl })),
    nearby: (s.nearby ?? []).map(([category, name, distanceKm]) => clean({ category, name, distanceKm })),
    contact: s.contact ? clean({ ...s.contact }) : undefined, socialLinks: s.whatsapp ? { whatsapp: s.whatsapp } : undefined,
    sourceUrl: s.sourceUrl,
    referenceLinks: [...(s.referenceLinks ?? []).map(([label, url, note]) => clean({ label, url, note: note ?? `Read ${TODAY}.` })), ...(s.pgUrl ? [{ label: 'PropertyGuide page (the list only, not a source)', url: s.pgUrl, note: `Read ${TODAY}.` }] : [])],
  })
  if (doc.contact && !Object.keys(doc.contact).length) delete doc.contact
  if (nb) { doc.neighborhood = nb.id; doc.neighborhoodSlug = nb.slug }
  so(doc, 'city', SO.CITY_OPTIONS); so(doc, 'type', SO.PROJECT_TYPE_OPTIONS); so(doc, 'ownership', SO.OWNERSHIP_OPTIONS); so(doc, 'constructionStatus', SO.CONSTRUCTION_STATUS_OPTIONS); so(doc, 'availabilityBadge', AVAILABILITY_BADGES)
  let created: any = null
  for (let attempt = 0; attempt < 6 && !created; attempt++) {
    try { created = await payload.create({ collection: 'projects', data: doc as never, overrideAccess: true }) } catch (e: any) {
      const badFields = [...new Set((e?.data?.errors ?? []).map((x: any) => String(x.path ?? '').split('.')[0]).filter(Boolean))] as string[]
      if (!badFields.length || badFields.some((f) => ['slug', 'name', 'developer'].includes(f))) throw e
      console.log(`  VALIDATION dropping ${badFields.join(',')}: ${JSON.stringify(e.data.errors).slice(0, 300)}`); for (const f of badFields) delete doc[f]
      summary.push(`  ${s.slug}: dropped ${badFields.join(',')}`)
    }
  }
  if (!created) { console.log(`  NOT CREATED ${s.slug}: validation kept failing`); summary.push(`FAIL ${s.slug} (validation)`); continue }
  createdList.push({ slug: s.slug, id: created.id, developer: s.developerSlug, hero: created.heroImage ?? null, gallery: created.gallery?.length ?? 0, plans: created.floorPlans?.length ?? 0, amenities: created.amenities?.length ?? 0, keyFeatureGroups: created.unitFeatures?.length ?? 0, photoProblems: failed })
  const todo = [`Created ${TODAY} as a DRAFT (owner: "make all the listings and I will check and confirm it"). Facts, photos and plans are from the developer's own page: ${s.sourceUrl}`,
    newDevs.has(s.developerSlug) ? `New developer profile "${dev.name}" was created HIDDEN from the public site: un-hide it when this listing is published.` : '',
    failed.length ? `Photos that could not be copied: ${failed.join('; ')}.` : '',
    (s.planDrawingsWithoutDetails ?? []).length ? `Plan drawings on the developer's site without bedrooms/bathrooms/size (not added, owner rule): ${s.planDrawingsWithoutDetails!.map(([u, l]) => `${l} ${u}`).join(' ; ')}` : '',
    s.todo ?? ''].filter(Boolean).join('\n')
  await payload.create({ collection: 'listing-todos', overrideAccess: true, data: { title: `${s.name}: draft from the developer's site, check before publishing`, listingType: 'project', project: created.id, notes: todo, sourceLinks: [s.sourceUrl, s.brochureUrl].filter(Boolean).join('\n') } as never })
  console.log(`  created ${created.id} ${s.slug} | published: ${created.isPublished} | gallery ${created.gallery?.length} | plans ${created.floorPlans?.length} | amenities ${created.amenities?.length} | key feature groups ${created.unitFeatures?.length}`)
}
if (arg('--out') && apply) fs.writeFileSync(arg('--out')!, JSON.stringify(createdList, null, 1))
console.log('\nSUMMARY\n' + summary.join('\n'))
console.log(apply ? 'APPLIED' : checkImages ? 'DRY RUN (photos tested)' : 'DRY RUN')
process.exit(0)
