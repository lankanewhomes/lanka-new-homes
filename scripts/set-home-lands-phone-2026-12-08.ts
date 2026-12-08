/* eslint-disable @typescript-eslint/no-explicit-any -- one-off script */
// Owner 2026-12-08: "those 4 listings needs to have the one I gave you" (0710 299 444 from the Home Lands advert).
// Canterbury Golf Villas 139, Cressida 140, Greendale Apartments 146, Greendale Cottages 148 carried +94 702 444 111; the phone becomes +94 710 299 444.
// Oceana (15) is left as it is (+94 710 299 089) until the owner answers. Only contact.phone changes; the WhatsApp link was already this number.
//   NODE_ENV=production npx tsx scripts/set-home-lands-phone-2026-12-08.ts [--apply]
import path from 'node:path'
import { config as loadEnv } from 'dotenv'
loadEnv({ path: path.join(process.cwd(), '.env.local') })
const apply = process.argv.includes('--apply')
const cfg = ((await import('../payload.config')) as any).default
const { getPayload } = await import('payload')
const payload = await getPayload({ config: cfg })
const PHONE = '+94 710 299 444'
for (const [id, slug] of [[139, 'canterbury-golf-villas'], [140, 'cressida-resort-apartments'], [146, 'greendale-retirement-apartments'], [148, 'greendale-retirement-cottages']] as [number, string][]) {
  const p: any = await payload.findByID({ collection: 'projects', id, depth: 0, overrideAccess: true })
  if (p.slug !== slug) throw new Error(`unexpected project ${id}: ${p.slug}`)
  console.log(`#${id} ${p.name}: phone "${p.contact?.phone}" -> "${PHONE}"`)
  if (apply && p.contact?.phone !== PHONE) {
    await payload.update({ collection: 'projects', id, data: { contact: { ...(p.contact ?? {}), phone: PHONE } } as never, overrideAccess: true })
    const a: any = await payload.findByID({ collection: 'projects', id, depth: 0, overrideAccess: true })
    console.log(`   saved: phone ${a.contact?.phone} | email ${a.contact?.email} | whatsapp ${a.socialLinks?.whatsapp}`)
  }
}
console.log(apply ? 'APPLIED' : 'DRY RUN')
process.exit(0)
