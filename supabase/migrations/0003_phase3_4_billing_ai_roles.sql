-- =============================================================================
-- FARHETNA — Phase 3 & 4: Plans, Subscriptions, Payments, AI Studio Jobs,
-- Reseller Accounts, Operator Policies, and Audit Logs
-- Follows Supabase Postgres Best Practices:
--   - Wrapped (select auth.uid()) in all RLS policies
--   - FORCE ROW LEVEL SECURITY on all tables
--   - Explicit indexes on all foreign keys and filter columns
--   - Private schema RBAC helpers with set search_path = ''
-- =============================================================================

-- 1. Additional Private RBAC Helpers
create or replace function private.is_operator_or_admin()
returns boolean
language sql
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.profiles
    where id = (select auth.uid())
      and role in ('operator', 'admin')
  );
$$;

create or replace function private.is_reseller_or_admin()
returns boolean
language sql
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.profiles
    where id = (select auth.uid())
      and role in ('reseller', 'admin')
  );
$$;

revoke execute on function private.is_operator_or_admin() from public, anon, authenticated;
revoke execute on function private.is_reseller_or_admin() from public, anon, authenticated;

-- 2. Enums
do $$
begin
  if not exists (select 1 from pg_type where typname = 'subscription_status') then
    create type public.subscription_status as enum ('active', 'past_due', 'canceled', 'pending');
  end if;
  if not exists (select 1 from pg_type where typname = 'payment_status') then
    create type public.payment_status as enum ('pending', 'paid', 'failed', 'refunded');
  end if;
  if not exists (select 1 from pg_type where typname = 'ai_job_kind') then
    create type public.ai_job_kind as enum ('copy', 'image', 'sticker', 'music');
  end if;
  if not exists (select 1 from pg_type where typname = 'ai_job_status') then
    create type public.ai_job_status as enum ('queued', 'processing', 'completed', 'failed');
  end if;
end $$;

-- 3. Plans Catalog (EGP)
create table if not exists public.plans (
  key text primary key check (key ~ '^[a-z0-9_-]+$'),
  name_ar text not null,
  name_en text not null,
  price_egp integer not null check (price_egp >= 0),
  billing_cycle text not null check (billing_cycle in ('free', 'one_time', 'monthly')),
  max_invitations integer not null default 1 check (max_invitations >= 1),
  max_guests_per_invitation integer not null default 50 check (max_guests_per_invitation >= 1),
  ai_credits integer not null default 0 check (ai_credits >= 0),
  active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

-- 4. Subscriptions
create table if not exists public.subscriptions (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null unique references public.profiles(id) on delete cascade,
  plan_key text not null references public.plans(key),
  status public.subscription_status not null default 'active',
  ai_credits_remaining integer not null default 0 check (ai_credits_remaining >= 0),
  current_period_end timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists subscriptions_plan_key_idx on public.subscriptions (plan_key);

drop trigger if exists subscriptions_set_updated_at on public.subscriptions;
create trigger subscriptions_set_updated_at
  before update on public.subscriptions
  for each row execute function private.set_updated_at();

-- 5. Payments (Server-verified only for 'paid' transitions)
create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles(id) on delete cascade,
  plan_key text not null references public.plans(key),
  amount_egp integer not null check (amount_egp >= 0),
  provider text not null default 'paymob' check (provider in ('paymob', 'instapay_manual', 'fawry')),
  provider_reference text,
  status public.payment_status not null default 'pending',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists payments_owner_id_idx on public.payments (owner_id, created_at desc);
create index if not exists payments_plan_key_idx on public.payments (plan_key);

drop trigger if exists payments_set_updated_at on public.payments;
create trigger payments_set_updated_at
  before update on public.payments
  for each row execute function private.set_updated_at();

-- 6. AI Studio Jobs (Processed exclusively by Supabase Edge Functions)
create table if not exists public.ai_jobs (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles(id) on delete cascade,
  invitation_id uuid references public.invitations(id) on delete set null,
  kind public.ai_job_kind not null,
  prompt text not null check (char_length(trim(prompt)) >= 5 and char_length(prompt) <= 1000),
  status public.ai_job_status not null default 'queued',
  result_text text,
  result_asset_path text,
  error_message text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists ai_jobs_owner_id_idx on public.ai_jobs (owner_id, created_at desc);
create index if not exists ai_jobs_invitation_id_idx on public.ai_jobs (invitation_id) where invitation_id is not null;

drop trigger if exists ai_jobs_set_updated_at on public.ai_jobs;
create trigger ai_jobs_set_updated_at
  before update on public.ai_jobs
  for each row execute function private.set_updated_at();

-- 7. Reseller Accounts (Venues & Wedding Planners)
create table if not exists public.reseller_accounts (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null unique references public.profiles(id) on delete cascade,
  business_name text not null check (char_length(trim(business_name)) >= 2 and char_length(business_name) <= 120),
  city text not null default 'القاهرة',
  monthly_quota integer not null default 15 check (monthly_quota >= 1),
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists reseller_accounts_set_updated_at on public.reseller_accounts;
create trigger reseller_accounts_set_updated_at
  before update on public.reseller_accounts
  for each row execute function private.set_updated_at();

-- 8. Audit Logs
create table if not exists public.audit_logs (
  id bigint generated always as identity primary key,
  actor_id uuid references public.profiles(id) on delete set null,
  action text not null,
  target_type text not null,
  target_id text,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists audit_logs_created_at_idx on public.audit_logs (created_at desc);
create index if not exists audit_logs_actor_id_idx on public.audit_logs (actor_id) where actor_id is not null;

-- =============================================================================
-- 9. Row Level Security (RLS) Policies
-- =============================================================================

alter table public.plans enable row level security;
alter table public.plans force row level security;

drop policy if exists plans_select_active on public.plans;
create policy plans_select_active on public.plans
  for select to anon, authenticated
  using (active = true or (select private.is_admin()));

alter table public.subscriptions enable row level security;
alter table public.subscriptions force row level security;

drop policy if exists subscriptions_select_own on public.subscriptions;
create policy subscriptions_select_own on public.subscriptions
  for select to authenticated
  using (owner_id = (select auth.uid()) or (select private.is_admin()));

alter table public.payments enable row level security;
alter table public.payments force row level security;

drop policy if exists payments_select_own on public.payments;
create policy payments_select_own on public.payments
  for select to authenticated
  using (owner_id = (select auth.uid()) or (select private.is_admin()));

-- Customers may only create 'pending' payment intents; 'paid' is set only by server webhook/admin
drop policy if exists payments_insert_pending_own on public.payments;
create policy payments_insert_pending_own on public.payments
  for insert to authenticated
  with check (
    owner_id = (select auth.uid())
    and status = 'pending'
  );

alter table public.ai_jobs enable row level security;
alter table public.ai_jobs force row level security;

drop policy if exists ai_jobs_select_own on public.ai_jobs;
create policy ai_jobs_select_own on public.ai_jobs
  for select to authenticated
  using (owner_id = (select auth.uid()) or (select private.is_admin()));

alter table public.reseller_accounts enable row level security;
alter table public.reseller_accounts force row level security;

drop policy if exists reseller_accounts_select_own on public.reseller_accounts;
create policy reseller_accounts_select_own on public.reseller_accounts
  for select to authenticated
  using (owner_id = (select auth.uid()) or (select private.is_admin()));

drop policy if exists reseller_accounts_admin_all on public.reseller_accounts;
create policy reseller_accounts_admin_all on public.reseller_accounts
  for all to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

alter table public.audit_logs enable row level security;
alter table public.audit_logs force row level security;

drop policy if exists audit_logs_admin_select on public.audit_logs;
create policy audit_logs_admin_select on public.audit_logs
  for select to authenticated
  using ((select private.is_admin()));

-- Operator read access on invitations for customer support
drop policy if exists invitations_operator_select on public.invitations;
create policy invitations_operator_select on public.invitations
  for select to authenticated
  using ((select private.is_operator_or_admin()));

-- =============================================================================
-- 10. Admin & Operator Scoped RPCs
-- =============================================================================

create or replace function public.admin_get_platform_overview()
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not (select private.is_admin()) then
    raise exception 'forbidden';
  end if;

  return jsonb_build_object(
    'total_users', (select count(*) from public.profiles),
    'total_events', (select count(*) from public.events),
    'total_invitations', (select count(*) from public.invitations),
    'published_invitations', (select count(*) from public.invitations where status = 'published'),
    'total_guests', (select count(*) from public.guests),
    'total_rsvps', (select count(*) from public.rsvp_responses),
    'pending_payments', (select count(*) from public.payments where status = 'pending'),
    'total_ai_jobs', (select count(*) from public.ai_jobs)
  );
end;
$$;

revoke execute on function public.admin_get_platform_overview() from public, anon;
grant execute on function public.admin_get_platform_overview() to authenticated;

create or replace function public.admin_update_user_role(
  p_user_id uuid,
  p_role public.app_role
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not (select private.is_admin()) then
    raise exception 'forbidden';
  end if;

  update public.profiles
  set role = p_role
  where id = p_user_id;

  insert into public.audit_logs (actor_id, action, target_type, target_id, metadata)
  values (
    (select auth.uid()),
    'user.role_updated',
    'profiles',
    p_user_id::text,
    jsonb_build_object('new_role', p_role)
  );
end;
$$;

revoke execute on function public.admin_update_user_role(uuid, public.app_role) from public, anon;
grant execute on function public.admin_update_user_role(uuid, public.app_role) to authenticated;

-- 11. Seed Egyptian EGP Plans (Idempotent)
insert into public.plans (key, name_ar, name_en, price_egp, billing_cycle, max_invitations, max_guests_per_invitation, ai_credits, sort_order)
values
  ('free', 'باقة التجربة', 'Starter Trial', 0, 'free', 1, 15, 3, 1),
  ('royal-wedding', 'باقة الزفاف الملكي', 'Royal Wedding', 299, 'one_time', 2, 500, 25, 2),
  ('reseller-pro', 'باقة القاعات ومنظمي الحفلات', 'Reseller Pro', 999, 'monthly', 15, 1000, 150, 3)
on conflict (key) do update
set name_ar = excluded.name_ar,
    name_en = excluded.name_en,
    price_egp = excluded.price_egp,
    billing_cycle = excluded.billing_cycle,
    max_invitations = excluded.max_invitations,
    max_guests_per_invitation = excluded.max_guests_per_invitation,
    ai_credits = excluded.ai_credits,
    sort_order = excluded.sort_order;
