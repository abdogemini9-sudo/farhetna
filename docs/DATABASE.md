# FARHETNA — Database Design (Phase 0 Specification)

## 1. Design Principles

- **Database Engine:** PostgreSQL (managed via Supabase).
- **Multi-Tenancy & Isolation:** Every tenant-owned table includes `owner_id` (or `workspace_id`) and enforces PostgreSQL Row Level Security (RLS) by default.
- **Typed Integration:** TypeScript definitions are maintained in `src/lib/supabase/database.types.ts` and will be regenerated from live schemas using `supabase gen types typescript` starting in Phase 1.

## 2. Planned Core Entities (Phase 1–4)

| Table                                  | Phase   | Responsibility                                                                                          |
| :------------------------------------- | :------ | :------------------------------------------------------------------------------------------------------ |
| `profiles`                             | Phase 1 | User profile metadata, locale (`ar-EG`), and RBAC `role` (`customer`, `operator`, `reseller`, `admin`). |
| `events`                               | Phase 1 | Event metadata (category, title, date/time, venue, location).                                           |
| `templates` / `template_versions`      | Phase 1 | Versioned reusable invitation templates.                                                                |
| `invitations`                          | Phase 1 | Slug, status (`draft`, `published`, `archived`), template reference, JSONB content/settings.            |
| `guests`                               | Phase 2 | Guest directory, group classification, unique `invite_code`, RSVP status & party size.                  |
| `rsvp_responses`                       | Phase 2 | Immutable/auditable attendance responses linked to invitations & optional guest codes.                  |
| `invitation_views`                     | Phase 2 | Privacy-preserving analytics events (device type, referrer, hashed visitor key).                        |
| `ai_jobs`                              | Phase 3 | Tracks AI Studio generation requests, quotas, and resulting storage assets.                             |
| `plans` / `subscriptions` / `payments` | Phase 3 | EGP subscription tiers, payment intents, and verified webhook receipts.                                 |
| `audit_logs`                           | Phase 4 | Security & administrative audit trail for Admin, Operator, and Reseller actions.                        |

## 3. Migration Strategy

- All schema changes will live as numbered, idempotent SQL migrations under `supabase/migrations/` starting in Phase 1.
- No manual production schema edits outside version-controlled migrations.
