# FARHETNA (فرحتنا) — Product Requirements Document (PRD)

## 1. Product Vision

**FARHETNA** is a production-oriented Egyptian SaaS platform for creating, customizing, sharing, and managing digital invitations for weddings, engagements, _katb ketab_, birthdays, graduations, and social events.

- **Primary Audience:** Egyptian couples, families, event hosts, wedding planners, and venue operators.
- **Default Experience:** Arabic (`ar-EG`), RTL layout, mobile-first performance, instant WhatsApp sharing with rich Open Graph previews.

## 2. Core Functional Capabilities

1. **Multi-Event Support:** Wedding, engagement, _katb ketab_, birthday, graduation, and custom events.
2. **Customer Dashboard:** Manage events, invitations, guest lists, RSVP responses, and subscription status.
3. **Invitation Builder & Reusable Templates:** Customizable themes, typography, media, schedules, and reusable templates.
4. **Public Invitation Pages (SSR):** Fast, SEO/Open-Graph-ready public URLs (`/i/:slug`) with optional personalized guest codes.
5. **Guest Management & RSVP:** Guest groups, unique invite codes, attendance confirmations, party size, and notes.
6. **Invitation Analytics:** Privacy-conscious views, device breakdown, and RSVP conversion metrics.
7. **WhatsApp Sharing & PDF Exports:** Direct WhatsApp share links, QR codes, and printable/downloadable PDF cards.
8. **Role-Based Access (RBAC):** Distinct portals and permissions for `customer`, `operator`, `reseller`, and `admin`.
9. **AI Studio:** Server-mediated AI copywriting, image, music, and sticker generation (Phase 3).
10. **Payments & Subscriptions:** Egyptian payment gateway integration and plan enforcement (Phase 3).

## 3. Non-Functional Requirements

- **Localization:** Arabic RTL by default, with structured extensibility for English LTR.
- **Security:** PostgreSQL Row Level Security (RLS) on every tenant table; zero secrets in frontend bundles.
- **Performance:** SSR first-byte delivery on Cloudflare Workers edge close to Egypt/MENA.
- **Reliability:** Graceful handling of missing configuration, empty states, and network errors.

## 4. Phased Delivery Scope

- **Phase 0 (Current):** Engineering foundation, TanStack Start SSR + Tailwind + Supabase typed setup, 13 modular boundaries, documentation, CI-ready checks.
- **Phase 1:** Core schema & RLS migrations, Auth, Dashboard, Events, Invitation Builder & Public SSR Renderer.
- **Phase 2:** Guests, RSVP, Analytics, WhatsApp Sharing & PDF/QR Exports.
- **Phase 3:** AI Studio (Edge Functions) & Egyptian Payment Gateway / Subscriptions.
- **Phase 4:** Admin, Operator, and Reseller Portals + Audit Logs.
