/* eslint-disable @typescript-eslint/no-explicit-any -- one-off script */
// Copies the photos of the "Moving back to Sri Lanka after years abroad" blog post to R2 (blog/<slug>/<name>.jpg): every .jpg in IMG_DIR.
// Photos are free-licence Sri Lankan images from Pexels and Unsplash (flag, Mirissa house, paddy at sunset, Pettah market, Ahangama villa veranda,
// Colombo, Kandy, Galle and hill country for the gallery), cropped (16:9, gallery 4:3) and compressed. Safe to re-run (same keys are overwritten).
//   $env:IMG_DIR='<folder with the jpgs>'; $env:NODE_ENV='production'; npx tsx scripts/_upload-moving-back-post-images.ts
import fs from 'node:fs'
import path from 'node:path'
import { config as loadEnv } from 'dotenv'

loadEnv({ path: path.join(process.cwd(), '.env.local') })
const { mirrorToR2 } = await import('../src/lib/listing-import/mirror')
const DIR = process.env.IMG_DIR
if (!DIR) throw new Error('Set IMG_DIR to the folder with the jpg files to upload')
for (const f of fs.readdirSync(DIR).filter((x) => x.endsWith('.jpg'))) {
  console.log(await mirrorToR2(`blog/moving-back-to-sri-lanka-after-years-abroad/${f}`, fs.readFileSync(path.join(DIR, f)), 'image/jpeg'))
}
process.exit(0)
