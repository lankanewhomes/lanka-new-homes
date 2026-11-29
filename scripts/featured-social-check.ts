// Read-only: lists the social posts logged for one developer's projects (default maison-ceylon), to check whether a Featured
// package's monthly social posts were made. Changes nothing.
// Run with: npx tsx scripts/featured-social-check.ts [developer-slug]
import path from "node:path";
import { Client } from "pg";
import { config } from "dotenv";

config({ path: path.join(process.cwd(), ".env.local") });
const developer = process.argv[2] ?? "maison-ceylon";

async function main() {
  const client = new Client({ connectionString: process.env.SUPABASE_DB_URL, ssl: { rejectUnauthorized: false } });
  await client.connect();
  try {
    const cols = await client.query("select column_name from information_schema.columns where table_schema = 'payload' and table_name = 'social_posts' order by ordinal_position");
    console.log("social_posts columns:", cols.rows.map((row) => row.column_name).join(", "));
    const projects = await client.query("select id, slug, name from payload.projects where slug in (select slug from public.projects where developer_slug = $1)", [developer]);
    console.log(`projects of ${developer}:`, projects.rows.map((row) => `${row.slug} (#${row.id})`).join(", ") || "none");
    if (!projects.rows.length) return;
    const posts = await client.query(
      "select sp.platform, sp.kind, sp.status, sp.posted_at, sp.scheduled_for, sp.permalink, p.slug from payload.social_posts sp join payload.projects p on p.id = sp.project_id where p.id = any($1) order by coalesce(sp.posted_at, sp.scheduled_for) desc nulls last",
      [projects.rows.map((row) => row.id)],
    );
    console.log(`social posts: ${posts.rows.length}`);
    for (const row of posts.rows) console.log(`  ${String(row.posted_at ?? row.scheduled_for ?? "").slice(0, 16)}  ${row.platform} ${row.kind} ${row.status}  ${row.slug}  ${row.permalink ?? ""}`);
  } finally {
    await client.end();
  }
}

main().catch((error) => { console.error(error); process.exit(1); });
