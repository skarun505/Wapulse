# WaPulse — Public Product Website Plan (WATI-Grade Architecture)

> **Goal:** Build a complete, high-converting, end-to-end SaaS marketing website for **WaPulse** modeled after **[wati.io](https://www.wati.io/)**, structured cleanly under Next.js App Router `(marketing)` routes so it coexists seamlessly with the authenticated CRM app (`/dashboard`, `/inbox`, etc.).

---

## 1. Why a `(marketing)` Route Group?

Currently, `src/app/page.tsx` (`/`), simply redirects to `/dashboard`.
By moving the public website into `src/app/(marketing)/`, we get:
- `/` becomes the **WaPulse Flagship Landing Page** for visitors.
- Shared **Marketing Navbar + Footer + Floating WhatsApp Widget** only on public pages (never inside the CRM app shell).
- Clean separation from `(dashboard)` and `(auth)` routes—no auth redirect loops, and full SEO metadata on public pages.

---

## 2. Complete Site Map & Pages

| Route | Page | Purpose (WATI-Equivalent) |
|---|---|---|
| `/` | **Home / Landing Page** | Hero with interactive product preview, trust logos, tabbed core features, solutions carousel, AI spotlight, integrations marquee, testimonials, CTA banner. |
| `/features` | **Product & Features** | Deep dive into Team Inbox, Broadcast Campaigns, No-Code Flow Builder, AI Agents & Knowledge Base, Sales Pipelines, and CTWA Ads. |
| `/solutions` | **Solutions by Industry & Team** | Dedicated breakdowns for E-commerce & D2C, EdTech, Healthcare, Real Estate, Customer Support, and Sales/Marketing teams. |
| `/pricing` | **Pricing & Calculator** | Monthly / Annual billing toggle (Growth, Pro, Business, Enterprise), feature comparison matrix, Meta per-message cost estimator, and FAQ accordion. |
| `/connectors` | **Integrations Showcase** | Public showcase of Shopify, WooCommerce, Razorpay, Stripe, Google Sheets, Zapier/n8n, HubSpot, and REST APIs. |
| `/book-demo` | **Book a Demo / Contact** | Interactive demo booking form, instant self-serve trial CTA (`/signup`), and direct WhatsApp chat option. |
| `/legal/privacy` | **Privacy Policy** | Standard SaaS & WhatsApp Business API privacy policy page. |
| `/legal/terms` | **Terms of Service** | Standard SaaS terms of service page. |

---

## 3. Page-by-Page Breakdown

### 3.1 Global Marketing Chrome
- **Sticky Navbar (`src/components/marketing/navbar.tsx`):**
  - Left: `<BrandLogo />` (`WaPulse`)
  - Center links: `Features` (`/features`), `Solutions` (`/solutions`), `Pricing` (`/pricing`), `Integrations` (`/connectors`), `Book a Demo` (`/book-demo`)
  - Right actions: `Sign In` (`/login`) + `Start Free` (`/signup` emerald CTA) + Theme toggle + Mobile menu drawer.
- **Footer (`src/components/marketing/footer.tsx`):**
  - Brand summary + Official WhatsApp Business Cloud API badge.
  - 4 link columns: `Product`, `Solutions`, `Integrations & API`, `Company & Legal`.
  - Bottom bar: Copyright `© 2026 WaPulse` + social/status links.
- **Floating WhatsApp Widget (`src/components/marketing/whatsapp-widget.tsx`):**
  - Subtle bottom-right chat launcher on marketing pages with a quick greeting card and `Start Free Trial` / `Book Demo` actions.

### 3.2 Home Page (`/`) — 9 High-Converting Sections
1. **Hero Section:**
   - Badge: `Official WhatsApp Business Cloud API`
   - Headline: *"Grow your business on WhatsApp. Faster."*
   - Subheadline: Shared Team Inbox, high-deliverability Broadcasts, Visual Chatbot Flows, and AI Agents in one unified CRM.
   - Dual CTAs: `Start Free` (`/signup`) + `Book a Demo` (`/book-demo`)
   - **Interactive Product Preview:** A live tabbed UI showcase right inside the hero where visitors can click between **Team Inbox**, **Broadcast Funnel**, **Flow Builder**, and **AI Agent** previews.
2. **Trust & Metrics Bar:** Key stats (`98%` WhatsApp open rate, `3x` faster response time, `24/7` AI automation, `100%` self-hosted data ownership).
3. **Core Platform Pillars (Interactive Tabs):** Deep interactive switcher for Inbox, Campaigns, Flows, AI Agents, and Pipelines.
4. **AI & Automation Spotlight:** Visual showcase of WaPulse's AI Reply Assistant, Knowledge Base RAG, and Live Flow Simulator.
5. **Industry Solutions Grid:** Cards for E-commerce, EdTech, Healthcare, Real Estate, and Agencies linking to `/solutions`.
6. **Integrations Ecosystem:** Visual grid of Shopify, WooCommerce, Razorpay, Stripe, Google Sheets, n8n, Zapier, and REST API linking to `/connectors`.
7. **Customer Testimonials / Social Proof:** Clean 3-column SaaS proof cards.
8. **Pricing Teaser:** Highlights transparent plans with a direct link to `/pricing`.
9. **Final Conversion Banner:** Full-width emerald gradient CTA card (`Launch your WaPulse workspace in 2 minutes`).

### 3.3 Pricing Page (`/pricing`)
- **Monthly / Annual Toggle** (Save 20% on annual).
- **4 Tiers:** `Starter` (Free / Self-Hosted), `Growth`, `Pro`, `Enterprise`.
- **Interactive Conversation Cost Estimator:** Choose monthly marketing/utility/service message volume and see estimated Meta fees + platform value.
- **Feature Comparison Table** + **FAQ Accordion**.

---

## 4. Phased Implementation Plan

| Milestone | Scope | Files |
|---|---|---|
| **Milestone A** | **Marketing Shell & Home Page (`/`)** | `src/app/(marketing)/layout.tsx`, `navbar.tsx`, `footer.tsx`, `whatsapp-widget.tsx`, `hero-preview.tsx`, `src/app/(marketing)/page.tsx` (replacing `src/app/page.tsx` redirect). |
| **Milestone B** | **Features, Solutions & Pricing Pages** | `src/app/(marketing)/features/page.tsx`, `src/app/(marketing)/solutions/page.tsx`, `src/app/(marketing)/pricing/page.tsx`. |
| **Milestone C** | **Integrations, Book Demo, Legal & Verification** | `src/app/(marketing)/connectors/page.tsx`, `src/app/(marketing)/book-demo/page.tsx`, `src/app/(marketing)/legal/privacy/page.tsx`, `src/app/(marketing)/legal/terms/page.tsx` + `typecheck`, `lint`, `build`. |

---

## 5. Ready to Discuss & Build
Let me know if you want any adjustments to the pages, pricing tiers, or copy—or say **"Start Milestone A"** and I'll begin building the marketing shell and Home Page (`/`) right away!
