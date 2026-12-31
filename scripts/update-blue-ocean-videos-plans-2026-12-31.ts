/* eslint-disable @typescript-eslint/no-explicit-any -- one-off update script */
// Owner, 2026-12-31: "also check all blue ocean geroup lotings witht he website". Compared every Blue Ocean listing with
// blueoceangroup.lk (project data read from the site on 2026-12-31). Floors and homes match everywhere except Kandyan Crown
// (site: 4 residential floors, 14 apartments; we had 5 and 20). This adds, only where the listing has none yet, the
// developer's project film (YouTube) and its typical floor plan drawings (as block plans), and fixes Kandyan Crown's numbers.
//   $env:NODE_ENV="production"; npx tsx scripts/update-blue-ocean-videos-plans-2026-12-31.ts [--apply]
import path from 'node:path'
import { config as loadEnv } from 'dotenv'
loadEnv({ path: path.join(process.cwd(), '.env.local') })
const apply = process.argv.includes('--apply')
const cfg = ((await import('../payload.config')) as any).default
const { getPayload } = await import('payload')
const sharp = (await import('sharp')).default
const { mirrorToR2 } = await import('../src/lib/listing-import/mirror')
const payload = await getPayload({ config: cfg })
const I = 'https://images.blueoceangroup.lk/images/'
const YT = (id: string) => `https://www.youtube.com/embed/${id}`
const kebab = (x: string) => x.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')
const DATA: Record<string, { video?: string; plans?: [string, string][] }> = {
  'royal-edge-colombo-06': { video: 'kqh3OmXXjBY' },
  'blue-ocean-waves-colombo-03': { video: '_HRNYBJ1lOw', plans: [['19th Lane typical floor plan', '19th%20Lane%20FLoor.jpg']] },
  'seaview-heights-mount-lavinia': { video: 'WTYc7DV5CYs', plans: [['Hotel Road typical floor plan', 'Hotel%20Road%20Floor%20Plan.jpg']] },
  'layards-breeze-colombo-04': { video: 'UFXECDwoDNI', plans: [['Layards Road typical floor plan', 'Layards%20Floor%20Plan.jpg']] },
  'glenhaven-nuwara-eliya': { video: 'Dr7XaQIl7YE', plans: [['Glenfall Road typical floor plan', 'Glenfall%20Floor%20Plan.jpg']] },
  'kandyan-crown-kandy': { video: '-Uva9dT3P5w', plans: [['Kandyan Crown floor plan', 'kandyan-crown/Kandyan_Crown_Floorplan.webp']] },
  'grand-lavinia-mount-lavinia': { video: 'W_EC2fE9N3k', plans: [['De Saram Road typical floor plan 01', 'De%20Saram%20Floor%20Plan-01.jpg'], ['De Saram Road typical floor plan 02', 'De%20Saram%20Floor%20Plan-02.jpg']] },
  'havelock-signature-colombo-05': { video: 'KLMABLD-4DY', plans: [['Havelock Place typical floor plan 01', 'Havelock%20Floor%20Plan-01.jpg'], ['Havelock Place typical floor plan 02', 'Havelock%20Floor%20Plan-02.jpg']] },
  'yarl-royal-palace-jaffna': { video: 'Mdu2gXEIMNs', plans: [['Yarl Royal Palace typical floor plan', 'Yarl%20Royal%20Floor%20Plan.jpg']] },
  'ministry-of-residencies-pitakotte': { video: 'AWSMFI9LXZc', plans: [['The Ministry of Residencies floor plan', 'kotte/kotte_floor_plan.webp']] },
  'jayasinghe-road-colombo-05': { video: 'eE2f6lT3Ia4', plans: [['Jayasinghe Road typical floor plan', 'jayasif-1024x794.jpg']] },
  'ramanathan-avenue-dehiwala': { plans: [['Ramanathan Avenue floor plan', 'Ramanathan-avenue/ramanathan-avenue-floor-plan.jpeg']] },
  'king-alfred-palace-colombo-03': { video: '43UL7vrRlac' },
  'blue-ocean-barnes-avenue-mount-lavinia': { video: 'nmHhdft1Xg4' },
  'blue-ocean-de-alwis-avenue-mount-lavinia': { video: 'qlPPxcsOI7c' },
  'blue-ocean-gregorys-road-colombo-07': { video: '2UICPN7bd-U' },
  'blue-ocean-moors-road-colombo-06': { video: '_svZyENIIkE' },
  'blue-ocean-havelock-road-colombo-05': { video: 'o0s6vQ6Hqpk' },
  'blue-ocean-frankfurt-place-colombo-04': { video: 'UImDWAFtiNU' },
  'blue-ocean-railway-avenue-nugegoda': { video: '674I-yJZGRU' },
  'blue-ocean-siripala-road-mount-lavinia': { video: 'm_XsrHrLw7s' },
  'blue-ocean-retreat-road-colombo-04': { video: '-s54DQ8hiX4' },
  'blue-ocean-galle-road-colombo-03': { video: '3CcsH9eLv0o' },
  'blue-ocean-college-avenue-mount-lavinia': { video: 'nhNd0_qYJxc' },
  'blue-ocean-templers-road-mount-lavinia': { video: 'E6QpcGIDhEs' },
  'blue-ocean-samudra-mawatha-mount-lavinia': { video: '0H-k0NUVRE4' },
}
let vids = 0, plans = 0
for (const [slug, d] of Object.entries(DATA)) {
  const p: any = (await payload.find({ collection: 'projects', where: { slug: { equals: slug } }, depth: 0, limit: 1, overrideAccess: true })).docs[0]
  if (!p) { console.log('MISSING', slug); continue }
  const set: any = {}
  if (d.video && !(p.videos ?? []).length) { set.videos = [{ label: `${p.name} project film`, embedUrl: YT(d.video) }]; vids++ }
  const addPlans = d.plans && !(p.blockPlanImages ?? []).length
  if (slug === 'kandyan-crown-kandy') {
    set.floors = 4; set.units = 14
    for (const k of ['summary', 'description']) if (typeof p[k] === 'string') set[k] = p[k].replace(/\b20 (luxury |condominium )*(apartments|residences|units)/gi, (m: string) => m.replace('20', '14')).replace(/\b(five|5) (residential )?floors/gi, 'four $2floors')
    if (Array.isArray(p.highlights)) set.highlights = p.highlights.map((h: string) => h.replace(/\b20 /, '14 ').replace(/\b(five|5) (residential )?floors/i, 'four $2floors'))
  }
  console.log(slug, '| video', !!set.videos, '| plans', addPlans ? d.plans!.length : 0, slug === 'kandyan-crown-kandy' ? `| ${p.floors}/${p.units} -> 4/14` : '')
  if (!apply || (!Object.keys(set).length && !addPlans)) continue
  if (addPlans) {
    set.blockPlanImages = []
    for (const [label, file] of d.plans!) {
      const r = await fetch(I + file, { headers: { 'User-Agent': 'Mozilla/5.0' } }); if (!r.ok) { console.log('  image failed', file, r.status); continue }
      const buf = await sharp(Buffer.from(await r.arrayBuffer())).flatten({ background: '#ffffff' }).resize({ width: 2400, withoutEnlargement: true }).jpeg({ quality: 86 }).toBuffer()
      set.blockPlanImages.push({ label, image: await mirrorToR2(`projects/${slug}/block-plans/${slug}_${kebab(label)}.jpg`, buf, 'image/jpeg') })
      plans++
    }
  }
  await payload.update({ collection: 'projects', id: p.id, data: set, overrideAccess: true })
}
console.log(apply ? 'saved' : 'DRY RUN', '| videos', vids, '| plan drawings', plans)
process.exit(0)
