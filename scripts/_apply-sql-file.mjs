// Applies one SQL migration file to the live Supabase database (DATABASE_URI in .env.local).
//   node scripts/_apply-sql-file.mjs supabase/migrations/<file>.sql
import fs from 'node:fs'
import { config } from 'dotenv'
import pg from 'pg'

config({ path: '.env.local', quiet: true })
const sql = fs.readFileSync(process.argv[2], 'utf8')
const client = new pg.Client({ connectionString: process.env.DATABASE_URI, ssl: { rejectUnauthorized: false } })
await client.connect()
try {
  // `alter type ... add value` cannot share a transaction with statements that use the new value, so run one statement at a time.
  for (const stmt of sql.split(/;\s*\n/).map((s) => s.replace(/^(--.*\n)+/gm, '').trim()).filter(Boolean)) {
    await client.query(stmt)
    console.log('ok:', stmt.slice(0, 90).replace(/\s+/g, ' '))
  }
} finally {
  await client.end()
}
