-- Arman's Gaming Studio: admin CMS schema
-- Run this entire file in Supabase Dashboard -> SQL Editor after creating the admin Auth user.
-- Replace the email in the final INSERT with the email of your existing admin Auth user.

create extension if not exists pgcrypto;

create table if not exists public.admin_users (
  user_id uuid primary key references auth.users (id) on delete cascade,
  email text not null unique,
  created_at timestamptz not null default now()
);

create table if not exists public.games (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title text not null check (char_length(title) between 1 and 90),
  short_description text not null default '' check (char_length(short_description) <= 180),
  description text not null default '',
  genre text not null default '',
  platforms text[] not null default '{}',
  status text not null default 'in_development'
    check (status in ('in_development', 'coming_soon', 'released')),
  project_url text,
  cover_image_url text,
  is_featured boolean not null default false,
  is_published boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists games_public_order_idx
  on public.games (is_published, sort_order, created_at desc);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists games_set_updated_at on public.games;
create trigger games_set_updated_at
before update on public.games
for each row execute function public.set_updated_at();

-- SECURITY INVOKER is intentional: this helper sees only the caller's own
-- admin_users row under the admin_users self-read policy.
create or replace function public.is_admin()
returns boolean
language sql
stable
security invoker
set search_path = ''
as $$
  select exists (
    select 1
    from public.admin_users
    where user_id = (select auth.uid())
  );
$$;

alter table public.admin_users enable row level security;
alter table public.games enable row level security;

drop policy if exists "Admins can read their own admin record" on public.admin_users;
create policy "Admins can read their own admin record"
on public.admin_users
for select
to authenticated
using (user_id = (select auth.uid()));

drop policy if exists "Public can read published games" on public.games;
create policy "Public can read published games"
on public.games
for select
to anon, authenticated
using (is_published = true);

drop policy if exists "Admins can read all games" on public.games;
create policy "Admins can read all games"
on public.games
for select
to authenticated
using (public.is_admin());

drop policy if exists "Admins can insert games" on public.games;
create policy "Admins can insert games"
on public.games
for insert
to authenticated
with check (public.is_admin());

drop policy if exists "Admins can update games" on public.games;
create policy "Admins can update games"
on public.games
for update
to authenticated
using (public.is_admin())
with check (public.is_admin());

drop policy if exists "Admins can delete games" on public.games;
create policy "Admins can delete games"
on public.games
for delete
to authenticated
using (public.is_admin());

-- Explicit grants are included because newer Supabase projects may not expose
-- newly-created public tables to the Data API automatically.
grant usage on schema public to anon, authenticated;
grant select on public.games to anon, authenticated;
grant insert, update, delete on public.games to authenticated;
grant select on public.admin_users to authenticated;
grant execute on function public.is_admin() to authenticated;

-- Public bucket: visitors can load published covers via public URLs.
-- Only authorized admin users can list/upload/replace/delete objects.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'game-media',
  'game-media',
  true,
  8388608,
  array['image/png', 'image/jpeg', 'image/webp']
)
on conflict (id) do update
set public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Admins can manage game media" on storage.objects;
create policy "Admins can manage game media"
on storage.objects
for all
to authenticated
using (bucket_id = 'game-media' and public.is_admin())
with check (bucket_id = 'game-media' and public.is_admin());

-- Add your pre-created Supabase Auth user as the first studio admin.
-- Create the user in Authentication -> Users first, then replace the email below.
insert into public.admin_users (user_id, email)
select id, lower(email)
from auth.users
where lower(email) = lower('REPLACE_WITH_YOUR_ADMIN_EMAIL')
  and email is not null
on conflict (user_id) do update
set email = excluded.email;

-- Verification queries:
-- select * from public.admin_users;
-- select count(*) as games_count from public.games;
