// Owner 2026-12-27: "Send me new listings on WhatsApp" tick box. A WhatsApp-only subscriber may have no email, so email is no longer NOT NULL; whatsapp_opt_in_at records when they agreed. Run once (done 2026-12-27).
require('C:/Users/rupan/Desktop/lnh/lankanewhomes/node_modules/dotenv').config({ path: 'C:/Users/rupan/Desktop/lnh/lankanewhomes/.env.local' })
const { Client } = require('C:/Users/rupan/Desktop/lnh/lankanewhomes/node_modules/pg')
;(async () => {
  const c = new Client({ connectionString: process.env.DATABASE_URI, ssl: { rejectUnauthorized: false } })
  await c.connect()
  await c.query('alter table payload.subscribers alter column email drop not null')
  await c.query('alter table payload.subscribers add column if not exists whatsapp_opt_in_at timestamp(3) with time zone')
  const r = await c.query("select column_name, is_nullable from information_schema.columns where table_schema='payload' and table_name='subscribers' and column_name in ('email','whatsapp_opt_in_at')")
  console.table(r.rows); await c.end()
})()
