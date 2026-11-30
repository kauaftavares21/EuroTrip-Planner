-- Private shared trip storage. Run in the Supabase SQL Editor.
create table if not exists public.trip_members (
  trip_id uuid not null,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null default 'member' check (role in ('owner', 'member')),
  created_at timestamptz not null default now(),
  primary key (trip_id, user_id)
);

create table if not exists public.trip_sections (
  trip_id uuid not null,
  section text not null check (section in ('settings','cities','expenses','activities','legs','places','checklist','links','tips','dishes')),
  data jsonb not null,
  updated_at timestamptz not null default now(),
  updated_by uuid not null references auth.users(id),
  primary key (trip_id, section)
);

alter table public.trip_members enable row level security;
alter table public.trip_sections enable row level security;

revoke all on public.trip_members from anon, authenticated, public;
revoke all on public.trip_sections from anon, authenticated, public;
grant select on public.trip_members to authenticated;
grant select, insert, update on public.trip_sections to authenticated;

drop policy if exists "members can read their membership" on public.trip_members;
create policy "members can read their membership"
  on public.trip_members for select to authenticated
  using (user_id = (select auth.uid()));

drop policy if exists "trip members can read sections" on public.trip_sections;
create policy "trip members can read sections"
  on public.trip_sections for select to authenticated
  using (exists (
    select 1 from public.trip_members m
    where m.trip_id = trip_sections.trip_id and m.user_id = (select auth.uid())
  ));

drop policy if exists "trip members can create sections" on public.trip_sections;
create policy "trip members can create sections"
  on public.trip_sections for insert to authenticated
  with check (exists (
    select 1 from public.trip_members m
    where m.trip_id = trip_sections.trip_id and m.user_id = (select auth.uid())
  ) and updated_by = (select auth.uid()));

drop policy if exists "trip members can update sections" on public.trip_sections;
create policy "trip members can update sections"
  on public.trip_sections for update to authenticated
  using (exists (
    select 1 from public.trip_members m
    where m.trip_id = trip_sections.trip_id and m.user_id = (select auth.uid())
  ))
  with check (exists (
    select 1 from public.trip_members m
    where m.trip_id = trip_sections.trip_id and m.user_id = (select auth.uid())
  ) and updated_by = (select auth.uid()));

-- Enable Realtime for shared updates. Run once per project.
alter publication supabase_realtime add table public.trip_sections;
