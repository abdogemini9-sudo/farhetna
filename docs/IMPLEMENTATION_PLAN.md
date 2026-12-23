# FARHETNA — Implementation Plan

## Phase 0 — Engineering Foundation (Completed)

- Initialize `FARHETNA` repository with React 19, TypeScript (strict), TanStack Start SSR, Vite 8, and Tailwind CSS v4.
- Configure Arabic (`ar`) and `RTL` as default document language/direction with Egyptian SaaS visual tokens.
- Establish 13 clean domain module boundaries under `src/modules/`.
- Prepare typed Supabase client (`src/lib/supabase/`) and Zod environment validation (`src/config/env.ts`).
- Wire Cloudflare Workers deployment config (`wrangler.jsonc` + `@cloudflare/vite-plugin`).
- Author core engineering documentation (`docs/*`, `README.md`, `.env.example`).
- Validate `typecheck`, `lint`, `build`, and SSR route responses.

## Phase 1 — Core Platform & MVP

1. Provision Supabase migrations (`profiles`, `events`, `templates`, `invitations`, RLS policies, `media` bucket).
2. Implement `auth` module (Sign up, Sign in, Session guards, RBAC helpers).
3. Implement `dashboard`, `events`, and `invitations` modules (Builder + Public SSR `/i/:slug` with dynamic Open Graph tags).

## Phase 2 — Guests, RSVP, Sharing & Analytics

1. Implement `guests` and `rsvp` modules (personal invite links `?g=CODE`, RSVP submission RPC, CSV export).
2. Implement `analytics` module (privacy-preserving view logging & summary dashboard).
3. Implement `sharing` module (WhatsApp share flows, QR codes, and PDF export via Edge Function).

## Phase 3 — Monetization & AI Studio

1. Implement `payments` module (EGP plans, Paymob/InstaPay webhook verification in Edge Functions).
2. Implement `ai-studio` module (copy, image, sticker, and music generation behind quota-checked Edge Functions).

## Phase 4 — Operations & Scale

1. Implement `admin`, `operator`, and `reseller` portals with audit logging and operational SLAs.
2. Performance tuning, load testing, and production Cloudflare Workers rollout.
