/* eslint-disable @typescript-eslint/no-explicit-any -- one-off script */
// Copies the photos of the "Moving back to Sri Lanka after years abroad" blog post to R2 (blog/<slug>/<name>.jpg).
// Photos are free-licence images from Pexels (hero 30129034, paperwork 5405596, keys 36729704, airport 4173222, home 35361402, family-call 39219403)
// and Unsplash (coast 1o7pJiKm8Io), cropped to 16:9 (hero 3:2) and compressed. Safe to re-run (same keys are overwritten).
//   $env:IMG_DIR='<folder with the jpgs>'; $env:NODE_ENV='production'; npx tsx scripts/_upload-moving-back-post-images.ts
import fs from 'node:fs'
import path from 'node:path'
import { config as loadEnv } from 'dotenv'

loadEnv({ path: path.join(process.cwd(), '.env.local') })
const { mirrorToR2 } = await import('../src/lib/listing-import/mirror')
const DIR = process.env.IMG_DIR
if (!DIR) throw new Error('Set IMG_DIR to the folder with hero.jpg, paperwork.jpg, keys.jpg, coast.jpg, airport.jpg, home.jpg, family-call.jpg')
for (const n of ['hero', 'paperwork', 'keys', 'coast', 'airport', 'home', 'family-call']) {
  console.log(await mirrorToR2(`blog/moving-back-to-sri-lanka-after-years-abroad/${n}.jpg`, fs.readFileSync(path.join(DIR, `${n}.jpg`)), 'image/jpeg'))
}
process.exit(0)
