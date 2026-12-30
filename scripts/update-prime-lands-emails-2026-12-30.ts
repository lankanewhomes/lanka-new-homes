/* eslint-disable @typescript-eslint/no-explicit-any -- one-off update script */
// Owner, 2026-12-30: "Kadawata, Sky Blossom, the Reflection, Venezia, ... YOLO. Those ones should not go to prime residences.
// That should go to info@primelands.lk." Sets the listing contact email on those 5 (old value printed). --apply writes.
import path from 'node:path'
import { config as loadEnv } from 'dotenv'
loadEnv({ path: path.join(process.cwd(), '.env.local') })
const apply = process.argv.includes('--apply')
const cfg = ((await import('../payload.config')) as any).default
const { getPayload } = await import('payload')
const payload = await getPayload({ config: cfg })
const IDS = [97, 92, 93, 91, 101] // prime-kadawatha, skye-blossom-kottawa, the-reflection-..., venezia-negombo, yolo-kiribathgoda
const r: any = await payload.find({ collection: 'projects', where: { id: { in: IDS } }, depth: 0, limit: 10, overrideAccess: true })
for (const p of r.docs) {
  console.log(`${p.id} ${p.slug} was ${p.contact?.email}`)
  if (apply) await payload.update({ collection: 'projects', id: p.id, data: { contact: { ...(p.contact ?? {}), email: 'info@primelands.lk' } } as any, overrideAccess: true })
}
console.log(apply ? 'saved' : 'dry run')
process.exit(0)
