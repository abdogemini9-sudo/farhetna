-- =============================================================================
-- FARHETNA — Phase 1 Core Schema, RLS + RBAC, Storage, and Public SSR RPC
-- Follows Supabase Postgres Best Practices:
--   - Wrapped (select auth.uid()) in all RLS policies
--   - Explicit indexes on all foreign keys and RLS filter columns
--   - Private schema for SECURITY DEFINER helpers with search_path = ''
--   - Strict role-escalation prevention on profiles
-- =============================================================================

create schema if not exists private;

-- 1. Enums
do $$
begin
  if not exists (select 1 from pg_type where typname = 'app_role') then
    create type public.app_role as enum ('customer', 'operator', 'reseller', 'admin');
  end if;
  if not exists (select 1 from pg_type where typname = 'event_category_key') then
    create type public.event_category_key as enum (
      'wedding',
      'engagement',
      'katb_ketab',
      'birthday',
      'graduation',
      'other'
    );
  end if;
  if not exists (select 1 from pg_type where typname = 'invitation_status') then
    create type public.invitation_status as enum ('draft', 'published', 'archived');
  end if;
end $$;

-- 2. Shared updated_at trigger function
create or replace function private.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- 3. Profiles Table (1:1 with auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  phone text,
  role public.app_role not null default 'customer',
  locale text not null default 'ar-EG',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists profiles_role_idx on public.profiles (role);

drop trigger if exists profiles_set_updated_at on public.profiles;
create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function private.set_updated_at();

-- Auto-create profile on Supabase Auth signup (always defaults to 'customer')
create or replace function private.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name, locale, role)
  values (
    new.id,
    nullif(trim(coalesce(new.raw_user_meta_data ->> 'full_name', '')), ''),
    'ar-EG',
    'customer'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function private.handle_new_user();

-- Private RBAC helper (never exposed directly to anon/authenticated)
create or replace function private.is_admin()
returns boolean
language sql
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.profiles
    where id = (select auth.uid())
      and role = 'admin'
  );
$$;

revoke execute on function private.is_admin() from public, anon, authenticated;

-- 4. Reusable Templates Catalog
create table if not exists public.templates (
  key text primary key check (key ~ '^[a-z0-9-]+$'),
  name_ar text not null,
  name_en text not null,
  description_ar text not null,
  theme jsonb not null default '{}'::jsonb,
  active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists templates_active_sort_idx
  on public.templates (active, sort_order)
  where active = true;

drop trigger if exists templates_set_updated_at on public.templates;
create trigger templates_set_updated_at
  before update on public.templates
  for each row execute function private.set_updated_at();

-- 5. Events Table
create table if not exists public.events (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles(id) on delete cascade,
  category public.event_category_key not null default 'wedding',
  title text not null check (char_length(trim(title)) >= 2 and char_length(title) <= 140),
  starts_at timestamptz,
  venue_name text,
  venue_address text,
  map_url text check (map_url is null or map_url ~ '^https://'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists events_owner_id_idx on public.events (owner_id, created_at desc);

drop trigger if exists events_set_updated_at on public.events;
create trigger events_set_updated_at
  before update on public.events
  for each row execute function private.set_updated_at();

-- 6. Invitations Table
create table if not exists public.invitations (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events(id) on delete cascade,
  owner_id uuid not null references public.profiles(id) on delete cascade,
  slug text not null unique check (slug ~ '^[a-z0-9][a-z0-9-]{1,62}[a-z0-9]$'),
  template_key text not null references public.templates(key) on update cascade,
  status public.invitation_status not null default 'draft',
  content jsonb not null default '{}'::jsonb,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists invitations_owner_id_idx on public.invitations (owner_id, created_at desc);
create index if not exists invitations_event_id_idx on public.invitations (event_id);
create index if not exists invitations_template_key_idx on public.invitations (template_key);
create index if not exists invitations_published_slug_idx
  on public.invitations (slug)
  where status = 'published';

drop trigger if exists invitations_set_updated_at on public.invitations;
create trigger invitations_set_updated_at
  before update on public.invitations
  for each row execute function private.set_updated_at();

-- =============================================================================
-- 7. Row Level Security (RLS) Policies
-- =============================================================================

alter table public.profiles enable row level security;
alter table public.profiles force row level security;

drop policy if exists profiles_select_own on public.profiles;
create policy profiles_select_own on public.profiles
  for select
  to authenticated
  using (id = (select auth.uid()) or (select private.is_admin()));

-- Users may update own profile fields but CANNOT escalate their own role
drop policy if exists profiles_update_own on public.profiles;
create policy profiles_update_own on public.profiles
  for update
  to authenticated
  using (id = (select auth.uid()))
  with check (
    id = (select auth.uid())
    and role = (select p.role from public.profiles p where p.id = (select auth.uid()))
  );

alter table public.templates enable row level security;
alter table public.templates force row level security;

drop policy if exists templates_select_active on public.templates;
create policy templates_select_active on public.templates
  for select
  to anon, authenticated
  using (active = true or (select private.is_admin()));

drop policy if exists templates_admin_write on public.templates;
create policy templates_admin_write on public.templates
  for all
  to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

alter table public.events enable row level security;
alter table public.events force row level security;

drop policy if exists events_owner_all on public.events;
create policy events_owner_all on public.events
  for all
  to authenticated
  using (owner_id = (select auth.uid()) or (select private.is_admin()))
  with check (owner_id = (select auth.uid()) or (select private.is_admin()));

alter table public.invitations enable row level security;
alter table public.invitations force row level security;

drop policy if exists invitations_owner_all on public.invitations;
create policy invitations_owner_all on public.invitations
  for all
  to authenticated
  using (owner_id = (select auth.uid()) or (select private.is_admin()))
  with check (owner_id = (select auth.uid()) or (select private.is_admin()));

-- =============================================================================
-- 8. Scoped Public SSR RPC (exposes ONLY published invitations, zero PII/owner_id)
-- =============================================================================

create or replace function public.get_public_invitation(p_slug text)
returns jsonb
language sql
security definer
set search_path = ''
as $$
  select jsonb_build_object(
    'slug', i.slug,
    'status', i.status,
    'content', i.content,
    'published_at', i.published_at,
    'event', jsonb_build_object(
      'category', e.category,
      'title', e.title,
      'starts_at', e.starts_at,
      'venue_name', e.venue_name,
      'venue_address', e.venue_address,
      'map_url', e.map_url
    ),
    'template', jsonb_build_object(
      'key', t.key,
      'name_ar', t.name_ar,
      'theme', t.theme
    )
  )
  from public.invitations i
  join public.events e on e.id = i.event_id
  join public.templates t on t.key = i.template_key
  where i.slug = lower(trim(p_slug))
    and i.status = 'published'
  limit 1;
$$;

revoke execute on function public.get_public_invitation(text) from public;
grant execute on function public.get_public_invitation(text) to anon, authenticated;

-- =============================================================================
-- 9. Storage Bucket (farhetna-media) with Tenant-Scoped RLS
-- =============================================================================

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'farhetna-media',
  'farhetna-media',
  true,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do nothing;

drop policy if exists farhetna_media_public_read on storage.objects;
create policy farhetna_media_public_read on storage.objects
  for select
  to anon, authenticated
  using (bucket_id = 'farhetna-media');

drop policy if exists farhetna_media_owner_insert on storage.objects;
create policy farhetna_media_owner_insert on storage.objects
  for insert
  to authenticated
  with check (
    bucket_id = 'farhetna-media'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

drop policy if exists farhetna_media_owner_delete on storage.objects;
create policy farhetna_media_owner_delete on storage.objects
  for delete
  to authenticated
  using (
    bucket_id = 'farhetna-media'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

-- =============================================================================
-- 10. Seed Initial Egyptian Templates (Idempotent)
-- =============================================================================

insert into public.templates (key, name_ar, name_en, description_ar, theme, active, sort_order)
values
  (
    'dark-red',
    'العنابي الملكي',
    'Royal Burgundy',
    'تصميم فاخر باللون العنابي الداكن والورق الكريمي الدافئ مع ختم الشمع.',
    '{"bg":"#FFF7EB","surface":"#FFFDF9","fg":"#3d1518","accent":"#511419","headingFont":"Amiri, serif"}'::jsonb,
    true,
    1
  ),
  (
    'emerald-gold',
    'الزمردي والذهبي',
    'Emerald & Gold',
    'أناقة الأخضر الزمردي العميق مع لمسات الذهب لحفلات الزفاف وكتب الكتاب.',
    '{"bg":"#FAF6EE","surface":"#FFFDF8","fg":"#132A22","accent":"#123C2E","headingFont":"Amiri, serif"}'::jsonb,
    true,
    2
  ),
  (
    'royal-ivory',
    'العاجي والذهبي الملكي',
    'Royal Ivory Gold',
    'طابع فندقي راقٍ بدرجات البرونز الذهبي والعاجي المشرق.',
    '{"bg":"#FFFDF7","surface":"#FFFFFF","fg":"#3A2D18","accent":"#7A5B26","headingFont":"Amiri, serif"}'::jsonb,
    true,
    3
  ),
  (
    'minimal-brown',
    'الموكا والبيج الهادئ',
    'Minimal Mocha',
    'بساطة عصرية بدرجات القهوة الدافئة والبيج الطبيعي.',
    '{"bg":"#FBF6F0","surface":"#FFFDFB","fg":"#38251C","accent":"#5C3D2E","headingFont":"Amiri, serif"}'::jsonb,
    true,
    4
  ),
  (
    'blush-rose',
    'الوردي الرومانسي',
    'Blush Rose',
    'درجات الورد الدافئ والكريمي الناعم لحفلات الخطوبة وقراءة الفاتحة.',
    '{"bg":"#FFF7F8","surface":"#FFFFFF","fg":"#4A1F28","accent":"#8C3B4A","headingFont":"Amiri, serif"}'::jsonb,
    true,
    5
  )
on conflict (key) do update
set name_ar = excluded.name_ar,
    name_en = excluded.name_en,
    description_ar = excluded.description_ar,
    theme = excluded.theme,
    sort_order = excluded.sort_order;
