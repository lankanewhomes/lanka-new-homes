-- Owner yes 2026-12-15: find what keeps emptying gallery / floor plans / amenities / videos on listings.
-- Additive only: one log table + one trigger per Payload array table of projects_* and lands_*. Nothing is changed or blocked; the trigger never raises.
-- Every DELETE on those tables is logged per parent listing: how many rows went, how many are left, who (application_name, client address, role),
-- transaction id and the first 400 characters of the query. A normal save also deletes and re-inserts rows, so read it as: remaining = 0 AND the
-- list is still empty later = the loss. Remove with: select payload.drop_array_delete_logger();
create table if not exists payload._array_delete_log (
  id bigserial primary key,
  at timestamptz not null default now(),
  tbl text not null,
  parent_id text,
  deleted int not null,
  remaining int,
  app text,
  client inet,
  usr text,
  txid bigint,
  query text
);
create index if not exists _array_delete_log_at_idx on payload._array_delete_log (at desc);
create index if not exists _array_delete_log_parent_idx on payload._array_delete_log (tbl, parent_id);

create or replace function payload._log_array_delete() returns trigger language plpgsql as $$
declare r record; rem int;
begin
  begin
    for r in select _parent_id::text as pid, count(*)::int as n from old_rows group by 1 limit 500 loop
      begin
        execute format('select count(*)::int from payload.%I where _parent_id::text = $1', tg_table_name) into rem using r.pid;
      exception when others then rem := null;
      end;
      insert into payload._array_delete_log (tbl, parent_id, deleted, remaining, app, client, usr, txid, query)
      values (tg_table_name, r.pid, r.n, rem, current_setting('application_name', true), inet_client_addr(), session_user, txid_current(), left(current_query(), 400));
    end loop;
  exception when others then
    null; -- never block a delete because of logging
  end;
  return null;
end $$;

do $$
declare t record;
begin
  for t in
    select c.table_name from information_schema.columns c
    where c.table_schema = 'payload' and c.column_name = '_parent_id'
      and (c.table_name like 'projects\_%' or c.table_name like 'lands\_%')
  loop
    execute format('drop trigger if exists array_delete_log on payload.%I', t.table_name);
    execute format('create trigger array_delete_log after delete on payload.%I referencing old table as old_rows for each statement execute function payload._log_array_delete()', t.table_name);
  end loop;
end $$;

create or replace function payload.drop_array_delete_logger() returns void language plpgsql as $$
declare t record;
begin
  for t in select c.table_name from information_schema.columns c where c.table_schema = 'payload' and c.column_name = '_parent_id' and (c.table_name like 'projects\_%' or c.table_name like 'lands\_%') loop
    execute format('drop trigger if exists array_delete_log on payload.%I', t.table_name);
  end loop;
end $$;
