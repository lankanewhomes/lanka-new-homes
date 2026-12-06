/* eslint-disable @typescript-eslint/no-explicit-any -- one-off script */
// Adds "Published 2026-12-06" to the listing to-dos of the four UDA projects that were published directly in the database. Idempotent.
import path from 'node:path'
import { config as loadEnv } from 'dotenv'
loadEnv({ path: path.join(process.cwd(), '.env.local') })
const cfg = ((await import('../payload.config')) as any).default
const { getPayload } = await import('payload')
const payload = await getPayload({ config: cfg })
const note = "Published 2026-12-06 on the owner's go-ahead (owner will check it) with the doubts above still open; re-check them with the UDA."
for (const id of [191, 192, 193, 195]) {
  const t: any = (await payload.find({ collection: 'listing-todos', where: { project: { equals: id } }, limit: 1, depth: 0, overrideAccess: true })).docs[0]
  if (!t) { console.log(id, 'no to-do'); continue }
  if (String(t.actionTaken ?? '').includes('Published 2026-12-06')) { console.log(id, 'already noted'); continue }
  await payload.update({ collection: 'listing-todos', id: t.id, data: { actionTaken: [t.actionTaken, note].filter(Boolean).join('\n'), actionAt: new Date().toISOString() } as never, overrideAccess: true })
  console.log(id, 'noted')
}
process.exit(0)
