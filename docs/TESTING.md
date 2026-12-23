# FARHETNA — Testing & Verification Strategy

## 1. Phase 0 Quality Gates

Every commit must pass:

1. **TypeScript Strict Check:** `npm run typecheck` (`tsc --noEmit`)
2. **Lint Check:** `npm run lint` (`eslint .`)
3. **Formatting Check:** `npm run format:check` (`prettier --check .`)
4. **Production Build:** `npm run build` (`vite build`)
5. **Basic SSR Route Verification:** Verify `/`, `/modules`, and `/status` return HTTP `200` with `<html lang="ar" dir="rtl">` and zero runtime errors.

## 2. Planned Test Pyramid (Phases 1–4)

- **Unit Tests (Vitest):** Pure business logic, Zod validators, slug sanitizers, RBAC policy helpers.
- **Database / RLS Tests (pgTAP / SQL):** Verify tenant isolation (`customer` A cannot read/write `customer` B's events or guests) and role escalation prevention.
- **Integration & E2E Tests (Playwright):** Critical flows — signup/login, invitation creation, public SSR rendering, RSVP submission, and payment webhook idempotency.
- **Edge Compatibility Tests:** Verify SSR bundle runs under Cloudflare `workerd` (`wrangler dev` / `wrangler deploy --dry-run`).
