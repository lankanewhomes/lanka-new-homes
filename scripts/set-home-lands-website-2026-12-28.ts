/* eslint-disable @typescript-eslint/no-explicit-any -- one-off script */
// Owner, 2026-12-28: "add homelands.lk for lands." The Home Lands page (developer id 16, info@homelands.lk) had no website, so it could never get
// Verified. Fills in the website only when it is empty. Home Lands Skyline (id 69) is not touched. Dry run by default.
//   NODE_ENV=production npx tsx scripts/set-home-lands-website-2026-12-28.ts [--apply]
import path from 'node:path'
import { config as loadEnv } from 'dotenv'
loadEnv({ path: path.join(process.cwd(), '.env.local') })
const { checkEmailAgainstWebsite } = await import('../src/lib/developer-domain-verification')
const apply = process.argv.includes('--apply')
const cfg = ((await import('../payload.config')) as any).default
const { getPayload } = await import('payload')
const payload = await getPayload({ config: cfg })
const WEBSITE = 'https://www.homelands.lk'
const read = async (): Promise<any> => payload.findByID({ collection: 'developers', id: 16, depth: 0, overrideAccess: true })
const before = await read()
if (before.contact_email !== 'info@homelands.lk') throw new Error('unexpected developer')
console.log('before', before.name, before.slug, '| website', before.website, '| accepted:', checkEmailAgainstWebsite(before.contact_email, before.website, before.extra_email_domains).ok)
if (apply && !before.website) {
  await payload.update({ collection: 'developers', id: 16, data: { website: WEBSITE } as never, overrideAccess: true })
  const after = await read()
  const changed = Object.keys({ ...before, ...after }).filter((k) => JSON.stringify(before[k]) !== JSON.stringify(after[k]))
  console.log('after', after.website, '| accepted:', checkEmailAgainstWebsite(after.contact_email, after.website, after.extra_email_domains).ok, '| domain_verified', after.domain_verified, '| fields changed:', changed)
}
process.exit(0)
