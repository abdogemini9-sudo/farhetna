# FARHETNA — System Architecture

## 1. High-Level Architecture

- **Frontend & SSR Runtime:** React 19 + TypeScript (strict) + TanStack Start (`@tanstack/react-start` & `@tanstack/react-router`) bundled with Vite 8.
- **Styling:** Tailwind CSS v4 with custom Egyptian SaaS theme tokens and RTL-first layout defaults.
- **Backend Platform:** Supabase
  - **Database:** PostgreSQL with Row Level Security (RLS) + RBAC.
  - **Authentication:** Supabase Auth (JWT sessions).
  - **Storage:** Supabase Storage with bucket-level RLS policies.
  - **Server Operations:** Supabase Edge Functions (Deno) for privileged operations (AI Studio, Payment Webhooks, PDF/QR generation).
- **Edge Deployment Target:** Cloudflare Workers via `@cloudflare/vite-plugin` and `wrangler.jsonc`.

## 2. Frontend / Backend Separation

- Browser and SSR loaders use **only** the public `VITE_SUPABASE_ANON_KEY` and rely strictly on PostgreSQL RLS for authorization.
- Privileged mutations (payment webhooks, subscription activation, AI API keys, admin user management) live exclusively in Supabase Edge Functions or server-only handlers using server-only secrets (`SUPABASE_SERVICE_ROLE_KEY` is never prefixed with `VITE_`).

## 3. Modular Codebase Structure

```text
src/
├── config/           # Zod environment validation & app configuration
├── lib/supabase/     # Typed Supabase client factory, DB types, connection status
├── components/
│   ├── layout/       # AppShell (Arabic RTL responsive frame)
│   └── ui/           # Reusable primitives (Button, Card, StatusBadge, StateViews)
├── modules/          # 13 isolated domain boundaries (auth..reseller)
├── routes/           # TanStack Start file-based SSR routes
├── styles/           # Tailwind v4 theme & RTL base rules
└── router.tsx        # TanStack Router SSR factory
```

## 4. Key Architectural Decisions (ADRs)

- **ADR-01 (TanStack Start SSR):** Selected to deliver fast first-paint Arabic pages and dynamic Open Graph meta tags for WhatsApp invitation link previews without a separate crawler proxy.
- **ADR-02 (Zero Mock Data in Phase 0):** The Supabase layer returns `null` when env vars are absent and surfaces explicit setup status rather than fabricating records.
- **ADR-03 (Cloudflare Workers Verification):** `@cloudflare/vite-plugin` is wired in `vite.config.ts` with `nodejs_compat` in `wrangler.jsonc`; local `workerd` execution requires allowing `workerd` postinstall scripts in target CI/dev environments.
