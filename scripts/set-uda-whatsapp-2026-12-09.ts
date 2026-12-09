/* eslint-disable @typescript-eslint/no-explicit-any -- one-off script */
// Owner, 2026-12-09: "add this to whatsapp https://wa.me/94777269740 ... for all the uda projects" (projects 191-195). Only socialLinks.whatsapp changes; phone and email are left alone.
// Dry run by default.  NODE_ENV=production npx tsx scripts/set-uda-whatsapp-2026-12-09.ts [--apply]
import path from 'node:path'
import { config as loadEnv } from 'dotenv'
loadEnv({ path: path.join(process.cwd(), '.env.local') })
const apply = process.argv.includes('--apply')
const cfg = ((await import('../payload.config')) as any).default
const { getPayload } = await import('payload')
const payload = await getPayload({ config: cfg })
const WA = 'https://wa.me/94777269740'
for (const [id, slug] of [[191, 'viyathpura-pannipitiya'], [192, 'green-arcade-residencies-kottawa'], [193, 'crescendo-apartments-malabe'], [194, 'transhub-residencies-makumbura'], [195, 'harbour-view-residencies-colombo-13']] as [number, string][]) {
  const p: any = await payload.findByID({ collection: 'projects', id, depth: 0, overrideAccess: true })
  if (p.slug !== slug) throw new Error('unexpected project ' + id)
  console.log(id, slug, 'whatsapp', p.socialLinks?.whatsapp ?? 'none', '->', WA)
  if (apply && p.socialLinks?.whatsapp !== WA) {
    await payload.update({ collection: 'projects', id, data: { socialLinks: { ...(p.socialLinks ?? {}), whatsapp: WA } } as never, overrideAccess: true })
    const a: any = await payload.findByID({ collection: 'projects', id, depth: 0, overrideAccess: true }); console.log('   saved:', a.socialLinks?.whatsapp)
  }
}
process.exit(0)
