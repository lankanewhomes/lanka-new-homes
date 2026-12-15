/* eslint-disable @typescript-eslint/no-explicit-any -- one-off restore */
// ICON X Hikkaduwa lost its video (and gallery and amenities, restored from the copy) between 2026-12-11 and 2026-12-14. The video is the Facebook reel the owner sent (same data as add-icon-x-hikkaduwa-2026-12-11.ts). Fills only when videos is empty.
import path from 'node:path'
import { config as loadEnv } from 'dotenv'
loadEnv({ path: path.join(process.cwd(), '.env.local') })
const cfg = ((await import('../payload.config')) as any).default
const { getPayload } = await import('payload')
const payload = await getPayload({ config: cfg })
const FB = 'https://www.facebook.com/reel/1641480893767364/'
const d: any = (await payload.find({ collection: 'projects' as never, where: { slug: { equals: 'icon-x-hikkaduwa' } }, limit: 1, depth: 0, overrideAccess: true })).docs[0]
if (d.videos?.length) { console.log('already has videos'); process.exit(0) }
await payload.update({ collection: 'projects' as never, id: d.id, overrideAccess: true, data: { videos: [{ label: 'Introducing ICON X Hikkaduwa (Facebook video)', embedUrl: `https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(FB)}&show_text=false` }] } as never })
console.log('video restored')
process.exit(0)
