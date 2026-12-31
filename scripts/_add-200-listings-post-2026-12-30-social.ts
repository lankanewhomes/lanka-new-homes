/* eslint-disable @typescript-eslint/no-explicit-any -- one-off script */
// Logs the "200+ new home project listings" milestone image post (owner 2026-12-30: "we have 200+ projects. i need a post", numbers from the owner:
// 350+ land listings, 9,800+ plots, 834+ floor plans), posted 9:25-9:45 PM Toronto 2026-12-30 on Instagram, TikTok (photo post), the Facebook Page
// and the LinkedIn Page, location Colombo. Not tied to one listing. Facebook caption carries no web link. Media is read from the owner Desktop:
// Social Queue/2026-12-30 - 200+ projects post/POST - 200+ listings. Safe to re-run: skips rows whose permalink is already logged.
//   Run with NODE_ENV=production:  npx tsx scripts/_add-200-listings-post-2026-12-30-social.ts
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { config as loadEnv } from 'dotenv'
loadEnv({ path: path.join(process.cwd(), '.env.local') })
const cfg = ((await import('../payload.config')) as any).default
const { getPayload } = await import('payload')
const { mirrorToR2 } = await import('../src/lib/listing-import/mirror')
const payload = await getPayload({ config: cfg })
const D = path.join(os.homedir(), 'Desktop', 'Social Queue', '2026-12-30 - 200+ projects post', 'POST - 200+ listings')
const caption = fs.readFileSync(path.join(D, 'caption.txt'), 'utf8').trim()
const captionFb = fs.readFileSync(path.join(D, 'caption-fb.txt'), 'utf8').trim()
const mediaUrl = await mirrorToR2('social/milestones/200-listings_2026-12-30.png', fs.readFileSync(path.join(D, 'slide-01.png')), 'image/png')
const details: any = { format: 'single image post, brand ink look, milestone: 200+ project listings, 350+ land listings, 9,800+ plots, 834+ floor plans', location: 'Colombo' }
const rows = [
  { platform: 'instagram', externalId: 'DhmJbELIkJC', permalink: 'https://www.instagram.com/lankanewhomes/p/DhmJbELIkJC/' },
  { platform: 'tiktok', externalId: '7725289301159759156', permalink: 'https://www.tiktok.com/@lankanewhomes/photo/7725289301159759156' },
  { platform: 'facebook', externalId: '122133149313482984', permalink: 'https://www.facebook.com/photo/?fbid=122133149313482984' },
  { platform: 'linkedin', externalId: '7544229147322093568', permalink: 'https://www.linkedin.com/feed/update/urn:li:activity:7544229147322093568/' },
]
for (const r of rows) {
  const ex = await payload.find({ collection: 'social-posts', where: { permalink: { equals: r.permalink } }, limit: 1, depth: 0, overrideAccess: true })
  if (ex.docs.length) { console.log(r.platform, 'already logged', ex.docs[0].id); continue }
  const doc = await payload.create({ collection: 'social-posts', overrideAccess: true, data: { kind: 'photo', status: 'published', source: 'manual', matchedBy: 'link', triggeredBy: 'manual', mediaUrl, thumbnailUrl: mediaUrl, postedAt: new Date().toISOString(), details, caption: r.platform === 'facebook' ? captionFb : caption, ...r } as any })
  console.log('created', r.platform, doc.id)
}
process.exit(0)
