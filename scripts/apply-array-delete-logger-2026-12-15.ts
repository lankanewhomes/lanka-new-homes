// Applies scripts/sql/array-delete-logger-2026-12-15.sql (owner yes 2026-12-15). Additive; safe to re-run.
//   NODE_ENV=production npx tsx scripts/apply-array-delete-logger-2026-12-15.ts
import fs from 'node:fs'
import path from 'node:path'
import { config as loadEnv } from 'dotenv'
loadEnv({ path: path.join(process.cwd(), '.env.local') })
const { Client } = await import('pg')
const c = new Client({ connectionString: process.env.DATABASE_URI, ssl: { rejectUnauthorized: false } })
await c.connect()
await c.query(fs.readFileSync(path.join(process.cwd(), 'scripts/sql/array-delete-logger-2026-12-15.sql'), 'utf8'))
const t = await c.query(`select count(*)::int n from pg_trigger where tgname = 'array_delete_log'`)
console.log('triggers installed:', t.rows[0].n)
await c.end(); process.exit(0)
