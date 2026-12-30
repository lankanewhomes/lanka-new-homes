/* eslint-disable @typescript-eslint/no-explicit-any -- one-off update script */
// Owner, 2026-12-30 (via WhatsApp chat): Prime Residencies contact info for their listings:
// head office No.75, D.S. Senanayake Mawatha, Colombo 08; Mon-Fri 8:30 AM - 5:30 PM, Sat 8:30 AM - 1:30 PM;
// general +94 112 699 822, WhatsApp +94 706 295 591, hotline +94 710 777 666, info@primeresidencies.lk.
// Sets the contact block (hotline, email, head office, hours) on the Prime Residencies listings in the owner's list.
// Old project phones replaced (told to the owner): 95, 96, 98 0702 777 777; 99 0710 666 222; 100 0710 777 333; 239 +94 70 277 7777.
// Dry run by default; --apply writes.   $env:NODE_ENV="production"; npx tsx scripts/update-prime-contacts-2026-12-30.ts [--apply]
import path from 'node:path'
import { config as loadEnv } from 'dotenv'
loadEnv({ path: path.join(process.cwd(), '.env.local') })
const apply = process.argv.includes('--apply')
const cfg = ((await import('../payload.config')) as any).default
const { getPayload } = await import('payload')
const payload = await getPayload({ config: cfg })
const CONTACT = { email: 'info@primeresidencies.lk', phone: '+94 710 777 666', address: 'No.75, D.S. Senanayake Mawatha, Colombo 08', hours: 'Mon-Fri 8:30 AM - 5:30 PM, Sat 8:30 AM - 1:30 PM' }
// Only the Prime Residencies listings in the owner's list of 11 (The Prime Colombo is new and gets it when created).
const IDS = [239, 96, 95, 98, 90, 100, 215, 216, 217, 99]
const r: any = await payload.find({ collection: 'projects', where: { id: { in: IDS } }, depth: 0, limit: 200, overrideAccess: true })
for (const p of r.docs) {
  console.log(`${p.id} ${p.slug} pub=${p.isPublished} before ${JSON.stringify(p.contact)}`)
  if (apply) await payload.update({ collection: 'projects', id: p.id, data: { contact: { ...(p.contact ?? {}), ...CONTACT } } as any, overrideAccess: true })
}
// The Prime Lands developer profile is left alone (stays on info@primelands.lk).
console.log(apply ? 'saved' : 'dry run')
process.exit(0)
