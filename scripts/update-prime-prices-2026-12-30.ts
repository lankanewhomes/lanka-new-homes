/* eslint-disable @typescript-eslint/no-explicit-any -- one-off update script */
// Owner, 2026-12-30: "For prime residents, check the website for the prices. Do not take prices from anywhere else.
// Just take it from their main website." Starting prices read on https://www.primeresidencies.lk/residencies/ (each project page agrees).
// Sets startingPriceLkr only where ours differs; prints the old value. Dry run by default; --apply writes.
import path from 'node:path'
import { config as loadEnv } from 'dotenv'
loadEnv({ path: path.join(process.cwd(), '.env.local') })
const apply = process.argv.includes('--apply')
const cfg = ((await import('../payload.config')) as any).default
const { getPayload } = await import('payload')
const payload = await getPayload({ config: cfg })
const PRICES: Record<string, number> = {
  'the-elizabeth-colombo-07': 129750000, 'the-prime-colombo-colombo-09': 50000000, 'the-golf-colombo-08': 140000000,
  'mon-vie-colombo-05': 90000000, 'the-seasons-colombo-08': 132000000, 'j-adore-negombo': 52000000,
  'the-colombo-border-peliyagoda': 48000000, 'the-grand-ward-place-colombo-07': 135000000,
  'beachfront-phase-ii-uswetakeiyawa': 57500000, 'beachfront-phase-i-uswetakeiyawa': 49500000, 'the-palace-gampaha': 27500000,
}
for (const [slug, price] of Object.entries(PRICES)) {
  const p: any = (await payload.find({ collection: 'projects', where: { slug: { equals: slug } }, depth: 0, limit: 1, overrideAccess: true })).docs[0]
  if (!p) { console.log(`NOT FOUND ${slug}`); continue }
  if (p.startingPriceLkr === price) { console.log(`same ${slug} ${price}`); continue }
  console.log(`CHANGE ${slug} ${p.startingPriceLkr} -> ${price}`)
  if (apply) await payload.update({ collection: 'projects', id: p.id, data: { startingPriceLkr: price } as any, overrideAccess: true })
}
process.exit(0)
