/* eslint-disable @typescript-eslint/no-explicit-any -- one-off script */
// Owner, 2026-12-09: "i send the whatsapp message" to the UDA (+94 77 726 9740): five projects listed, register with marketing@uda.gov.lk.
// Adds one WhatsApp entry to the UDA developer's contact log (id 77). Idempotent. Dry run by default.
import path from 'node:path'
import { config as loadEnv } from 'dotenv'
loadEnv({ path: path.join(process.cwd(), '.env.local') })
const apply = process.argv.includes('--apply')
const cfg = ((await import('../payload.config')) as any).default
const { getPayload } = await import('payload')
const payload = await getPayload({ config: cfg })
const d: any = await payload.findByID({ collection: 'developers', id: 77, depth: 0, overrideAccess: true })
if (d.slug !== 'urban-development-authority') throw new Error('unexpected developer')
const summary = 'Sent from the owner\'s phone to +94 77 726 9740: five UDA housing projects are listed free of charge; asked them to register at /developers/register with marketing@uda.gov.lk (or tell us another email) and to confirm receipt. No reply yet.'
const log = d.contactLog ?? []
console.log('existing entries', log.length)
if (apply && !log.some((e: any) => String(e.summary).startsWith('Sent from the owner'))) {
  await payload.update({ collection: 'developers', id: 77, data: { contactLog: [...log.map(({ id: _i, ...r }: any) => r), { channel: 'whatsapp', date: new Date().toISOString(), summary, link: 'https://wa.me/94777269740' }] } as never, overrideAccess: true })
  const a: any = await payload.findByID({ collection: 'developers', id: 77, depth: 0, overrideAccess: true }); console.log('saved, entries', a.contactLog.length)
}
process.exit(0)
