-- =============================================================================
-- FARHETNA — 0004: Explicit Least-Privilege Table & Sequence Grants
-- Ensures `anon` and `authenticated` roles have exact SQL table privileges
-- while FORCE ROW LEVEL SECURITY enforces tenant isolation and RBAC.
-- =============================================================================

grant usage on schema public to anon, authenticated, service_role;

-- Public catalog read-only tables
grant select on public.templates, public.plans to anon, authenticated;

-- Authenticated user-owned tables (strictly gated by FORCE RLS policies)
grant select, update on public.profiles to authenticated;
grant select, insert, update, delete on public.events, public.invitations, public.guests, public.reseller_accounts to authenticated;
grant select on public.rsvp_responses, public.invitation_views, public.subscriptions, public.ai_jobs, public.audit_logs to authenticated;
grant select, insert on public.payments to authenticated;
grant usage, select on all sequences in schema public to authenticated;

-- Service role full access for server-side Edge Functions
grant all on all tables in schema public to service_role;
grant all on all sequences in schema public to service_role;

-- Allow Postgres RLS policies (evaluated as authenticated/anon) to invoke private RBAC helpers.
-- The `private` schema is not exposed by PostgREST, so these functions cannot be called via API.
grant usage on schema private to anon, authenticated, service_role;
grant execute on function private.is_admin() to anon, authenticated, service_role;
grant execute on function private.is_operator_or_admin() to anon, authenticated, service_role;
grant execute on function private.is_reseller_or_admin() to anon, authenticated, service_role;
