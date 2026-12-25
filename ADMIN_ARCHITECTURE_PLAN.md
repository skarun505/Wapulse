# WaPulse — Dual-Dashboard SaaS Architecture Plan (Customer Workspace + Super Admin Console)

> **Goal:** Evolve **WaPulse** into a true multi-tenant, industry-grade SaaS platform with **two distinct dashboards**:
> 1. **Customer / Company Dashboard (`/dashboard`, `/inbox`, `/broadcasts`, ...)** — where businesses run their WhatsApp campaigns, team inbox, flows, and AI agents.
> 2. **Super Admin / Platform Console (`/admin/*`)** — where **you (the platform owner)** manage all customer companies, plans, quotas, platform AI, demo leads, and system health end-to-end.

---

## 1. Two-Tier Role & Route Architecture

| Tier | Who Uses It | Routes | Purpose |
|---|---|---|---|
| **Public Website** | Visitors & Prospects | `/`, `/features`, `/solutions`, `/pricing`, `/connectors`, `/book-demo` | Marketing, pricing, demo lead capture, and self-serve signup (`/signup`). |
| **Company / User Dashboard** | Customer Businesses (`owner`, `admin`, `agent`, `viewer` within an `account`) | `/dashboard`, `/inbox`, `/contacts`, `/pipelines`, `/broadcasts`, `/flows`, `/agents`, `/ads`, `/integrations`, `/settings` | Day-to-day WhatsApp CRM, campaigns, chatbot flows, AI replies, and team management. |
| **Super Admin Console** | Platform Owner / Operations (`platform_admins`) | `/admin`, `/admin/workspaces`, `/admin/plans`, `/admin/ai`, `/admin/leads`, `/admin/health` | End-to-end SaaS management: tenants, plan limits, global AI usage, website demo leads, and platform health. |

---

## 2. Database & Security Design (Clean & RLS-Safe)

We keep all existing `accounts` + `account_members` tenant isolation intact and add a lightweight platform layer:

1. **`platform_admins` table** (or `PLATFORM_ADMIN_EMAILS` env + DB table):
   - `user_id uuid PRIMARY KEY REFERENCES auth.users(id)`
   - Only users in `platform_admins` (or matching `PLATFORM_ADMIN_EMAILS`) can access `/admin/*` and `/api/admin/*`.
   - Middleware (`src/middleware.ts`) protects `/admin/*`, and `/api/admin/*` routes verify super-admin status server-side before using the service-role client.
2. **`plans` & `account_subscriptions` tables:**
   - `plans`: `id`, `name` (`Starter`, `Growth`, `Pro`, `Enterprise`), `price_monthly`, `price_annual`, `max_agents`, `max_contacts`, `max_monthly_messages`, `ai_enabled`, `flows_enabled`.
   - `account_subscriptions`: `account_id`, `plan_id`, `status` (`trialing`, `active`, `suspended`), `trial_ends_at`, `custom_limits`.
3. **`demo_requests` table:**
   - Stores leads submitted from the public website's `/book-demo` page (`name`, `email`, `company`, `phone`, `monthly_volume`, `status`: `new` | `contacted` | `converted`).
4. **`platform_settings` table:**
   - Allows the Super Admin to toggle global AI provider/model defaults, maintenance mode, and signup/trial defaults from `/admin/ai` without redeploying.

---

## 3. Super Admin Console (`/admin`) — Page Breakdown

### 3.1 `/admin` — Platform Overview
- **Global KPIs:** Total Companies (Workspaces), Active Users, Total Messages Sent (24h / 30d), Active Broadcasts, Website Demo Leads.
- **Growth Chart:** New workspace signups & message volume across the platform.
- **Quick Alerts:** Workspaces near quota, failed webhook deliveries, new demo requests.

### 3.2 `/admin/workspaces` — Companies & Tenants Management
- Searchable table of all customer `accounts`:
  - Company Name, Owner Email, Plan Tier, Seats Used, Contacts Count, Messages Sent, WhatsApp Status (`Connected` / `Not Connected`), Status (`Active` / `Suspended`).
- **Admin Actions:**
  - Change Plan / Upgrade / Extend Trial
  - Suspend / Reactivate Workspace
  - View Workspace Usage Details

### 3.3 `/admin/plans` — Plans, Quotas & Feature Gating
- Manage `Starter`, `Growth`, `Pro`, and `Enterprise` limits (max agents, max contacts, monthly broadcast cap, AI & Flows access).
- Syncs directly with the public `/pricing` page!

### 3.4 `/admin/ai` — Platform AI & Usage Control
- Manage the **global Managed AI** defaults (provider, model, max auto-replies, token usage across all workspaces).
- See top AI-consuming companies so you can manage cost & margins.

### 3.5 `/admin/leads` — Website Demo Requests
- Manage inbound leads from `/book-demo` on the public website: mark as `Contacted` / `Converted`, or click to open WhatsApp chat.

### 3.6 `/admin/health` — System & Webhook Health
- Live status of Supabase DB, Cron workers (`/api/automations/cron`, `/api/flows/cron`), Meta Webhook signature verification, and recent error logs.

---

## 4. Customer Dashboard Enhancements (Company Side)

- **Plan & Usage Card** in `/settings` (and subtle sidebar badge): shows current plan (`Trial` / `Growth` / `Pro`), seats used (`2 / 5`), and monthly messages used.
- **Role-clean UI:** Customers only see their own company's data, campaigns, inbox, and team—never platform-wide keys or admin controls.
- **Super Admin Switcher:** If the signed-in user is a Super Admin, show a **"Platform Admin"** link in the sidebar/profile menu to jump seamlessly between their workspace and `/admin`.

---

## 5. Recommended Execution Order

1. **Step 1 — Public Website (`WEBSITE_PLAN.md`):** Build the WATI-style public website (`/`, `/features`, `/solutions`, `/pricing`, `/connectors`, `/book-demo`).
2. **Step 2 — Super Admin Database Migration (`071_platform_admin.sql`):** Add `platform_admins`, `plans`, `account_subscriptions`, and `demo_requests` tables and seed default plans.
3. **Step 3 — Super Admin Console (`/admin/*`):** Build the Admin layout, Overview, Workspaces manager, Plans manager, AI Usage view, and Demo Leads inbox.
4. **Step 4 — Wire Website + Quotas Together:** `/book-demo` writes to `demo_requests` (visible in `/admin/leads`), `/pricing` reflects `plans`, and Customer `/settings` shows their active plan & usage.
