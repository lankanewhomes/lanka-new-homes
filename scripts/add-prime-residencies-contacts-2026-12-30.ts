/* eslint-disable @typescript-eslint/no-explicit-any -- one-off script */
// Owner, 2026-12-30: gave the Prime Residencies contact info and said "have it on the backend." Prime Residencies is part of the Prime Lands
// developer record (id 6), so the details are kept as one internal contact-history note there. The record's own email, phone and WhatsApp are not
// changed (info@primelands.lk is the sign-up email). The listings themselves are updated separately. Idempotent. Dry run by default.
//   NODE_ENV=production npx tsx scripts/add-prime-residencies-contacts-2026-12-30.ts [--apply]
import path from 'node:path'
import { config as loadEnv } from 'dotenv'
loadEnv({ path: path.join(process.cwd(), '.env.local') })
const apply = process.argv.includes('--apply')
const cfg = ((await import('../payload.config')) as any).default
const { getPayload } = await import('payload')
const payload = await getPayload({ config: cfg })
const read = async (): Promise<any> => payload.findByID({ collection: 'developers', id: 6, depth: 0, overrideAccess: true })
const MARK = 'Prime Residencies contact details'
const summary = `${MARK} (given by the owner 2026-12-30, not a message we sent): Email info@primeresidencies.lk. WhatsApp +94 706 295 591. Hotline +94 710 777 666. General +94 112 699 822. Head office: No.75, D.S. Senanayake Mawatha, Colombo 08, Sri Lanka. Hours: Monday to Friday 8:30 AM - 5:30 PM, Saturday 8:30 AM - 1:30 PM.`
const before = await read()
if (before.slug !== 'prime-lands') throw new Error('unexpected developer')
const log = before.contactLog ?? []
const exists = log.some((e: any) => String(e.summary).startsWith(MARK))
console.log(before.name, '| entries', log.length, '| already saved', exists)
if (apply && !exists) {
  await payload.update({ collection: 'developers', id: 6, data: { contactLog: [...log.map(({ id: _i, ...r }: any) => r), { channel: 'other', date: new Date().toISOString(), summary, link: 'https://www.primeresidencies.lk/contact-us/' }] } as never, overrideAccess: true })
  const after = await read()
  console.log('entries now', after.contactLog.length, '| fields changed:', Object.keys({ ...before, ...after }).filter((k) => JSON.stringify(before[k]) !== JSON.stringify(after[k])))
  console.log(after.contactLog.map((e: any) => `${e.channel} ${e.date} ${String(e.summary).slice(0, 80)}`))
}
process.exit(0)
