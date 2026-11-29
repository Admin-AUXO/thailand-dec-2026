create schema if not exists private;
revoke all on schema private from public, anon, authenticated;

create table if not exists private.sites (
  app text primary key,
  other text not null,
  hash text not null
);
revoke all on private.sites from public, anon, authenticated;
alter table private.sites enable row level security;

insert into private.sites (app, other, hash) values
  ('thailand-her', 'thailand-trip', '{{HER_HASH}}'),
  ('thailand-trip', 'thailand-her', '{{TRIP_HASH}}')
on conflict (app) do update set hash = excluded.hash, other = excluded.other;

create or replace function public.td_sync(
  p_secret text,
  p_rows jsonb default '[]',
  p_events jsonb default '[]',
  p_since timestamptz default null,
  p_esince timestamptz default null,
  p_want text default ''
) returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  me private.sites;
  t timestamptz := pg_catalog.clock_timestamp();
  ans jsonb;
begin
  select * into me from private.sites s
    where s.hash = pg_catalog.encode(pg_catalog.sha256(pg_catalog.convert_to(coalesce(p_secret, ''), 'UTF8')), 'hex');
  if me.app is null then
    raise exception 'not allowed' using errcode = '42501';
  end if;
  if pg_catalog.jsonb_typeof(p_rows) <> 'array' or pg_catalog.jsonb_typeof(p_events) <> 'array'
     or pg_catalog.jsonb_array_length(p_rows) > 500 or pg_catalog.jsonb_array_length(p_events) > 1000
     or pg_catalog.length(p_rows::text) + pg_catalog.length(p_events::text) > 1000000 then
    raise exception 'too much data' using errcode = '22023';
  end if;

  insert into public.progress as g (app, id, done, note, updated_at)
  select distinct on (x.id) me.app, pg_catalog.left(x.id, 120), coalesce(x.done, false), pg_catalog.left(x.note, 8000), least(x.updated_at, t + interval '1 minute')
  from pg_catalog.jsonb_to_recordset(p_rows) as x(id text, done boolean, note text, updated_at timestamptz)
  where x.id is not null and x.updated_at is not null
  order by x.id, x.updated_at desc
  on conflict (app, id) do update set done = excluded.done, note = excluded.note, updated_at = excluded.updated_at
  where g.updated_at < excluded.updated_at;

  insert into public.events (id, app, device, item, kind, action, old, new, at)
  select pg_catalog.left(x.id, 60), me.app, pg_catalog.left(x.device, 40), pg_catalog.left(x.item, 120), pg_catalog.left(x.kind, 20), pg_catalog.left(x.action, 20), pg_catalog.left(x.old, 8000), pg_catalog.left(x.new, 8000), x.at
  from pg_catalog.jsonb_to_recordset(p_events) as x(id text, device text, item text, kind text, action text, old text, new text, at timestamptz)
  where x.id is not null and x.item is not null and x.at is not null
  on conflict (id) do nothing;

  select pg_catalog.jsonb_build_object(
    'now', t,
    'rows', coalesce((select pg_catalog.jsonb_agg(pg_catalog.jsonb_build_object('id', g.id, 'done', g.done, 'note', g.note, 'updated_at', g.updated_at))
      from public.progress g where g.app = me.app and (p_since is null or g.synced_at >= p_since)), '[]'::jsonb),
    'events', case when p_want = 'history' then coalesce((select pg_catalog.jsonb_agg(pg_catalog.to_jsonb(e)) from
      (select v.* from public.events v where v.app = me.app and (p_esince is null or v.synced_at >= p_esince) order by v.synced_at desc limit 1000) e), '[]'::jsonb) else '[]'::jsonb end,
    'shared', case when p_want = 'spend' then coalesce((select pg_catalog.jsonb_agg(pg_catalog.jsonb_build_object('id', g.id, 'note', g.note))
      from public.progress g where g.app = me.other and g.id like 'exs-%' and g.note <> ''), '[]'::jsonb) else '[]'::jsonb end,
    'letters', case when me.app = 'thailand-her' then coalesce((select pg_catalog.jsonb_agg(pg_catalog.jsonb_build_object('id', g.id, 'note', g.note))
      from public.progress g where g.app = me.other and g.id like 'ln-%' and g.note <> '' and (g.note::jsonb ->> 'u')::timestamptz <= t), '[]'::jsonb) else '[]'::jsonb end,
    'her', case when me.app = 'thailand-trip' and p_want = 'her' then pg_catalog.jsonb_build_object(
      'rows', coalesce((select pg_catalog.jsonb_agg(pg_catalog.jsonb_build_object('id', g.id, 'done', g.done, 'note', g.note)) from public.progress g
        where g.app = me.other and (g.id ~ '^(q|bd|pk|lr)-' or g.id ~ '^(nt-day|nt-mood|jr)-')), '[]'::jsonb),
      'events', coalesce((select pg_catalog.jsonb_agg(pg_catalog.to_jsonb(e)) from (select v.item, v.device, v.at from public.events v
        where v.app = me.other and v.item ~ '^(q|bd|pk|lr)-' order by v.at desc limit 15) e), '[]'::jsonb)) else null end
  ) into ans;
  return ans;
end $$;

revoke all on function public.td_sync(text, jsonb, jsonb, timestamptz, timestamptz, text) from public, anon, authenticated;
grant execute on function public.td_sync(text, jsonb, jsonb, timestamptz, timestamptz, text) to anon;

drop trigger if exists progress_newest on public.progress;
create trigger progress_newest before insert or update on public.progress for each row execute function public.keep_newest();
