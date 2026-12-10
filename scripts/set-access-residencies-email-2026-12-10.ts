/* eslint-disable @typescript-eslint/no-explicit-any -- one-off script */
// Owner, 2026-12-10: contact email info@accessresidencies.com (also listed in business directories) and WhatsApp +94 71 118 7187 (= wa.me/94711187187, already set).
// Sets contact_email on the developer Access Residencies and contact.email on its drafts Zion (199) and Aquaria (201).
//   NODE_ENV=production npx tsx scripts/set-access-residencies-email-2026-12-10.ts
import path from 'node:path'
import { config as loadEnv } from 'dotenv'
loadEnv({ path: path.join(process.cwd(), '.env.local') })
const cfg = ((await import('../payload.config')) as any).default
const { getPayload } = await import('payload')
const payload = await getPayload({ config: cfg })
const EMAIL = 'info@accessresidencies.com'
const dev: any = (await payload.find({ collection: 'developers', where: { slug: { equals: 'access-residencies' } }, limit: 1, depth: 0, overrideAccess: true })).docs[0]
await payload.update({ collection: 'developers', id: dev.id, data: { contact_email: EMAIL } as never, overrideAccess: true })
console.log('developer', dev.id, 'email set')
for (const id of [199, 201]) {
  const p: any = await payload.findByID({ collection: 'projects', id, depth: 0, overrideAccess: true })
  if (!['zion-thalawathugoda', 'aquaria-colombo-05'].includes(p.slug)) throw new Error('unexpected ' + p.slug)
  await payload.update({ collection: 'projects', id, data: { contact: { ...(p.contact ?? {}), name: 'Access Residencies', email: EMAIL } } as never, overrideAccess: true })
  const a: any = await payload.findByID({ collection: 'projects', id, depth: 0, overrideAccess: true }); console.log(id, p.slug, a.contact?.email, a.socialLinks?.whatsapp)
}
process.exit(0)
