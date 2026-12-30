/* eslint-disable @typescript-eslint/no-explicit-any -- one-off update script */
// Owner, 2026-12-30: "check key features and ownership sections" (The Prime Colombo, id 244).
// Doorstep UberEats delivery is a resident service -> Ownership & Services (After-Sales & Services: Resident Services);
// prayer rooms are a shared facility -> amenities. Both leave Key Features. --apply writes.
import path from 'node:path'
import { config as loadEnv } from 'dotenv'
loadEnv({ path: path.join(process.cwd(), '.env.local') })
const apply = process.argv.includes('--apply')
const cfg = ((await import('../payload.config')) as any).default
const { getPayload } = await import('payload')
const payload = await getPayload({ config: cfg })
const p: any = await payload.findByID({ collection: 'projects', id: 244, depth: 0, overrideAccess: true })
const name = (i: any) => i.field_other ?? i.field
const food = p.unitFeatures.flatMap((g: any) => g.items).find((i: any) => name(i) === 'Food delivery')
const pray = p.unitFeatures.flatMap((g: any) => g.items).find((i: any) => name(i) === 'Prayer rooms')
const unitFeatures = p.unitFeatures
  .map((g: any) => ({ ...g, items: g.items.filter((i: any) => i !== food && i !== pray) }))
  .filter((g: any) => g.items.length)
const ownershipServices = [...(p.ownershipServices ?? [])]
if (food) ownershipServices.push({ key: 'After-Sales & Services', items: [{ field: 'Resident Services', value: food.value_other ?? food.value }] })
const amenities = [...(p.amenities ?? [])]
if (pray && !amenities.some((a: any) => /prayer/i.test(a.name))) amenities.push({ name: 'Prayer Room', description: pray.value_other ?? pray.value })
console.log('kf groups', unitFeatures.length, '| ownership', JSON.stringify(ownershipServices.map((g: any) => g.items)), '| amenities', amenities.length)
if (apply) { await payload.update({ collection: 'projects', id: 244, data: { unitFeatures, ownershipServices, amenities } as any, overrideAccess: true }); console.log('saved') }
process.exit(0)
