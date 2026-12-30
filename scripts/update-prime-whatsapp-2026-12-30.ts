/* eslint-disable @typescript-eslint/no-explicit-any -- one-off update script */
// Owner, 2026-12-30 (via WhatsApp chat): "the whats app number needs to be in the button" -> Prime Residencies WhatsApp +94 706 295 591.
// The button uses the listing's own socialLinks.whatsapp first, so this sets it per listing on the Prime Residencies listings that
// do not have it yet. The Prime Lands developer profile (land listings) is left alone. Dry run by default; --apply writes.
import path from 'node:path'
import { config as loadEnv } from 'dotenv'
loadEnv({ path: path.join(process.cwd(), '.env.local') })
const apply = process.argv.includes('--apply')
const cfg = ((await import('../payload.config')) as any).default
const { getPayload } = await import('payload')
const payload = await getPayload({ config: cfg })
const WA = '+94 706 295 591'
const IDS = [239, 244, 96, 95, 98, 90, 100, 215, 216, 217, 99]
const r: any = await payload.find({ collection: 'projects', where: { id: { in: IDS } }, depth: 0, limit: 50, overrideAccess: true })
for (const p of r.docs) {
  const cur = p.socialLinks?.whatsapp
  if (cur && cur.replace(/\D/g, '').endsWith('706295591')) { console.log(`same ${p.slug}`); continue }
  console.log(`SET ${p.slug} (was ${cur ?? 'empty'})`)
  if (apply) await payload.update({ collection: 'projects', id: p.id, data: { socialLinks: { ...(p.socialLinks ?? {}), whatsapp: WA } } as any, overrideAccess: true })
}
process.exit(0)
