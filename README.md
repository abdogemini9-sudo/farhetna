# فرحتنا — FARHETNA

Production-oriented Egyptian SaaS platform for creating and managing digital invitations.

## Approved Stack

- **Frontend:** React 19 + TypeScript (Strict)
- **Framework:** TanStack Start (SSR) + TanStack Router
- **Styling:** Tailwind CSS v4 (Arabic `ar-EG`, RTL default)
- **Backend:** Supabase (PostgreSQL + Auth + RLS/RBAC + Storage + Edge Functions)
- **Deployment Target:** Cloudflare Workers (`@cloudflare/vite-plugin` + Wrangler)

## Quick Start

```bash
npm install
cp .env.example .env
# Fill VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in .env when ready
npm run dev
```

## Available Scripts

- `npm run dev` — Start local TanStack Start SSR dev server
- `npm run build` — Build production client + SSR bundles
- `npm run typecheck` — Strict TypeScript check (`tsc --noEmit`)
- `npm run lint` — ESLint check across the codebase
- `npm run format:check` — Prettier formatting verification

## Documentation

- [Product Requirements (PRD)](docs/PRD.md)
- [System Architecture](docs/ARCHITECTURE.md)
- [Database Design](docs/DATABASE.md)
- [Security & Authorization](docs/SECURITY.md)
- [Implementation Plan](docs/IMPLEMENTATION_PLAN.md)
- [Testing Strategy](docs/TESTING.md)
