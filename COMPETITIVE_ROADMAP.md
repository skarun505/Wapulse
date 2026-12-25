# WaPulse Competitive Improvement Roadmap

Status snapshot after implementing all 4 engineering phases in-repo:

## Phase 1 — Revenue & Access Enforcement
- **Done:** Self-serve checkout API (`/api/billing/checkout`), Razorpay & Stripe webhook handlers with HMAC verification and idempotency (`/api/billing/webhooks/razorpay`, `/api/billing/webhooks/stripe`), invoices API (`/api/billing/invoices`), server-side quota engine (`src/lib/billing/quota.ts`), enforced in `/api/flows` and `/api/account/invitations`.
- **Action Needed (External Keys):** Add `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET` and/or `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET` to `.env.local` / production. Push migrations `072_sync_startup_pricing.sql` and `073_enterprise_platform.sql`.

## Phase 2 — Frictionless Onboarding & WhatsApp Commerce
- **Done:** Meta Embedded Signup OAuth exchange endpoint (`/api/whatsapp/embedded-signup`), Product Catalog API (`/api/commerce/products`), Razorpay/Stripe Payment Link generator (`/api/commerce/payment-link`), and `/commerce` dashboard UI.
- **Action Needed:** Add `NEXT_PUBLIC_META_APP_ID` and `META_APP_SECRET` to activate live 2-click Meta Embedded Signup.

## Phase 3 — Automation, Campaigns & AI Depth
- **Done:** Broadcast Short Links & Click Tracking (`/api/links`, `/r/[slug]`), Multi-Day Drip Sequences (`/api/drips`), Postgres-backed Smart Contact Segments (`/api/contacts/segments`), and SSRF-safe AI Knowledge URL ingestion (`/api/ai/knowledge/ingest-url`).
- **Next Increment:** Add cron runner wiring for drip step execution and full A/B variant split analytics.

## Phase 4 — Omnichannel, PWA & Production Hardening
- **Done:** Omnichannel connections API (`/api/channels`), embeddable Web Chat widget (`public/embed/wapulse-chat.js`), PWA Web App Manifest (`src/app/manifest.ts`), Service Worker (`public/sw.js`), Web Push subscription API (`/api/push/subscribe`), Audit Logs & Webhook Dead-Letter Queue (`/api/admin/audit` + `/admin/health`), Windows Vitest `@app-messages` alias fix (`vitest.config.ts`), and removed deprecated `edge` runtime from `src/app/icon.tsx`.
- **Security Action Needed:** Rotate any Google OAuth Client Secret or Supabase DB password previously shared in chat, and set `PLATFORM_AI_API_KEY` + `AUTOMATION_CRON_SECRET` before production launch.
