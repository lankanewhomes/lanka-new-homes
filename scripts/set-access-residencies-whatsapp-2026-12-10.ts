/* eslint-disable @typescript-eslint/no-explicit-any -- one-off script */
// Owner, 2026-12-10: "this is what's app number 0711 187 187" (Access Residencies; the developer's site shows only placeholder contacts).
// Sets socialLinks.whatsapp = https://wa.me/94711187187 on the developer Access Residencies and on its two drafts (Zion 199, Aquaria 201). Phone and email untouched.
//   NODE_ENV=production npx tsx scripts/set-access-residencies-whatsapp-2026-12-10.ts
import path from 'node:path'
import { config as loadEnv } from 'dotenv'
loadEnv({ path: path.join(process.cwd(), '.env.local') })
const cfg = ((await import('../payload.config')) as any).default
const { getPayload } = await import('payload')
const payload = await getPayload({ config: cfg })
const WA = 'https://wa.me/94711187187'
const dev: any = (await payload.find({ collection: 'developers', where: { slug: { equals: 'access-residencies' } }, limit: 1, depth: 0, overrideAccess: true })).docs[0]
await payload.update({ collection: 'developers', id: dev.id, data: { socialLinks: { ...(dev.socialLinks ?? {}), whatsapp: WA } } as never, overrideAccess: true })
console.log('developer', dev.id, 'whatsapp set')
for (const id of [199, 201]) {
  const p: any = await payload.findByID({ collection: 'projects', id, depth: 0, overrideAccess: true })
  if (!['zion-thalawathugoda', 'aquaria-colombo-05'].includes(p.slug)) throw new Error('unexpected ' + p.slug)
  await payload.update({ collection: 'projects', id, data: { socialLinks: { ...(p.socialLinks ?? {}), whatsapp: WA } } as never, overrideAccess: true })
  const a: any = await payload.findByID({ collection: 'projects', id, depth: 0, overrideAccess: true }); console.log(id, p.slug, a.socialLinks?.whatsapp)
}
process.exit(0)
