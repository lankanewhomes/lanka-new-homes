/* eslint-disable @typescript-eslint/no-explicit-any -- one-off script */
// VIMAN Ja-Ela: starting price set to 33,000,000 on the owner's instruction (2026-12-01), matching the developer's website ("STARTING PRICE LKR 33,000,000 UPWARDS"). Our record said 34,800,000.
// PowerShell:  $env:NODE_ENV='production'; npx tsx scripts/_update-viman-price-2026-12-01.ts
import path from 'node:path'
import { config as loadEnv } from 'dotenv'
loadEnv({ path: path.join(process.cwd(), '.env.local') })
const cfg = ((await import('../payload.config')) as any).default
const { getPayload } = await import('payload')
const payload = await getPayload({ config: cfg })
const p = (await payload.find({ collection: 'projects', where: { slug: { equals: 'viman-ja-ela-apartments' } }, limit: 1, depth: 0, overrideAccess: true } as any)).docs[0] as any
if (!p) throw new Error('viman-ja-ela-apartments missing')
console.log('before', p.startingPriceLkr, '|', p.priceRange)
const data: any = { startingPriceLkr: 33000000 }
if (p.priceRange && /34[.,]?8/.test(p.priceRange)) data.priceRange = 'From Rs. 33,000,000'
if (p.startingPriceLkr !== 33000000 || data.priceRange) await payload.update({ collection: 'projects', id: p.id, data, overrideAccess: true })
const a = (await payload.findByID({ collection: 'projects', id: p.id, depth: 0, overrideAccess: true } as any)) as any
console.log('after', a.startingPriceLkr, '|', a.priceRange)
process.exit(0)
