// Renders the link-preview cover (1200x630, mint look) for every published blog post and uploads it to R2
// (media.lankanewhomes.com/blog/<slug>/preview.png). Owner, 2026-12-15: "actually i like the black".
//   npx tsx scripts/_blog-previews.mts            -> render only (writes to the out folder)
//   npx tsx scripts/_blog-previews.mts --upload   -> also upload to R2
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { blogPosts } from "../src/lib/blog";

const OUT = "C:/LNH/artifacts/2026-12-15 blog covers/site";
fs.mkdirSync(OUT, { recursive: true });
const only = process.argv.slice(2).filter((a) => !a.startsWith("--"));
const PHOTO: Record<string, string> = { "mistakes-sri-lankans-abroad-make-buying-property-in-sri-lanka": "https://media.lankanewhomes.com/projects/glenhaven-nuwara-eliya/gallery/glenhaven-nuwara-eliya_building-exterior.jpg" };
for (const [slug, p] of Object.entries(blogPosts)) {
  if (p.draft) continue;
  if (only.length && !only.includes(slug)) continue;
  const out = path.join(OUT, `${slug}.png`);
  execFileSync("node", ["C:/Users/rupan/lnh-reels/post/make-cover.cjs", out, PHOTO[slug] ?? p.heroImage, p.title.replace(/ (\S+)$/, "&nbsp;$1"), p.excerpt, "lankanewhomes.com/blog"], { env: { ...process.env, THEME: "ink" }, stdio: "inherit" });
}

if (process.argv.includes("--upload")) {
  const { config: loadEnv } = await import("dotenv");
  loadEnv({ path: path.join(process.cwd(), ".env.local") });
  const { mirrorToR2 } = await import("../src/lib/listing-import/mirror");
  for (const [slug, p] of Object.entries(blogPosts)) {
    if (p.draft || (only.length && !only.includes(slug))) continue;
    const url = await mirrorToR2(`blog/${slug}/preview.png`, fs.readFileSync(path.join(OUT, `${slug}.png`)), "image/png");
    console.log("uploaded", url);
  }
  process.exit(0);
}
