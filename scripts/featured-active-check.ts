// Read-only: lists every Featured package and add-on booking with its dates, and says which are running today.
// Used before turning paid spots back on (2027-01-02). Changes nothing.
// Run with: npx tsx scripts/featured-active-check.ts
import path from "node:path";
import { Client } from "pg";
import { config } from "dotenv";

config({ path: path.join(process.cwd(), ".env.local") });

async function main() {
  const client = new Client({ connectionString: process.env.SUPABASE_DB_URL, ssl: { rejectUnauthorized: false } });
  await client.connect();
  try {
    const today = new Date().toISOString().slice(0, 10);
    const tables = await client.query("select table_schema, table_name from information_schema.tables where table_name in ('featured_packages','featured_addons')");
    for (const { table_schema, table_name } of tables.rows) {
      const cols = table_name === "featured_packages" ? "developer_slug, tier, start_date, end_date, project_slugs" : "type, developer_slug, project_slug, start_date, end_date";
      const rows = await client.query(`select ${cols} from ${table_schema}.${table_name} order by end_date desc`);
      console.log(`\n${table_schema}.${table_name}: ${rows.rowCount} rows`);
      for (const r of rows.rows) {
        const end = String(r.end_date instanceof Date ? r.end_date.toISOString().slice(0, 10) : r.end_date);
        const start = String(r.start_date instanceof Date ? r.start_date.toISOString().slice(0, 10) : r.start_date);
        const running = start <= today && end >= today;
        console.log(`${running ? "RUNNING" : "ended/future"}  ${start} -> ${end}  ${JSON.stringify({ ...r, start_date: undefined, end_date: undefined })}`);
      }
    }
  } finally {
    await client.end();
  }
}
main().catch((error) => { console.error(error); process.exit(1); });
