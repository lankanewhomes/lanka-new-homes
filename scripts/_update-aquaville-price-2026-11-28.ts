/* eslint-disable @typescript-eslint/no-explicit-any -- one-off script */
// Prime Aquaville Weliwita: price per perch brought in line with the developer's own website (checked 2026-11-28): "1,400,000 LKR per perch upwards".
// Our record said 1,375,000.  PowerShell:  $env:NODE_ENV='production'; npx tsx scripts/_update-aquaville-price-2026-11-28.ts
import path from 'node:path'
import { config as loadEnv } from 'dotenv'
loadEnv({ path: path.join(process.cwd(), '.env.local') })
const cfg = ((await import('../payload.config')) as any).default
const { getPayload } = await import('payload')
const payload = await getPayload({ config: cfg })
const land = (await payload.find({ collection: 'lands', where: { slug: { equals: 'prime-aquaville-weliwita' } }, limit: 1, depth: 0, overrideAccess: true } as any)).docs[0] as any
if (!land) throw new Error('prime-aquaville-weliwita missing')
console.log('before', land.pricePerPerchLkrMin)
if (land.pricePerPerchLkrMin !== 1400000) await payload.update({ collection: 'lands', id: land.id, data: { pricePerPerchLkrMin: 1400000 } as any, overrideAccess: true })
const after = (await payload.findByID({ collection: 'lands', id: land.id, depth: 0, overrideAccess: true } as any)) as any
console.log('after', after.pricePerPerchLkrMin)
process.exit(0)
