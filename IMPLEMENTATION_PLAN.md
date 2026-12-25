# WaPulse — Product, Brand & End-to-End UI Enhancement Plan

> **Goal:** Transform the `wacrm` open-source template into **WaPulse**, a flagship, commercial-grade WhatsApp CRM & Marketing Automation platform on par with **AiSensy** and **WATI** — with a distinct **WaPulse** brand identity, cohesive design system, high-velocity Inbox, advanced Campaigns, visual Chatbot Flows, WhatsApp Commerce, and native Integrations.

---

## 1. Current Baseline Audit (What We Have Today)

The cloned `wacrm` codebase (`v0.8.0`) already provides a strong, security-hardened foundation:
- **Stack:** Next.js 16.4.6 (App Router, Turbopack), React 19, TypeScript, Tailwind CSS v4, shadcn/ui + `@base-ui/react`, `@xyflow/react`, `recharts`, `next-intl` (`en`, `ko`, `pt`, `es`).
- **Backend & Data:** Supabase (Postgres + Auth + Storage + RLS, 68 migrations), AES-256-GCM token encryption, HMAC-verified Meta webhooks, Public REST API (`/api/v1`), and an MCP server (`mcp-server/`).
- **Existing Modules:**
  - `Dashboard` (KPI tiles, volume chart, reply queue, pipeline card, team card, setup checklist)
  - `Inbox` (shared conversations, media, reactions, quick replies, template picker, AI thread banner)
  - `Contacts` (tags, custom fields, CSV import, deduplication, referral source)
  - `Pipelines` (Kanban deals linked to conversations)
  - `Broadcasts` (4-step wizard: template → audience → personalize → schedule/send)
  - `Automations` & `Flows (Beta)` (visual node builder)
  - `AI Agents` (AI draft, auto-reply, knowledge base, playground, usage)
  - `Settings` (WhatsApp Cloud API config, templates, quick replies, fields & tags, team roles, API keys, appearance)

### Key Gaps vs. AiSensy & WATI
1. **Branding & Visual Polish:** Currently branded as `wacrm` / "CRM Template for WhatsApp" with a generic dark-violet developer-template look.
2. **Inbox Velocity:** Missing 24-hour customer service window countdowns, internal `@mention` team notes, SLA breach indicators, bulk conversation actions, and rich 360° order/campaign context.
3. **Campaigns & Growth:** No CTA link click-tracking, no one-click retargeting ("Resend to Unread / Replied"), no drip sequences, no A/B testing, and no Click-to-WhatsApp Ad (CTWA) ROI attribution.
4. **Chatbot & Flow Depth:** Flows are still marked `BETA`; missing user-input validation nodes, HTTP/API call nodes, round-robin agent routing, WhatsApp Native Flows (forms), and a live in-app Flow Simulator.
5. **Commerce & Integrations:** No Meta Embedded Signup (2-click WABA connect), no WhatsApp Product Catalog / Cart support, and no native Shopify / WooCommerce / Razorpay / Google Sheets connectors.

---

## 2. Brand Identity, Logo & Design System

### 2.1 Brand Identity
- **Product Name:** **Mera CRM**
- **Tagline:** *WhatsApp Engagement, Automation & Commerce Suite*
- **Domain / Handle Placeholder:** `meracrm.com` (configurable via `NEXT_PUBLIC_SITE_URL`)
- **Voice & Tone:** Crisp, fast, trustworthy, business-ready (remove all "template" / "fork it" copy from user-facing UI).

### 2.2 Logo & Visual Assets
Create a dedicated, cohesive brand mark system:
- **Logo Concept:** A geometric **"M" monogram** seamlessly formed inside a rounded **WhatsApp-inspired speech bubble**, with an upward-right signal/spark accent representing automation & growth.
- **Files to Create / Update:**
  - `public/brand/logo-mark.svg` — Square icon mark (used in collapsed sidebar, favicons, auth headers).
  - `public/brand/logo-full.svg` — Horizontal lockup (icon + `Mera CRM` wordmark in light & dark variants).
  - `src/components/layout/brand-logo.tsx` — Reusable React SVG component supporting `size`, `variant="mark" | "full"`, and `collapsed` states.
  - `src/app/icon.tsx` — Dynamic Next.js favicon matching the new logo mark.
- **Copy & Metadata Cleanup:**
  - `src/app/layout.tsx`: Update `<title>` default/template from `wacrm` to `Mera CRM`.
  - `src/components/layout/sidebar.tsx`: Replace "CRM Template for WhatsApp" with `<BrandLogo />`.
  - `messages/en.json` (and `ko`, `pt`, `es`): Replace `wacrm` references with `Mera CRM`.

### 2.3 Color Palette & Typography Overhaul (`src/app/globals.css` & `src/lib/themes.ts`)
Upgrade from the generic dark-violet palette to a **SaaS-grade Emerald + Slate/Indigo** system (inspired by WhatsApp's trust + modern B2B SaaS clarity):
- **Default Theme Mode:** Support both **Crisp Light** (clean `#F8FAFC` canvas, `#FFFFFF` cards, subtle `#E2E8F0` borders — preferred by daytime support/sales teams like WATI/AiSensy) and **Pro Dark** (deep `#0B0F17` canvas, `#111827` cards) with a one-click toggle.
- **Primary Brand Accent (`Mera Emerald`):**
  - Primary: `#10B981` (Emerald 500) / Hover: `#059669` (Emerald 600)
  - Soft Tint: `rgba(16, 185, 129, 0.12)` for active sidebar pills & status badges
  - Secondary Accent: `#4F46E5` (Indigo 600) for AI features, Flows, and Pro badges
- **Semantic Status Colors:**
  - Connected / Green Quality / Delivered: `#10B981`
  - Pending / 24h Window Expiring / Yellow Quality: `#F59E0B`
  - Failed / Disconnected / Red Quality: `#EF4444`
- **Typography:**
  - Headings: `Plus Jakarta Sans` (tight tracking, high legibility)
  - Body / UI: `Inter`
  - Phone numbers, API keys, metrics: `JetBrains Mono` (`tabular-nums`)

---

## 3. End-to-End UI/UX Redesign (Page by Page)

### 3.1 App Shell, Navigation & Command Palette
- **Collapsible Sidebar (`src/components/layout/sidebar.tsx`):**
  - Top: `<BrandLogo />` + workspace switcher (for multi-WABA / multi-brand).
  - Grouped Navigation:
    - **Core:** `Dashboard`, `Team Inbox` (live unread badge), `Contacts`
    - **Growth:** `Campaigns` (renamed from Broadcasts), `Templates`, `CTWA Ads` *(new)*
    - **Automation:** `Flow Builder` (remove Beta tag once upgraded), `Automations`, `AI Agents`
    - **Sales & Store:** `Pipelines`, `Catalog & Orders` *(new)*
    - **System:** `Integrations` *(new)*, `Notifications`, `Settings`
  - Bottom: Live WABA Health Pill (Phone number + Quality Rating dot + Messaging Tier e.g. `10K/day`) + User Profile menu.
- **Global Top Bar (`src/components/layout/header.tsx`):**
  - Global Search / Command Palette trigger (`Ctrl+K` / `Cmd+K`) to jump to any contact, conversation, campaign, or setting.
  - Quick Action `+ Create` button (New Message, New Campaign, New Contact, New Flow).
  - Notification Bell popover + Theme toggle.

### 3.2 Auth & Guided Onboarding Wizard
- **Login & Signup (`src/app/(auth)/login`, `signup`):**
  - Split-screen layout: Left side clean auth card with Mera CRM logo; Right side branded showcase (live inbox preview, key metrics, trust badges).
- **First-Run Onboarding Wizard (`/onboarding`):**
  - 4-step interactive checklist modal/page for new workspaces:
    1. **Connect WhatsApp** (Embedded Signup or Manual Cloud API)
    2. **Sync Message Templates** (1-click fetch from Meta)
    3. **Import Contacts** (CSV upload or sample contacts)
    4. **Send Test Message** (verify end-to-end delivery)

### 3.3 Executive & Agent Dashboard (`/dashboard`)
- **Top Filter Bar:** Date range picker (`Today`, `7D`, `30D`, `Custom`) + Agent filter.
- **KPI Strip:** Total Conversations, First Response Time (FRT), Resolution Time, Broadcast Delivery/Read Rate, Pipeline Revenue Won, Estimated Meta Spend.
- **Visualizations:**
  - Inbound vs. Outbound & Read-Rate trend chart.
  - Meta Conversation Category breakdown (Marketing, Utility, Authentication, Service).
  - Agent Leaderboard (Active chats, avg response time, resolved count).
  - Recent Failed Messages & Webhook Health monitor.

### 3.4 Team Inbox 2.0 (`/inbox`) — High-Velocity 3-Pane Workspace
- **Left Pane (Conversation Queue):**
  - Smart Filter Tabs: `All`, `Mine`, `Unassigned`, `Unread`, `Open`, `Resolved`, `Expired (24h)`.
  - **24-Hour Session Window Timer:** Live pill on every row (e.g., `18h left` in green, `2h left` in amber, `Expired` in red).
  - Bulk select mode: Assign to agent, Add tag, Mark resolved.
- **Center Pane (Chat & Composer):**
  - **24h Window Guard:** When expired, smoothly disables free-text input and surfaces a 1-click **"Send Template to Reopen"** bar.
  - **Internal Notes Mode:** Toggle between `Reply` (green/white) and `Internal Note` (amber/yellow) with `@teammate` mention autocomplete.
  - **Rich Composer:** Emoji picker, `/slash` Quick Replies, Template Picker, Media/Document/Voice Note recorder, Product/Catalog Picker, and **AI Assist Bar** (*Draft Reply*, *Fix Grammar*, *Make Friendly/Formal*, *Translate*, *Summarize Thread*).
- **Right Pane (Customer 360° Inspector):**
  - Collapsible accordion sections:
    1. Contact Info & Opt-in Status (`Opted-in` / `Opted-out`)
    2. Tags & Custom Attributes (inline editable)
    3. Linked Pipeline Deals (create/move stage right from Inbox)
    4. Orders & Payments *(when Commerce/Integrations enabled)*
    5. Campaign & Flow History (which broadcasts/flows this contact received)

### 3.5 Contacts & Smart Segmentation (`/contacts`)
- **Smart Segments (Saved Views):** Create dynamic filter rules (e.g., `Tag = VIP` AND `Country = IN` AND `Last Messaged < 7 days`) and launch a Campaign directly to a segment.
- **Opt-In / Compliance Tracking:** Dedicated columns & filters for `WhatsApp Opt-In` status, opt-in source, and opt-out timestamp (auto-updated on `STOP` / `UNSUBSCRIBE` keywords).
- **Contact 360° Drawer/Page:** Full timeline of messages, deals, notes, and custom fields, plus duplicate contact merge.

### 3.6 Campaigns & Broadcasts 2.0 (`/broadcasts` → `/campaigns`)
- **Campaigns List:** Cards/table with Delivery %, Read %, Reply %, **CTA Click %**, and Status.
- **Campaign Detail Analytics:**
  - Funnel visualization: `Targeted → Sent → Delivered → Read → Replied → Clicked`.
  - **1-Click Retargeting:** *"Resend to Unread"*, *"Follow-up with Replied"*, *"Retry Failed"* buttons.
- **Link Click Tracking:** Automatic short-link wrapping for URL CTA buttons in templates to measure exact click-through rates per recipient.
- **Drip / Sequence Campaigns:** Multi-day scheduled follow-up sequences (Day 0 Template A → Day 2 if no reply → Template B).

### 3.7 Visual Flow Builder 2.0 (`/flows`)
Upgrade from Beta to a full WATI-grade visual chatbot studio:
- **New Node Types:**
  - `Send Interactive` (Reply Buttons, List Menus, CTA URL)
  - `Ask Question / Capture Input` (save reply to Contact field with validation: Text, Email, Phone, Number, Date, Retry on invalid)
  - `Condition / Branch` (if/else on tags, custom fields, business hours, or 24h window)
  - `HTTP / Webhook Request` (call external REST APIs, map JSON response to flow variables)
  - `AI Agent Step` (answer from Knowledge Base or extract lead fields, with fallback branch)
  - `Assign Agent / Team` (Specific agent or **Round-Robin** among online agents)
  - `Update Contact / Create Deal` (auto-tag, update field, create pipeline deal)
  - `Delay / Wait for Reply` (with timeout branch)
- **Live Flow Simulator:** Slide-over phone preview in the Flow Editor to test the entire conversation flow end-to-end without sending real WhatsApp messages.

### 3.8 AI Agents & Knowledge Base (`/agents`)
- **Multi-Agent Personas:** Create separate bots (e.g., *Sales Qualifier*, *Order Support*, *After-Hours Concierge*) and bind them to specific Flows or Triggers.
- **Knowledge Ingestion:** Add **Website URLs** (auto-crawl sitemap/pages) and **PDF / DOCX / CSV** uploads alongside manual FAQs.
- **AI Lead Qualification:** Define target fields (e.g. `Name`, `Budget`, `Requirement`, `City`) that the AI naturally collects during chat and writes directly to the Contact & Pipeline Deal.

---

## 4. Product-Grade Integrations & Commerce (Closing the Gap with AiSensy/WATI)

1. **Meta Embedded Signup (2-Click Connect):**
   - Integrate Meta's JS SDK Embedded Signup flow in `/settings?tab=whatsapp` so users can connect their Facebook Business, WABA, and Phone Number in 2 clicks (while keeping manual Cloud API credentials as an advanced fallback).
2. **WhatsApp Commerce (Catalog & Orders):**
   - Sync Meta Commerce Manager catalog items.
   - Send Single-Product and Multi-Product interactive messages from Inbox & Flows.
   - Parse incoming WhatsApp Cart orders into a `/orders` view and link to Contacts/Deals.
3. **Payment Links (Razorpay / Stripe):**
   - Generate and send payment links inside Inbox & Flows; auto-update order/deal status via webhook on payment success.
4. **E-Commerce & App Integrations Hub (`/integrations`):**
   - **Shopify / WooCommerce:** Abandoned cart recovery, Order confirmation, Shipping updates, COD-to-Prepaid nudges.
   - **Google Sheets:** Append/lookup rows from Flows or sync contacts.
   - **Click-to-WhatsApp Ads (CTWA):** Dedicated view parsing Meta `referral` payloads (`source_id`, `headline`, `ctwa_clid`) to show ad-level lead volume and pipeline ROI.

---

## 5. Phased Implementation Roadmap

We will execute this in **5 structured phases**, keeping the app runnable and tested after each phase:

| Phase | Focus Area | Key Deliverables |
|---|---|---|
| **Phase 1** | **Brand, Logo & Design System** | `Mera CRM` logo & SVG assets, Emerald+Slate Light/Dark theme tokens, rebranded Auth pages, collapsible Sidebar + `Ctrl+K` Command Palette, WABA health header chip. |
| **Phase 2** | **Team Inbox 2.0 & Contacts 2.0** | 24h session countdown & expired-window template guard, internal `@mention` notes, AI Assist toolbar, Customer 360° sidebar, Smart Segments, Opt-in/Opt-out compliance. |
| **Phase 3** | **Campaigns 2.0 & Executive Dashboard** | Link click tracking, Campaign funnel analytics, 1-click Retargeting ("Resend to Unread/Replied"), Drip sequences, upgraded Dashboard with SLA & Meta category breakdown. |
| **Phase 4** | **Flow Builder 2.0 & AI Lead Qualification** | Input-capture nodes with validation, HTTP/API request node, Round-Robin routing, Live Flow Simulator drawer, URL/PDF Knowledge Base ingestion, AI field extraction. |
| **Phase 5** | **Commerce, CTWA Ads & Integrations** | Meta Embedded Signup, WhatsApp Product Catalog & Cart orders, Razorpay/Stripe payment links, Shopify/WooCommerce & Google Sheets connectors, CTWA Ads ROI view. |

---

## 6. Open Questions for Discussion Before We Start Phase 1

1. **Brand Name & Colors:** Are you happy with **"Mera CRM"** and an **Emerald (`#10B981`) + Indigo/Slate** palette (with Light mode default + Dark toggle), or do you have a different brand name / color preference?
2. **Target Market / Currency:** Is your primary audience **India** (INR `₹`, Razorpay, Shopify/WooCommerce COD workflows, AiSensy-style) or **Global** (USD `$`, Stripe, multi-currency)?
3. **Execution Order:** Should we start with **Phase 1 (Rebranding, Logo, Theme & App Shell)** right away?
