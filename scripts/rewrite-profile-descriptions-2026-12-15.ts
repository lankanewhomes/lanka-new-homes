/* eslint-disable @typescript-eslint/no-explicit-any -- one-off data script */
// Owner request 2026-12-15 (site audit): descriptions copied from the companies' own websites (first person "We", vision and mission
// blocks, brand copy) are rewritten in our own words, third person, same facts. Five profiles had this: prime-lands, capitol-developers,
// groundworth-group (developers), sanken-construction (construction company), pt-group-architects (architect). The others were already
// worded as "X says ...". The original text of each is saved to scripts/backups/profile-descriptions-before-2026-12-15.json first.
// Idempotent. Dry run by default.   NODE_ENV=production npx tsx scripts/rewrite-profile-descriptions-2026-12-15.ts [--apply]
import path from 'node:path'
import fs from 'node:fs'
import { config as loadEnv } from 'dotenv'
loadEnv({ path: path.join(process.cwd(), '.env.local') })
const apply = process.argv.includes('--apply')
const cfg = ((await import('../payload.config')) as any).default
const { getPayload } = await import('payload')
const p = await getPayload({ config: cfg })

const REWRITES: { collection: string; slug: string; description: string }[] = [
  { collection: 'developers', slug: 'prime-lands', description: "Prime Lands (Pvt) Ltd is a Colombo real estate group founded about 30 years ago with four employees. It sells residential land and also builds houses and apartments, through group companies covering land, houses, finance and condominiums. It says it has served more than 300,000 customers and offers buyers support services such as legal and financial assistance. Its stated portfolio is houses (6 ongoing, 28 completed) and apartments (8 ongoing, 42 completed). The group describes its vision as creating a better place on earth." },
  { collection: 'developers', slug: 'capitol-developers', description: "Capitol Developers Ltd. is a Colombo property developer launched in 2012 (incorporated on 2 February 2012, company registration PB 5002). It is part of the Sanken Group, which is rooted in Japan's Mitsui Construction Company. The group's businesses range from ready-mix concrete and piling to design and construction and machinery, and Capitol says this support lets it handle high-rise projects from the first design to completion. It states that it aims to be the most trusted developer in Sri Lanka, buying land in prime locations, building sustainably and giving buyers value for money." },
  { collection: 'developers', slug: 'groundworth-group', description: "Groundworth Group is a Battaramulla firm that helps clients buy, build and invest in property, with a focus on land that has clear legal title, good access and secure neighbourhoods. It says every property passes a five-step check: legal verification by senior attorneys, review by chartered architects, a quality benchmark, a proximity assessment and a growth-potential analysis. It was founded by Kasun Jeevanath Andrahennadi (Co-Founder and Managing Director) with Hans Christian Gut (Co-Founder and Director) and Lalith Andrahennadi (Director and Attorney-at-Law), and received a Special Recognition for Land Investments at the Asia Property Awards (Sri Lanka) 2025." },
  { collection: 'construction-companies', slug: 'sanken-construction', description: "Sanken Constructions (Pvt) Ltd was incorporated in 1977 and is a building construction company rooted in Japan's Mitsui Construction Company. It says it has about 40 years of experience and more than 400 completed large projects, including high-rise buildings in Colombo and overseas. Its group is backward integrated, covering ready-mix concrete, piling, design and construction, and machinery, so it can build without relying on outside firms for those services. Its stated aim is to be Sri Lanka's leading construction service provider." },
  { collection: 'architects', slug: 'pt-group-architects', description: "P&T Group is a global architecture and design firm that has been in business since 1868 and has an office in Singapore. It says it employs more than 1,600 architects, engineers, urban designers and interior designers, working in over 70 cities on more than 10 million square metres of floor area a year." },
]

const backup: any[] = []
for (const r of REWRITES) {
  const x: any = (await p.find({ collection: r.collection as never, where: { slug: { equals: r.slug } } as never, limit: 1, overrideAccess: true, depth: 0 })).docs[0]
  if (!x) { console.log('missing', r.slug); continue }
  backup.push({ collection: r.collection, slug: r.slug, id: x.id, description: x.description })
  console.log(r.slug, ':', (x.description || '').length, '->', r.description.length, x.description === r.description ? '(already done)' : '')
}
if (apply) {
  const file = path.join('scripts', 'backups', 'profile-descriptions-before-2026-12-15.json')
  if (!fs.existsSync(file)) fs.writeFileSync(file, JSON.stringify(backup, null, 1))
  for (const r of REWRITES) {
    const b = backup.find((x) => x.slug === r.slug)
    if (!b || b.description === r.description) continue
    await p.update({ collection: r.collection as never, id: b.id, data: { description: r.description } as never, overrideAccess: true })
  }
}
console.log(apply ? 'applied' : 'DRY RUN')
process.exit(0)
