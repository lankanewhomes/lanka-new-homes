/* eslint-disable @typescript-eslint/no-explicit-any -- one-off script */
// Owner, 2026-12-09: "add this number as a contact" (+94 77 726 9740, the UDA WhatsApp). Sets socialLinks.whatsapp on the developer UDA (id 77).
// lead_alerts.whatsapp and the phone/email are left alone. Dry run by default.
//   NODE_ENV=production npx tsx scripts/set-uda-developer-whatsapp-2026-12-09.ts [--apply]
import path from 'node:path'
import { config as loadEnv } from 'dotenv'
loadEnv({ path: path.join(process.cwd(), '.env.local') })
const apply = process.argv.includes('--apply')
const cfg = ((await import('../payload.config')) as any).default
const { getPayload } = await import('payload')
const payload = await getPayload({ config: cfg })
const WA = 'https://wa.me/94777269740'
const d: any = await payload.findByID({ collection: 'developers', id: 77, depth: 0, overrideAccess: true })
if (d.slug !== 'urban-development-authority') throw new Error('unexpected developer')
console.log('before: whatsapp', d.socialLinks?.whatsapp ?? 'none', '| alert whatsapp', d.lead_alerts?.whatsapp ?? 'none', '| phone', d.contact_phone)
if (apply) {
  await payload.update({ collection: 'developers', id: 77, data: { socialLinks: { ...(d.socialLinks ?? {}), whatsapp: WA } } as never, overrideAccess: true })
  const a: any = await payload.findByID({ collection: 'developers', id: 77, depth: 0, overrideAccess: true }); console.log('saved:', a.socialLinks?.whatsapp)
}
process.exit(0)
