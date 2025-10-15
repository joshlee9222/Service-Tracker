-- Service Tracker: database setup for a NEW, empty Supabase project.
-- Paste the whole file into the Supabase SQL Editor and run it once.
-- If any part fails, nothing is changed.

begin;

-- Tables ---------------------------------------------------------------

create table public.profiles (
  user_id     text primary key,          -- the Clerk user id
  random_id   bigint not null unique,    -- the id used in profile links
  name        text not null default '',
  description text,
  pfp         text,
  skills      text[] not null default '{}',
  interests   text[] not null default '{}',
  saved       text[] not null default '{}',
  award_id    integer check (award_id between 0 and 5)  -- null = opted out
);

create table public.experiences (
  id                  bigint generated always as identity primary key,
  random_user_id      bigint not null
                      references public.profiles (random_id)
                      on update cascade on delete cascade,
  org_name            text not null,
  role                text not null default '',
  duration            numeric not null check (duration > 0),  -- minutes
  "time"              timestamptz not null,
  count_towards_award boolean not null default true,
  contact             text
);
create index experiences_random_user_id_idx on public.experiences (random_user_id);

create table public.organizations (
  url_name             text primary key,  -- used in links, e.g. food-bank
  name                 text not null,
  short_desc           text not null default '',
  long_desc            text not null default '',
  interest             text not null default '',
  general_requirements text[] not null default '{}',
  keywords             text[] not null default '{}',
  roles                jsonb not null default '[]',
  website              text,
  address              text,
  phone                text,
  email                text,
  sign_up              text,
  pfp                  text
);

-- Row-level security ---------------------------------------------------
-- auth.jwt() ->> 'sub' is the signed-in person's Clerk user id.

alter table public.profiles      enable row level security;
alter table public.experiences   enable row level security;
alter table public.organizations enable row level security;

create policy "Read own profile" on public.profiles
  for select to authenticated
  using (user_id = (select auth.jwt() ->> 'sub'));

create policy "Create own profile" on public.profiles
  for insert to authenticated
  with check (user_id = (select auth.jwt() ->> 'sub'));

create policy "Update own profile" on public.profiles
  for update to authenticated
  using (user_id = (select auth.jwt() ->> 'sub'))
  with check (user_id = (select auth.jwt() ->> 'sub'));

create policy "Manage own hours" on public.experiences
  for all to authenticated
  using (random_user_id in (
    select random_id from public.profiles
    where user_id = (select auth.jwt() ->> 'sub')))
  with check (random_user_id in (
    select random_id from public.profiles
    where user_id = (select auth.jwt() ->> 'sub')));

-- Anyone can read organizations. Only you can edit them, in the dashboard.
create policy "Anyone can read organizations" on public.organizations
  for select to anon, authenticated
  using (true);

-- API access -----------------------------------------------------------
-- The rules above still decide which rows each person gets.

revoke all on public.profiles, public.experiences, public.organizations
  from anon, authenticated;
grant select on public.profiles, public.experiences, public.organizations
  to anon, authenticated;
grant insert, update on public.profiles to authenticated;
grant insert, update, delete on public.experiences to authenticated;

commit;
