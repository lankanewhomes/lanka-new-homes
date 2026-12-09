/* eslint-disable @typescript-eslint/no-explicit-any -- one-off script */
// Owner, 2026-12-09: the UDA developer page sidebar shows "48 Years of experience" (the UDA's own housing site prints YEARS OF EXPERIENCE 48; Law No. 41 of 1978).
// Sets siteStats.years = "48" on developer 77 and keeps any other stat. Dry run by default.
//   NODE_ENV=production npx tsx scripts/set-uda-years-of-experience-2026-12-09.ts [--apply]
import path from 'node:path'
import { config as loadEnv } from 'dotenv'
loadEnv({ path: path.join(process.cwd(), '.env.local') })
const apply = process.argv.includes('--apply')
const cfg = ((await import('../payload.config')) as any).default
const { getPayload } = await import('payload')
const payload = await getPayload({ config: cfg })
const d: any = await payload.findByID({ collection: 'developers', id: 77, depth: 0, overrideAccess: true })
if (d.slug !== 'urban-development-authority') throw new Error('unexpected developer')
console.log('siteStats now', JSON.stringify(d.siteStats), '| established', d.establishedYear)
if (apply) {
  await payload.update({ collection: 'developers', id: 77, data: { siteStats: { ...(d.siteStats ?? {}), years: '48' } } as never, overrideAccess: true })
  const a: any = await payload.findByID({ collection: 'developers', id: 77, depth: 0, overrideAccess: true }); console.log('saved', JSON.stringify(a.siteStats))
}
process.exit(0)
