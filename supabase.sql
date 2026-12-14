-- Lift Log database setup. Paste this whole file into Supabase: SQL Editor, New query, Run.
-- Safe to run more than once.

create table if not exists public.lifters (
  user_id      uuid primary key default auth.uid() references auth.users on delete cascade,
  display_name text not null,
  household    text not null check (char_length(household) >= 6),
  last_seen    timestamptz
);

create table if not exists public.sessions (
  id          text primary key,
  user_id     uuid not null default auth.uid() references auth.users on delete cascade,
  household   text not null,
  lifter_name text not null,
  ts          bigint not null,
  program     text,
  data        jsonb not null,
  created_at  timestamptz not null default now()
);
create index if not exists sessions_household_ts on public.sessions (household, ts desc);

alter table public.lifters  enable row level security;
alter table public.sessions enable row level security;

-- The household code of whoever is signed in.
create or replace function public.my_household() returns text
language sql stable security definer set search_path = public
as $$ select household from public.lifters where user_id = auth.uid() $$;

drop policy if exists lifters_read   on public.lifters;
drop policy if exists lifters_insert on public.lifters;
drop policy if exists lifters_update on public.lifters;
create policy lifters_read   on public.lifters for select to authenticated using (user_id = auth.uid() or household = public.my_household());
create policy lifters_insert on public.lifters for insert to authenticated with check (user_id = auth.uid());
create policy lifters_update on public.lifters for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

drop policy if exists sessions_read   on public.sessions;
drop policy if exists sessions_insert on public.sessions;
drop policy if exists sessions_update on public.sessions;
drop policy if exists sessions_delete on public.sessions;
create policy sessions_read   on public.sessions for select to authenticated using (household = public.my_household());
create policy sessions_insert on public.sessions for insert to authenticated with check (user_id = auth.uid() and household = public.my_household());
create policy sessions_update on public.sessions for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid() and household = public.my_household());
create policy sessions_delete on public.sessions for delete to authenticated using (user_id = auth.uid());

grant usage on schema public to authenticated;
grant select, insert, update on public.lifters to authenticated;
grant select, insert, update, delete on public.sessions to authenticated;
