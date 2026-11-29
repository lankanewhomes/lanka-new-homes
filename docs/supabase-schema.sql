-- NewHomesSrilanka — Supabase schema
-- Run this once in the Supabase SQL Editor (Project → SQL Editor → New query).
-- Safe to re-run: every statement is idempotent (IF NOT EXISTS / CREATE OR REPLACE).
--
-- Design: each table has a few indexed scalar columns for filtering/sorting,
-- plus a `data jsonb` column holding the full object exactly as the app's
-- TypeScript types define it (src/types/index.ts). This means most new
-- fields just land inside `data` with zero schema change needed — a real
-- ALTER TABLE is only required when a field needs to be filtered/sorted at
-- the database level. See docs/supabase-workflow.md for the update rules.

create extension if not exists "pgcrypto";

-- Projects ---------------------------------------------------------------

create table if not exists projects (
  slug text primary key,
  name text not null,
  developer_slug text not null,
  developer_name text not null,
  status text,
  type text,
  starting_price_lkr numeric,
  location text,
  city text,
  district text,
  province text,
  neighborhood text,
  is_featured boolean not null default false,
  is_move_in_now boolean not null default false,
  data jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_projects_developer_slug on projects (developer_slug);
create index if not exists idx_projects_status on projects (status);
create index if not exists idx_projects_city on projects (city);
create index if not exists idx_projects_district on projects (district);
create index if not exists idx_projects_data_gin on projects using gin (data);

-- Developers ---------------------------------------------------------------

create table if not exists developers (
  slug text primary key,
  name text not null,
  location text,
  data jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_developers_data_gin on developers using gin (data);

-- Neighborhoods --------------------------------------------------------------

create table if not exists neighborhoods (
  slug text primary key,
  name text not null,
  city text,
  province text,
  data jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Hero ads -----------------------------------------------------------------

create table if not exists hero_ads (
  id text primary key,
  developer_slug text,
  project_slug text,
  status text,
  "order" integer not null default 0,
  data jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_hero_ads_status on hero_ads (status);
create index if not exists idx_hero_ads_developer_slug on hero_ads (developer_slug);

-- Developer profile reviews, synced one-way from Payload's `reviews`
-- collection (syncReviewToSupabase) — same shape/id convention as hero_ads.
-- Reviewer email is intentionally never synced here; it stays in Payload
-- only as moderation contact info.
-- A review targets any profile page: entity_type is one of developer /
-- marketing-company / sales-company / architect / interior-designer /
-- construction-company and entity_slug is the profile's slug in its own
-- directory. developer_slug is kept (nullable) for developer reviews and
-- older readers. See supabase/migrations/20260908090000_company_reviews_and_follows.sql.
create table if not exists reviews (
  id text primary key,
  developer_slug text,
  entity_type text not null default 'developer',
  entity_slug text,
  project_slug text,
  status text,
  data jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_reviews_status on reviews (status);
create index if not exists idx_reviews_developer_slug on reviews (developer_slug);
create index if not exists idx_reviews_entity on reviews (entity_type, entity_slug);

-- Construction companies, and the lighter-weight partner directories linked
-- from a project's "Connected Pages" section (marketing companies, sales
-- companies, architects, interior designers). All share the same shape.
-- (supabase/migrations/20260829120000_company_directories.sql)

create table if not exists construction_companies (
  slug text primary key,
  name text not null,
  location text,
  data jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists marketing_companies (
  slug text primary key,
  name text not null,
  location text,
  data jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists sales_companies (
  slug text primary key,
  name text not null,
  location text,
  data jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists architects (
  slug text primary key,
  name text not null,
  location text,
  data jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists interior_designers (
  slug text primary key,
  name text not null,
  location text,
  data jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Lands (raw land parcels for sale — separate inventory type from projects) -
-- (supabase/migrations/20260828200000_lands_table.sql)

create table if not exists lands (
  slug text primary key,
  title text not null,
  seller_type text not null check (seller_type in ('developer', 'construction_company', 'builder')),
  seller_slug text,
  seller_name text not null,
  status text not null default 'Available' check (status in ('Available', 'Reserved', 'Sold')),
  price_lkr numeric,
  district text,
  city text,
  province text,
  is_featured boolean not null default false,
  data jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_lands_status on lands (status);
create index if not exists idx_lands_district on lands (district);
create index if not exists idx_lands_seller on lands (seller_type, seller_slug);

-- Leads (contact form submissions) ------------------------------------------

create table if not exists leads (
  id text primary key,
  name text not null,
  email text not null,
  phone text not null,
  preferred_contact_method text not null,
  message text not null,
  project_slug text not null,
  developer_slug text not null,
  marketing_opt_in boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists idx_leads_developer_slug on leads (developer_slug, created_at);
create index if not exists idx_leads_project_slug on leads (project_slug, created_at);

-- Project views (analytics) -------------------------------------------------

create table if not exists project_views (
  id bigint generated always as identity primary key,
  project_slug text not null,
  developer_slug text not null,
  session_id text not null,
  viewed_at timestamptz not null default now()
);

create index if not exists idx_views_developer_slug on project_views (developer_slug, viewed_at);
create index if not exists idx_views_project_slug on project_views (project_slug, viewed_at);
create index if not exists idx_views_session on project_views (project_slug, session_id, viewed_at);

-- updated_at auto-touch ------------------------------------------------------

create or replace function set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists trg_projects_updated_at on projects;
create trigger trg_projects_updated_at before update on projects
  for each row execute function set_updated_at();

drop trigger if exists trg_developers_updated_at on developers;
create trigger trg_developers_updated_at before update on developers
  for each row execute function set_updated_at();

drop trigger if exists trg_neighborhoods_updated_at on neighborhoods;
create trigger trg_neighborhoods_updated_at before update on neighborhoods
  for each row execute function set_updated_at();

drop trigger if exists trg_hero_ads_updated_at on hero_ads;
create trigger trg_hero_ads_updated_at before update on hero_ads
  for each row execute function set_updated_at();

drop trigger if exists trg_construction_companies_updated_at on construction_companies;
create trigger trg_construction_companies_updated_at before update on construction_companies
  for each row execute function set_updated_at();

drop trigger if exists trg_lands_updated_at on lands;
create trigger trg_lands_updated_at before update on lands
  for each row execute function set_updated_at();

-- Auth: profiles, saved listings, developer account linking ----------------
-- profiles.role: 'buyer' | 'developer'. developer_slug is set once a
-- developer account is linked to a row in `developers` (via developers.auth_user_id).

alter table developers add column if not exists auth_user_id uuid unique references auth.users(id) on delete set null;

create table if not exists profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  role text not null default 'buyer',
  full_name text,
  avatar_url text,
  developer_slug text references developers(slug) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_profiles_updated_at on profiles;
create trigger trg_profiles_updated_at before update on profiles
  for each row execute function set_updated_at();

-- Auto-create a profile row whenever a new auth user is created (email,
-- Google, Facebook, or LinkedIn signup all go through auth.users the same
-- way). Role defaults to 'buyer'; the developer registration flow upgrades
-- it to 'developer' once a company profile is created.
create or replace function handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, full_name, avatar_url, role)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name'),
    new.raw_user_meta_data->>'avatar_url',
    case when new.raw_user_meta_data->>'intended_role' = 'developer' then 'developer' else 'buyer' end
  )
  on conflict (id) do nothing;
  return new;
end;
$$ language plpgsql security definer set search_path = public;

drop trigger if exists trg_auth_user_created on auth.users;
create trigger trg_auth_user_created after insert on auth.users
  for each row execute function handle_new_user();

create table if not exists saved_listings (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  project_slug text not null references projects(slug) on delete cascade,
  created_at timestamptz not null default now(),
  unique (user_id, project_slug)
);

create index if not exists idx_saved_listings_user on saved_listings (user_id, created_at);

-- Row Level Security: end users only ever see/touch their own rows. Admin
-- code paths use the service_role key, which bypasses RLS entirely.

alter table profiles enable row level security;
drop policy if exists "profiles: read own" on profiles;
create policy "profiles: read own" on profiles for select using (auth.uid() = id);
drop policy if exists "profiles: update own" on profiles;
create policy "profiles: update own" on profiles for update using (auth.uid() = id);

alter table saved_listings enable row level security;
drop policy if exists "saved_listings: read own" on saved_listings;
create policy "saved_listings: read own" on saved_listings for select using (auth.uid() = user_id);
drop policy if exists "saved_listings: insert own" on saved_listings;
create policy "saved_listings: insert own" on saved_listings for insert with check (auth.uid() = user_id);
drop policy if exists "saved_listings: delete own" on saved_listings;
create policy "saved_listings: delete own" on saved_listings for delete using (auth.uid() = user_id);

-- Public listing data: readable by anyone (the site's anon key is exposed in
-- the browser for auth), but never writable except via the service_role key
-- (the store files / admin API routes), so RLS is enabled with select-only
-- policies and no insert/update/delete policies at all.

alter table projects enable row level security;
drop policy if exists "projects: public read" on projects;
create policy "projects: public read" on projects for select using (true);

alter table developers enable row level security;
drop policy if exists "developers: public read" on developers;
create policy "developers: public read" on developers for select using (true);

alter table neighborhoods enable row level security;
drop policy if exists "neighborhoods: public read" on neighborhoods;
create policy "neighborhoods: public read" on neighborhoods for select using (true);

alter table hero_ads enable row level security;
drop policy if exists "hero_ads: public read" on hero_ads;
create policy "hero_ads: public read" on hero_ads for select using (true);

alter table reviews enable row level security;
drop policy if exists "reviews: public read" on reviews;
create policy "reviews: public read" on reviews for select using (true);

alter table construction_companies enable row level security;
drop policy if exists "construction_companies: public read" on construction_companies;
create policy "construction_companies: public read" on construction_companies for select using (true);

alter table lands enable row level security;
drop policy if exists "lands: public read" on lands;
create policy "lands: public read" on lands for select using (true);

-- Leads and view analytics hold contact PII / raw analytics — RLS is
-- enabled with zero policies, so the anon/authenticated roles get no access
-- at all (not even read); only the service_role key (used by the API
-- routes and dashboard queries) can touch these.

alter table leads enable row level security;
alter table project_views enable row level security;

-- Lead status, assignment, and activity history -----------------------------
-- (supabase/migrations/20260827120000_lead_status.sql,
--  .../20260827120100_lead_assignment.sql, .../20260827120200_lead_activity.sql)

alter table leads add column if not exists status text not null default 'New'
  check (status in ('New', 'Contacted', 'Qualified', 'Closed'));
create index if not exists idx_leads_status on leads (status);

alter table leads add column if not exists assigned_to uuid references auth.users(id) on delete set null;
alter table leads add column if not exists assigned_at timestamptz;
create index if not exists idx_leads_assigned_to on leads (assigned_to);

create table if not exists lead_activity (
  id bigint generated always as identity primary key,
  lead_id text not null references leads(id) on delete cascade,
  note text not null,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);
create index if not exists idx_lead_activity_lead_id on lead_activity (lead_id, created_at);
alter table lead_activity enable row level security;

-- Saved searches -------------------------------------------------------------
-- (supabase/migrations/20260827120300_saved_searches.sql)

create table if not exists saved_searches (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  filters jsonb not null default '{}'::jsonb,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists idx_saved_searches_user_id on saved_searches (user_id, created_at);
drop trigger if exists trg_saved_searches_updated_at on saved_searches;
create trigger trg_saved_searches_updated_at before update on saved_searches
  for each row execute function set_updated_at();
alter table saved_searches enable row level security;

-- Owner-scoped RLS (supabase/migrations/20260831120000_saved_searches_rls.sql)
-- — buyer-owned data like saved_listings, not staff-only like leads.
drop policy if exists "saved_searches: read own" on saved_searches;
create policy "saved_searches: read own" on saved_searches for select using (auth.uid() = user_id);
drop policy if exists "saved_searches: insert own" on saved_searches;
create policy "saved_searches: insert own" on saved_searches for insert with check (auth.uid() = user_id);
drop policy if exists "saved_searches: update own" on saved_searches;
create policy "saved_searches: update own" on saved_searches for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
drop policy if exists "saved_searches: delete own" on saved_searches;
create policy "saved_searches: delete own" on saved_searches for delete using (auth.uid() = user_id);

-- Saved-search alert emails (supabase/migrations/20260925090000_saved_search_alerts.sql)
-- — is_active finally has a consumer: the weekly cron in
-- src/lib/saved-search-alerts.ts.
alter table saved_searches add column if not exists last_notified_at timestamptz;
comment on column saved_searches.is_active is 'Alerts panel "email notifications" on/off flag — consumed by the weekly saved-search alert cron (src/lib/saved-search-alerts.ts) since 2026-09-25.';
comment on column saved_searches.last_notified_at is 'Last time this search''s weekly alert email was sent — a project created/published after this counts as "new" for the next email. Null until the first email goes out.';

-- Developer team members -----------------------------------------------------
-- (supabase/migrations/20260827120400_developer_members.sql)

create table if not exists developer_members (
  id bigint generated always as identity primary key,
  developer_slug text not null references developers(slug) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null check (role in ('owner', 'sales', 'marketing', 'member')),
  created_at timestamptz not null default now(),
  unique (developer_slug, user_id)
);
create index if not exists idx_developer_members_developer_slug on developer_members (developer_slug);
create index if not exists idx_developer_members_user_id on developer_members (user_id);
alter table developer_members enable row level security;

-- Verification workflow -------------------------------------------------------
-- (supabase/migrations/20260827120500_verification_workflow.sql)
-- Indexed columns only — NOT mirrored into `data` jsonb yet, so
-- rowToProject/rowToDeveloper won't return these until the TS types and
-- projectToRow/developerToRow are updated (deliberately left for later).

alter table developers add column if not exists verification_status text not null default 'pending'
  check (verification_status in ('pending', 'approved', 'rejected', 'changes_requested'));
alter table projects add column if not exists is_verified boolean not null default false;
create index if not exists idx_developers_verification_status on developers (verification_status);

-- Admin audit log -------------------------------------------------------------
-- (supabase/migrations/20260827120600_audit_logs.sql)

create table if not exists audit_logs (
  id bigint generated always as identity primary key,
  admin_id uuid references auth.users(id) on delete set null,
  action text not null,
  entity_type text not null,
  entity_id text not null,
  old_value jsonb,
  new_value jsonb,
  created_at timestamptz not null default now()
);
create index if not exists idx_audit_logs_entity on audit_logs (entity_type, entity_id, created_at);
create index if not exists idx_audit_logs_admin_id on audit_logs (admin_id, created_at);
alter table audit_logs enable row level security;

-- Extended engagement tracking ------------------------------------------------
-- (supabase/migrations/20260827120700_project_views_event_type.sql)

alter table project_views add column if not exists event_type text not null default 'view'
  check (event_type in (
    'view', 'favorite', 'lead', 'phone_click', 'email_click', 'website_click',
    'brochure_download', 'floor_plan_view', 'virtual_tour_view', 'share'
  ));
create index if not exists idx_project_views_event_type on project_views (event_type);

-- Developer subscriptions -----------------------------------------------------
-- (supabase/migrations/20260827120800_developer_subscriptions.sql)

create table if not exists developer_subscriptions (
  id bigint generated always as identity primary key,
  developer_slug text not null references developers(slug) on delete cascade,
  plan text not null check (plan in ('free', 'professional', 'premium', 'enterprise')),
  status text,
  starts_at timestamptz,
  ends_at timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists idx_developer_subscriptions_developer_slug on developer_subscriptions (developer_slug);
alter table developer_subscriptions enable row level security;

-- User account dashboard -------------------------------------------------
-- (supabase/migrations/20260903120000_account_dashboard.sql)

alter table leads add column if not exists user_id uuid references auth.users(id) on delete set null;
create index if not exists idx_leads_user_id on leads (user_id, created_at);

drop policy if exists "leads: read own" on leads;
create policy "leads: read own" on leads for select
  using (auth.uid() = user_id or auth.email() = email);

alter table profiles add column if not exists phone text;
alter table profiles add column if not exists preferred_locations text[] not null default '{}';
alter table profiles add column if not exists preferred_property_types text[] not null default '{}';
alter table profiles add column if not exists budget_min numeric;
alter table profiles add column if not exists budget_max numeric;
alter table profiles add column if not exists preferred_bedrooms text;
alter table profiles add column if not exists notify_email boolean not null default true;
alter table profiles add column if not exists notify_new_properties boolean not null default true;
alter table profiles add column if not exists notify_price_changes boolean not null default true;
alter table profiles add column if not exists marketing_opt_in boolean not null default false;

create table if not exists saved_developers (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  developer_slug text not null references developers(slug) on delete cascade,
  created_at timestamptz not null default now(),
  unique (user_id, developer_slug)
);
create index if not exists idx_saved_developers_user on saved_developers (user_id, created_at);

alter table saved_developers enable row level security;
drop policy if exists "saved_developers: read own" on saved_developers;
create policy "saved_developers: read own" on saved_developers for select using (auth.uid() = user_id);
drop policy if exists "saved_developers: insert own" on saved_developers;
create policy "saved_developers: insert own" on saved_developers for insert with check (auth.uid() = user_id);
drop policy if exists "saved_developers: delete own" on saved_developers;
create policy "saved_developers: delete own" on saved_developers for delete using (auth.uid() = user_id);

-- Follows for the non-developer profile pages (marketing/sales companies,
-- architects, interior designers, construction companies) — keyed by
-- (entity_type, entity_slug) rather than a foreign key, since the slug
-- lives in one of five tables. Developers stay in saved_developers above.
create table if not exists saved_companies (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  entity_type text not null,
  entity_slug text not null,
  created_at timestamptz not null default now(),
  unique (user_id, entity_type, entity_slug)
);
create index if not exists idx_saved_companies_user on saved_companies (user_id, created_at);

alter table saved_companies enable row level security;
drop policy if exists "saved_companies: read own" on saved_companies;
create policy "saved_companies: read own" on saved_companies for select using (auth.uid() = user_id);
drop policy if exists "saved_companies: insert own" on saved_companies;
create policy "saved_companies: insert own" on saved_companies for insert with check (auth.uid() = user_id);
drop policy if exists "saved_companies: delete own" on saved_companies;
create policy "saved_companies: delete own" on saved_companies for delete using (auth.uid() = user_id);

-- 2026-09-08 lead pipeline + alerts (supabase/migrations/20260908130000_lead_pipeline.sql).
-- Developers work leads in Payload (New → Contacted → Site visit → Closed);
-- the status here is the buyer's copy and is mirrored from Payload on change.
alter table leads drop constraint if exists leads_status_check;
alter table leads add constraint leads_status_check
  check (status in ('New', 'Contacted', 'Qualified', 'Site visit', 'Closed'));
alter table leads add column if not exists floor_plan text;
alter table leads add column if not exists source text not null default 'request_info';

-- 2026-09-08 follow -> notification digest
-- (supabase/migrations/20260908140000_project_notification_snapshots.sql).
-- Last-notified values per project, diffed weekly by the follower-digest
-- cron (src/lib/follower-digest.ts) so it only emails a followed
-- developer's buyers about what's actually new since last week.
create table if not exists project_notification_snapshots (
  project_slug text primary key references projects(slug) on delete cascade,
  starting_price_lkr numeric,
  floor_plan_count int not null default 0,
  available_units int not null default 0,
  construction_update_count int not null default 0,
  updated_at timestamptz not null default now()
);
alter table project_notification_snapshots enable row level security;

-- Bot visit counts (2026-11-02). Written by increment_bot_hit() from middleware.ts; read by the dashboard's Bots page.
-- See supabase/migrations/20261102120000_bot_daily_stats.sql (RLS on, no policies: service role only).
create table if not exists public.bot_daily_stats (
  date date not null,
  bot_name text not null,
  category text not null,
  action text not null check (action in ('allowed', 'blocked')),
  hits bigint not null default 0,
  last_path text,
  last_seen timestamptz not null default now(),
  primary key (date, bot_name, action)
);

-- Monthly search volume per keyword for Sri Lanka, from Ubersuggest (2026-11-04). Shown on the dashboard Keywords page.
-- See supabase/migrations/20261104120000_keyword_volumes.sql (RLS on, no policies: service role only).
create table if not exists public.keyword_volumes (
  keyword text primary key,
  monthly_searches integer,
  cpc numeric,
  seo_difficulty integer,
  search_intent text,
  source text not null default 'Ubersuggest',
  location text not null default 'Sri Lanka',
  checked_at timestamptz not null default now()
);

-- keyword_volumes is keyed per country (2026-11-04): see supabase/migrations/20261104140000_keyword_volumes_country.sql.
-- alter table public.keyword_volumes add column if not exists country text not null default 'LK'; primary key becomes (keyword, country).

-- Leads can be for a land plot as well as a project (2026-11-04).
alter table payload.leads add column if not exists land_id integer references payload.lands(id) on delete set null;
create index if not exists leads_land_idx on payload.leads (land_id);
alter table payload.leads alter column project_id drop not null;

-- Leads list shows listing and developer names (2026-11-04). See supabase/migrations/20261104160000_leads_names.sql.
alter table payload.leads add column if not exists listing_name varchar;
alter table payload.leads add column if not exists developer_name varchar;

-- Map pin clicks are logged in the analytics list (2026-11-05). See supabase/migrations/20261105120000_analytics_map_pin_click.sql.
alter type payload.enum_analytics_event_type add value if not exists 'map_pin_click';

-- Compare add/remove and inquiry form field taps are logged in the analytics list (2026-11-06). See supabase/migrations/20261106120000_analytics_interactions.sql.
alter type payload.enum_analytics_event_type add value if not exists 'compare_add';
alter type payload.enum_analytics_event_type add value if not exists 'compare_remove';
alter type payload.enum_analytics_event_type add value if not exists 'form_field_focus';

-- Blog article views are logged in the analytics list (2026-11-06). See supabase/migrations/20261106130000_analytics_blog_view.sql.
alter table payload.analytics add column if not exists blog_slug varchar;
create index if not exists analytics_blog_slug_idx on payload.analytics (blog_slug);
alter type payload.enum_analytics_event_type add value if not exists 'blog_view';

-- Floor plan / plot page views are logged in the analytics list (2026-11-07). See supabase/migrations/20261107120000_analytics_floor_plan_view.sql.
alter type payload.enum_analytics_event_type add value if not exists 'floor_plan_view';

-- 2026-11-08: neighbourhood drafts. Payload column only; the public table stores isPublished inside its `data` jsonb
-- (missing = published), so nothing changes in public.neighborhoods. Migration: supabase/migrations/20261108120000_neighborhoods_is_published.sql
-- alter table payload.neighborhoods add column if not exists is_published boolean default true;

-- 2026-11-09: projects banking partners (Payload column only; public.projects reads it from `data` jsonb). Migration: supabase/migrations/20261109120000_projects_banking_partners.sql
-- alter table payload.projects add column if not exists banking_partners varchar;

-- WhatsApp lead capture (2026-11-09): buyer leaves name + number before WhatsApp opens; source "whatsapp".
alter table leads add column if not exists whatsapp_continued_at timestamptz;
-- Payload: alter type payload.enum_leads_source add value if not exists 'whatsapp'; alter table payload.leads add column if not exists whatsapp_continued_at timestamptz;
-- Payload leads: email is optional (short form and WhatsApp window leave only name + number). alter table payload.leads alter column email drop not null;

-- WhatsApp inbox archive (2026-11-16). Payload: alter table payload.whatsapp_messages add column if not exists archived boolean default false;
-- Subscribers: people who ticked "Send me ..." on the /contact form (2026-11-18). Created by the contact route; admin-only in /dashboard.
create type payload.enum_subscribers_status as enum ('subscribed','unsubscribed');
create table if not exists payload.subscribers (id serial primary key, email varchar not null, name varchar, interests varchar, source varchar default 'contact-form', status payload.enum_subscribers_status default 'subscribed', updated_at timestamptz not null default now(), created_at timestamptz not null default now());
create index if not exists subscribers_updated_at_idx on payload.subscribers (updated_at);
create index if not exists subscribers_created_at_idx on payload.subscribers (created_at);
alter table payload.payload_locked_documents_rels add column if not exists subscribers_id integer references payload.subscribers(id) on delete cascade;
create index if not exists payload_locked_documents_rels_subscribers_id_idx on payload.payload_locked_documents_rels (subscribers_id);

-- Contacts & subscribers: save every contact form submission, not only ticked ones (2026-11-18).
alter type payload.enum_subscribers_status add value if not exists 'contact_only';
alter table payload.subscribers add column if not exists company varchar, add column if not exists phone varchar, add column if not exists audience varchar, add column if not exists message varchar;
alter table payload.subscribers alter column status set default 'contact_only';


-- ---------------------------------------------------------------------------
-- Paid Featured placements (applied to live 2026-11-21, supabase/migrations/20261121120000_featured_placements.sql)
-- ---------------------------------------------------------------------------

-- A package belongs to the DEVELOPER, not a project. The developer picks which of their projects fill the slots and may swap them
-- any time until end_date.
create table if not exists featured_packages (
  id text primary key,
  developer_slug text not null,
  tier text not null check (tier in ('featured', 'premium', 'elite')),
  start_date date not null,
  end_date date not null,
  slots integer not null check (slots between 1 and 6),
  project_slugs text[] not null default '{}',
  founding_partner boolean not null default false,
  note text,
  data jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint featured_packages_dates check (end_date >= start_date),
  constraint featured_packages_slots_filled check (coalesce(array_length(project_slugs, 1), 0) <= slots)
);
create index if not exists idx_featured_packages_developer on featured_packages (developer_slug);
create index if not exists idx_featured_packages_active on featured_packages (start_date, end_date);

-- One row per booked add-on (hero slide, announcement bar, Developer of the Month, new launch, city tile, sponsored article,
-- social post, reel, newsletter). The creative is an image + headline + CTA link.
-- A hero-slide booking may point at the existing hero_ads row that renders it (hero_ad_id): hero_ads is reused for the homepage hero.
create table if not exists featured_addons (
  id text primary key,
  type text not null check (type in ('hero-slide', 'announcement-bar', 'developer-of-month', 'new-launch', 'city-tile', 'sponsored-article', 'social-post', 'reel', 'newsletter', 'website-link')), -- 'website-link' added 2026-11-26 (migration 20261126120000)
  developer_slug text not null,
  project_slug text,
  city text,
  start_date date not null,
  end_date date not null,
  creative_image text,
  creative_headline text,
  creative_subline text,
  creative_cta_label text,
  creative_cta_href text,
  hero_ad_id text,
  price_lkr integer,
  data jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint featured_addons_dates check (end_date >= start_date)
);
create index if not exists idx_featured_addons_type on featured_addons (type);
create index if not exists idx_featured_addons_developer on featured_addons (developer_slug);
create index if not exists idx_featured_addons_active on featured_addons (start_date, end_date);

-- Impressions, clicks and leads per placement, for the monthly developer report (the same events also go to GA4).
create table if not exists featured_events (
  id bigint generated always as identity primary key,
  at timestamptz not null default now(),
  event text not null check (event in ('impression', 'click', 'lead')),
  placement text not null,
  project_slug text,
  developer_slug text,
  path text
);
create index if not exists idx_featured_events_developer_at on featured_events (developer_slug, at);
create index if not exists idx_featured_events_placement on featured_events (placement);

-- Same updated_at trigger the other tables use (function already exists in docs/supabase-schema.sql).
drop trigger if exists trg_featured_packages_updated_at on featured_packages;
create trigger trg_featured_packages_updated_at before update on featured_packages for each row execute function set_updated_at();
drop trigger if exists trg_featured_addons_updated_at on featured_addons;
create trigger trg_featured_addons_updated_at before update on featured_addons for each row execute function set_updated_at();

-- Server-only tables (the app reads and writes them with the service-role key); no public access.
alter table featured_packages enable row level security;
alter table featured_addons enable row level security;
alter table featured_events enable row level security;

-- Weekly newsletter issues (Payload collection newsletter-issues, 2026-11-29): one row per week, draft until the owner approves it in /dashboard/newsletter, then sent. Payload-only, never public. Full idempotent DDL in supabase/migrations/20261129120000_newsletter_issues.sql.
do $$ begin
  create type payload.enum_newsletter_issues_status as enum ('draft', 'sent', 'skipped');
exception when duplicate_object then null; end $$;

create table if not exists payload.newsletter_issues (
  id serial primary key,
  week_of timestamptz not null,
  subject varchar not null,
  intro varchar,
  items jsonb,
  status payload.enum_newsletter_issues_status not null default 'draft',
  notice_sent_at timestamptz,
  test_sent_at timestamptz,
  sent_at timestamptz,
  sent_count numeric,
  failed_count numeric,
  failed_to varchar,
  notes varchar,
  updated_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

create index if not exists newsletter_issues_week_of_idx on payload.newsletter_issues (week_of);
create index if not exists newsletter_issues_status_idx on payload.newsletter_issues (status);
create index if not exists newsletter_issues_updated_at_idx on payload.newsletter_issues (updated_at);
create index if not exists newsletter_issues_created_at_idx on payload.newsletter_issues (created_at);

-- Payload tracks which documents are open for editing per collection.
alter table payload.payload_locked_documents_rels add column if not exists newsletter_issues_id integer;
create index if not exists payload_locked_documents_rels_newsletter_issues_id_idx on payload.payload_locked_documents_rels (newsletter_issues_id);
do $$ begin
  alter table payload.payload_locked_documents_rels
exception when duplicate_object then null; end $$;
