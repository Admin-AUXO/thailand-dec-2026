# Shared sync with Supabase (optional)

The sites work fully without this. Ticks, notes and the history are saved on each phone. Switch sync on when you want her ticks to show on his phone and the history to be shared.

The tables, triggers and policies are set up in the existing Free project (29 Nov 2026), so steps 1 and 2 are done. Steps 3 to 5 remain:

1. Create a Supabase project (free tier is enough).
2. Open the SQL editor and run the script below once.
3. Copy the project URL and the `anon` public key from Project settings, API.
4. Add two GitHub Actions secrets to `Admin-AUXO/thailand-dec-2026`:
   `gh secret set PUBLIC_SUPABASE_URL` and `gh secret set PUBLIC_SUPABASE_ANON_KEY`.
5. Re-run the deploy workflow (Actions, Deploy to GitHub Pages, Run workflow). The "Sync off" pill turns into "Sync on".

The anon key ends up inside the encrypted pages only. Anyone who unlocks a site can read it, so treat the two apps as one trusted group. The policies below limit the key to the two app ids and make the event log append-only.

## SQL

```sql
create table if not exists public.progress (
  app text not null,
  id text not null,
  done boolean not null default false,
  note text,
  updated_at timestamptz not null default now(),
  synced_at timestamptz not null default now(),
  primary key (app, id)
);

create table if not exists public.events (
  id text primary key,
  app text not null,
  device text,
  item text not null,
  kind text,
  action text,
  old text,
  new text,
  at timestamptz not null default now(),
  synced_at timestamptz not null default now()
);

create index if not exists events_app_at on public.events (app, at desc);
create index if not exists events_app_synced on public.events (app, synced_at);
create index if not exists progress_app_synced on public.progress (app, synced_at);

create or replace function public.keep_newest() returns trigger language plpgsql set search_path = '' as $$
begin
  if tg_op = 'UPDATE' and new.updated_at <= old.updated_at then
    return null;
  end if;
  new.synced_at := now();
  return new;
end $$;

drop trigger if exists progress_newest on public.progress;
create trigger progress_newest before insert or update on public.progress
  for each row execute function public.keep_newest();

create or replace function public.stamp_sync() returns trigger language plpgsql set search_path = '' as $$
begin
  new.synced_at := now();
  return new;
end $$;

drop trigger if exists events_stamp on public.events;
create trigger events_stamp before insert on public.events
  for each row execute function public.stamp_sync();

alter table public.progress enable row level security;
alter table public.events enable row level security;

revoke all on public.progress, public.events from anon, authenticated;
grant select, insert, update on public.progress to anon;
grant select, insert on public.events to anon;
revoke all on function public.keep_newest() from public, anon, authenticated;
revoke all on function public.stamp_sync() from public, anon, authenticated;

create policy progress_read on public.progress for select to anon
  using (app in ('thailand-her', 'thailand-trip'));
create policy progress_insert on public.progress for insert to anon
  with check (app in ('thailand-her', 'thailand-trip'));
create policy progress_update on public.progress for update to anon
  using (app in ('thailand-her', 'thailand-trip'))
  with check (app in ('thailand-her', 'thailand-trip'));

create policy events_read on public.events for select to anon
  using (app in ('thailand-her', 'thailand-trip'));
create policy events_insert on public.events for insert to anon
  with check (app in ('thailand-her', 'thailand-trip'));
```

There is no update or delete policy on `events`, so the log can only grow. There is no delete policy on `progress` either: unticking writes `done = false`.

## What the apps store

- `progress`: one row per item. `app` is `thailand-her` (her guide) or `thailand-trip` (his packing list). `id` is the item id, for example `q-ride-a-tuk-tuk-through-the-dawn`, `pk-passport`, `bd-first-tuk-tuk` or `nt-day-sat5`. Ticks use `done`; notes use `note`.
- `events`: one row per change with the device label ("her phone" or "his phone"), the item, the old and new value and the time.
- Her site reads and writes `thailand-her`. His site reads it read-only on the "Her progress" page and writes `thailand-trip`.
- Conflicts: the newest `updated_at` wins per item. Events are merged by id, so history is never lost.

## How the sync stays cheap

| What | When | Size |
|---|---|---|
| Save on the phone | Every tick, at once, offline too | No network |
| Upload | 4 seconds after the last tick (batched), or when the app is hidden | One small batch |
| Download progress | On open, on return after 30 seconds away, every 5 minutes while visible | Only rows changed since the last sync (`synced_at` cursor), about 0.1 KB each |
| Download history | Only while the History page is open | Only new events |
| Her progress page | On open, on return, every 2 minutes while visible | About 100 rows and the 15 latest events, with the last copy shown offline |

- **Cost: nothing.** The Supabase Free plan has unlimited API requests, 500 MB of database and 5 GB of egress. A heavy estimate for two phones over 13 days is under 50 MB of traffic and under 1 MB stored.
- **Why not realtime:** a live socket uses battery and data all day for a list that changes a few times an hour. Polling on open is enough.
- **Conflicts:** the newest change per item wins, and the database itself refuses an older one, so a phone that was offline cannot overwrite newer ticks.
- **Clock differences:** the cursor uses the server clock with a 10 second overlap, so a phone with the wrong time still receives every change.
- **Pausing:** Free projects pause after a week without activity. Create it close to the trip; daily use keeps it awake. If it pauses, both apps keep working and upload when it is back.
- **After the trip:** export a backup from History on both phones, then delete the project.

## Backup without Supabase

History, then Export backup, downloads or shares a JSON file. Import backup merges it back, newest change per item wins. Do this before resetting a phone.

## One-call sync (installed 29 Nov 2026)

`docs/sync.sql` adds `td_sync`, the only thing the public key can call. One request uploads and downloads together, and each site proves itself with a secret derived from its passphrase and salt, so neither site can read the other's private rows. Letters are held back by the database until their time. If a passphrase or salt changes, run the insert into `private.sites` again with the new hashes. The direct table grants and policies described above are no longer used.
