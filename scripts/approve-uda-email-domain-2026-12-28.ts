/* eslint-disable @typescript-eslint/no-explicit-any -- one-off script */
// Owner, 2026-12-28: "Uda.gov.lk I confirmed". The UDA website is housing.uda.lk but its email is marketing@uda.gov.lk, so uda.gov.lk is added to the
// approved extra email domains of the UDA (developer id 77). Verified then switches on at their first login. Nothing else changes. Dry run by default.
//   NODE_ENV=production npx tsx scripts/approve-uda-email-domain-2026-12-28.ts [--apply]
import path from 'node:path'
import { config as loadEnv } from 'dotenv'
loadEnv({ path: path.join(process.cwd(), '.env.local') })
const { checkEmailAgainstWebsite } = await import('../src/lib/developer-domain-verification')
const apply = process.argv.includes('--apply')
const cfg = ((await import('../payload.config')) as any).default
const { getPayload } = await import('payload')
const payload = await getPayload({ config: cfg })
const DOMAIN = 'uda.gov.lk'
const read = async (): Promise<any> => payload.findByID({ collection: 'developers', id: 77, depth: 0, overrideAccess: true })
const before = await read()
if (before.slug !== 'urban-development-authority') throw new Error('unexpected developer')
const existing: string[] = before.extra_email_domains ?? []
console.log('before', existing, 'marketing@ accepted:', checkEmailAgainstWebsite(before.contact_email, before.website, existing).ok)
if (apply && !existing.includes(DOMAIN)) {
  await payload.update({ collection: 'developers', id: 77, data: { extra_email_domains: [...existing, DOMAIN] } as never, overrideAccess: true })
  const after = await read()
  const changed = Object.keys({ ...before, ...after }).filter((k) => JSON.stringify(before[k]) !== JSON.stringify(after[k]))
  console.log('after', after.extra_email_domains, 'marketing@ accepted:', checkEmailAgainstWebsite(after.contact_email, after.website, after.extra_email_domains).ok, '| domain_verified', after.domain_verified, '| fields changed:', changed)
}
process.exit(0)
