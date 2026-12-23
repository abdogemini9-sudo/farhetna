-- =============================================================================
-- FARHETNA — Phase 2: Guests, RSVP, Privacy-Preserving Analytics & Sharing
-- Follows Supabase Postgres Best Practices:
--   - Wrapped (select auth.uid()) in all RLS policies
--   - FORCE ROW LEVEL SECURITY on all tenant tables
--   - Explicit indexes on all foreign keys and filter columns
--   - Scoped SECURITY DEFINER RPCs with set search_path = ''
-- =============================================================================

-- 1. Enum
do $$
begin
  if not exists (select 1 from pg_type where typname = 'rsvp_status') then
    create type public.rsvp_status as enum ('pending', 'attending', 'declined');
  end if;
end $$;

-- 2. Guests Table
create table if not exists public.guests (
  id uuid primary key default gen_random_uuid(),
  invitation_id uuid not null references public.invitations(id) on delete cascade,
  owner_id uuid not null references public.profiles(id) on delete cascade,
  full_name text not null check (char_length(trim(full_name)) >= 2 and char_length(full_name) <= 100),
  phone text,
  guest_group text not null default 'عام',
  greeting text,
  invite_code text not null check (invite_code ~ '^[A-Za-z0-9_-]{4,24}$'),
  rsvp_status public.rsvp_status not null default 'pending',
  party_size integer not null default 1 check (party_size between 0 and 20),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (invitation_id, invite_code)
);

create index if not exists guests_invitation_id_idx on public.guests (invitation_id, created_at desc);
create index if not exists guests_owner_id_idx on public.guests (owner_id);

drop trigger if exists guests_set_updated_at on public.guests;
create trigger guests_set_updated_at
  before update on public.guests
  for each row execute function private.set_updated_at();

-- 3. RSVP Responses Table
create table if not exists public.rsvp_responses (
  id uuid primary key default gen_random_uuid(),
  invitation_id uuid not null references public.invitations(id) on delete cascade,
  guest_id uuid references public.guests(id) on delete set null,
  guest_name text not null check (char_length(trim(guest_name)) >= 2 and char_length(guest_name) <= 100),
  attending boolean not null,
  party_size integer not null default 1 check (party_size between 0 and 20),
  message text check (message is null or char_length(message) <= 500),
  created_at timestamptz not null default now()
);

create index if not exists rsvp_responses_invitation_id_idx
  on public.rsvp_responses (invitation_id, created_at desc);
create index if not exists rsvp_responses_guest_id_idx
  on public.rsvp_responses (guest_id)
  where guest_id is not null;

-- 4. Privacy-Preserving Invitation Views Table
create table if not exists public.invitation_views (
  id bigint generated always as identity primary key,
  invitation_id uuid not null references public.invitations(id) on delete cascade,
  visitor_hash text not null check (char_length(visitor_hash) between 8 and 128),
  device_type text not null check (device_type in ('mobile', 'desktop')),
  referrer text check (referrer is null or char_length(referrer) <= 500),
  viewed_at timestamptz not null default now()
);

create index if not exists invitation_views_invitation_id_idx
  on public.invitation_views (invitation_id, viewed_at desc);
create index if not exists invitation_views_unique_visitor_idx
  on public.invitation_views (invitation_id, visitor_hash);

-- =============================================================================
-- 5. Row Level Security (RLS)
-- =============================================================================

alter table public.guests enable row level security;
alter table public.guests force row level security;

drop policy if exists guests_owner_all on public.guests;
create policy guests_owner_all on public.guests
  for all
  to authenticated
  using (owner_id = (select auth.uid()) or (select private.is_admin()))
  with check (owner_id = (select auth.uid()) or (select private.is_admin()));

alter table public.rsvp_responses enable row level security;
alter table public.rsvp_responses force row level security;

drop policy if exists rsvp_responses_owner_select on public.rsvp_responses;
create policy rsvp_responses_owner_select on public.rsvp_responses
  for select
  to authenticated
  using (
    exists (
      select 1
      from public.invitations i
      where i.id = rsvp_responses.invitation_id
        and (i.owner_id = (select auth.uid()) or (select private.is_admin()))
    )
  );

alter table public.invitation_views enable row level security;
alter table public.invitation_views force row level security;

drop policy if exists invitation_views_owner_select on public.invitation_views;
create policy invitation_views_owner_select on public.invitation_views
  for select
  to authenticated
  using (
    exists (
      select 1
      from public.invitations i
      where i.id = invitation_views.invitation_id
        and (i.owner_id = (select auth.uid()) or (select private.is_admin()))
    )
  );

-- =============================================================================
-- 6. Scoped Public & Owner RPCs
-- =============================================================================

-- Upgrade get_public_invitation to accept optional personal guest code (?g=CODE)
drop function if exists public.get_public_invitation(text);
create or replace function public.get_public_invitation(
  p_slug text,
  p_code text default null
)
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
    ),
    'guest', (
      select jsonb_build_object(
        'full_name', g.full_name,
        'greeting', g.greeting,
        'guest_group', g.guest_group,
        'rsvp_status', g.rsvp_status
      )
      from public.guests g
      where g.invitation_id = i.id
        and p_code is not null
        and g.invite_code = trim(p_code)
      limit 1
    )
  )
  from public.invitations i
  join public.events e on e.id = i.event_id
  join public.templates t on t.key = i.template_key
  where i.slug = lower(trim(p_slug))
    and i.status = 'published'
  limit 1;
$$;

revoke execute on function public.get_public_invitation(text, text) from public;
grant execute on function public.get_public_invitation(text, text) to anon, authenticated;

-- Public RSVP submission RPC
create or replace function public.submit_rsvp(
  p_slug text,
  p_name text,
  p_attending boolean,
  p_party integer default 1,
  p_message text default null,
  p_code text default null
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_inv_id uuid;
  v_guest_id uuid;
  v_clean_name text := trim(coalesce(p_name, ''));
  v_party integer := case when p_attending then greatest(1, least(20, coalesce(p_party, 1))) else 0 end;
  v_rsvp_id uuid;
begin
  if char_length(v_clean_name) < 2 or char_length(v_clean_name) > 100 then
    raise exception 'invalid_guest_name';
  end if;

  select i.id into v_inv_id
  from public.invitations i
  where i.slug = lower(trim(p_slug))
    and i.status = 'published'
  limit 1;

  if v_inv_id is null then
    raise exception 'invitation_not_found';
  end if;

  if p_code is not null and trim(p_code) <> '' then
    select g.id into v_guest_id
    from public.guests g
    where g.invitation_id = v_inv_id
      and g.invite_code = trim(p_code)
    limit 1;
  end if;

  insert into public.rsvp_responses (
    invitation_id,
    guest_id,
    guest_name,
    attending,
    party_size,
    message
  )
  values (
    v_inv_id,
    v_guest_id,
    v_clean_name,
    p_attending,
    v_party,
    nullif(trim(coalesce(p_message, '')), '')
  )
  returning id into v_rsvp_id;

  if v_guest_id is not null then
    update public.guests
    set rsvp_status = case when p_attending then 'attending'::public.rsvp_status else 'declined'::public.rsvp_status end,
        party_size = v_party
    where id = v_guest_id;
  end if;

  return v_rsvp_id;
end;
$$;

revoke execute on function public.submit_rsvp(text, text, boolean, integer, text, text) from public;
grant execute on function public.submit_rsvp(text, text, boolean, integer, text, text) to anon, authenticated;

-- Privacy-preserving view logger RPC
create or replace function public.log_invitation_view(
  p_slug text,
  p_visitor_hash text,
  p_device text,
  p_referrer text default null
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_inv_id uuid;
begin
  if p_device not in ('mobile', 'desktop') then
    return;
  end if;

  select i.id into v_inv_id
  from public.invitations i
  where i.slug = lower(trim(p_slug))
    and i.status = 'published'
  limit 1;

  if v_inv_id is null then
    return;
  end if;

  insert into public.invitation_views (invitation_id, visitor_hash, device_type, referrer)
  values (
    v_inv_id,
    left(trim(p_visitor_hash), 128),
    p_device,
    nullif(left(trim(coalesce(p_referrer, '')), 500), '')
  );
end;
$$;

revoke execute on function public.log_invitation_view(text, text, text, text) from public;
grant execute on function public.log_invitation_view(text, text, text, text) to anon, authenticated;

-- Owner-scoped Analytics Summary RPC
create or replace function public.get_invitation_analytics(p_invitation_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_allowed boolean;
begin
  select exists (
    select 1
    from public.invitations i
    where i.id = p_invitation_id
      and (i.owner_id = (select auth.uid()) or (select private.is_admin()))
  ) into v_allowed;

  if not v_allowed then
    raise exception 'forbidden';
  end if;

  return jsonb_build_object(
    'total_views', (select count(*) from public.invitation_views where invitation_id = p_invitation_id),
    'unique_visitors', (select count(distinct visitor_hash) from public.invitation_views where invitation_id = p_invitation_id),
    'mobile_views', (select count(*) from public.invitation_views where invitation_id = p_invitation_id and device_type = 'mobile'),
    'desktop_views', (select count(*) from public.invitation_views where invitation_id = p_invitation_id and device_type = 'desktop'),
    'rsvp_total', (select count(*) from public.rsvp_responses where invitation_id = p_invitation_id),
    'rsvp_confirmed', (select count(*) from public.rsvp_responses where invitation_id = p_invitation_id and attending = true),
    'rsvp_declined', (select count(*) from public.rsvp_responses where invitation_id = p_invitation_id and attending = false),
    'expected_attendance', coalesce((select sum(party_size) from public.rsvp_responses where invitation_id = p_invitation_id and attending = true), 0)
  );
end;
$$;

revoke execute on function public.get_invitation_analytics(uuid) from public, anon;
grant execute on function public.get_invitation_analytics(uuid) to authenticated;
