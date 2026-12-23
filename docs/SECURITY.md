# FARHETNA — Security & Authorization Design

## 1. Authentication & Session Management

- Powered by **Supabase Auth** (email/password, magic link, or phone OTP in later phases).
- Tokens are never stored in custom insecure cookies; Supabase SDK handles token refresh safely.

## 2. Authorization Model (RLS + RBAC)

- **PostgreSQL RLS** is mandatory on every table in `public` and every bucket in `storage`.
- **RBAC Roles:**
  - `customer`: Full CRUD only on own events, invitations, guests, and analytics.
  - `operator`: Scoped support access via explicit RLS policies and audited RPCs.
  - `reseller`: Scoped access to managed customer workspaces and quotas.
  - `admin`: Platform governance, template publishing, and audit log review.
- **Public Access:** Public invitation pages and RSVP submissions will use strictly scoped `SECURITY DEFINER` RPCs or read-only views exposing only published invitations—never raw table dumps.

## 3. Secret Handling Rules

1. `SUPABASE_SERVICE_ROLE_KEY`, payment gateway secrets, and AI provider keys must **NEVER** be prefixed with `VITE_` or imported into client code.
2. `.env` and `.dev.vars` are git-ignored; only `.env.example` with empty values is committed.
3. Environment variables are validated via Zod (`src/config/env.ts`) to prevent silent misconfiguration.

## 4. Storage & Input Safety

- Media uploads (Phase 1+) will enforce MIME type allowlists, max file sizes, and tenant-prefixed object paths (`{owner_id}/{invitation_id}/...`).
- User-generated text (RSVP notes, guest wishes) is rendered via React escaping (no `dangerouslySetInnerHTML`).
