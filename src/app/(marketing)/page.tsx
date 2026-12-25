import Link from 'next/link';
import {
  ArrowRight,
  Bot,
  Building2,
  CheckCircle2,
  Clock,
  CreditCard,
  GitBranch,
  Globe,
  Link2,
  Lock,
  Megaphone,
  MessageSquare,
  Radio,
  ShieldCheck,
  ShoppingBag,
  Smartphone,
  Sparkles,
  Workflow,
  Zap,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { HeroPreview } from '@/components/marketing/hero-preview';
import { PainPointsSection } from '@/components/marketing/pain-points-section';
import { HomeFaq } from '@/components/marketing/home-faq';

const CAPABILITIES = [
  {
    icon: MessageSquare,
    title: 'Shared Team Inbox 2.0',
    desc: 'Collaborate across unlimited agents on one WhatsApp number with 24-hour window timers, quick triage pills, and private internal team notes.',
  },
  {
    icon: Radio,
    title: 'Broadcasts & 1-Click Retargeting',
    desc: 'Send Meta-approved templates at scale, track delivery & read funnels live, and retarget unread or replied segments in one click.',
  },
  {
    icon: Workflow,
    title: 'Visual Flow Builder + Simulator',
    desc: 'Design interactive button/list chatbots, capture customer inputs into CRM fields, and test every branch in the built-in Live Simulator.',
  },
  {
    icon: Bot,
    title: 'Zero-Key Managed AI Agents',
    desc: 'Instant AI reply drafts, 24/7 auto-reply bot, and Knowledge Base file imports—powered out of the box without customer API keys.',
  },
  {
    icon: Megaphone,
    title: 'Click-to-WhatsApp Ads Attribution',
    desc: 'Automatically capture Meta Ad IDs, headlines, and ctwa_clid from inbound ad leads to measure true campaign ROI.',
  },
  {
    icon: Building2,
    title: 'Dual Company & Admin Control',
    desc: 'Dedicated company workspaces for customers alongside a full Super Admin Console for plans, quotas, analytics, and multi-tenant control.',
  },
];

const INTEGRATIONS = [
  { name: 'LeadSquared (LSQ)', tag: 'CRM' },
  { name: 'Salesforce', tag: 'CRM' },
  { name: 'Zoho CRM', tag: 'CRM' },
  { name: 'HubSpot', tag: 'CRM' },
  { name: 'Shopify & Woo', tag: 'E-Commerce' },
  { name: 'Razorpay & Stripe', tag: 'Payments' },
  { name: 'Google Sheets & n8n', tag: 'Automation' },
  { name: 'REST API & Webhooks', tag: 'Universal' },
];

export default function HomePage() {
  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-border bg-gradient-to-b from-primary/5 via-background to-background py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <div className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-3.5 py-1 text-xs font-semibold text-primary">
              <ShieldCheck className="h-3.5 w-3.5" />
              Official WhatsApp Business Cloud API Platform
            </div>
            <h1 className="mt-6 font-heading text-4xl font-extrabold tracking-tight text-foreground sm:text-5xl lg:text-6xl">
              Turn WhatsApp into your{' '}
              <span className="text-primary">highest-converting</span> growth channel.
            </h1>
            <p className="mt-5 text-base leading-relaxed text-muted-foreground sm:text-lg">
              WaPulse unifies your Shared Team Inbox, High-Deliverability Broadcasts, Visual Chatbot Flows, Sales Pipelines, and Managed AI Agents—built for modern D2C, SaaS, and service teams.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <Link href="/signup">
                <Button size="lg" className="h-11 gap-2 px-6 text-sm font-semibold shadow-md shadow-primary/20">
                  Start Free 14-Day Trial
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link href="/book-demo">
                <Button variant="outline" size="lg" className="h-11 px-6 text-sm font-semibold">
                  Book a Live Demo
                </Button>
              </Link>
            </div>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-6 text-xs text-muted-foreground">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-primary" />
                No AI API key required
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-primary" />
                Official Meta Cloud API
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-primary" />
                Setup in under 5 minutes
              </span>
            </div>
          </div>

          <div className="mx-auto mt-12 max-w-5xl">
            <HeroPreview />
          </div>
        </div>
      </section>

      {/* Metrics Bar */}
      <section className="border-b border-border bg-card py-10">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-6 px-4 text-center sm:px-6 lg:grid-cols-4 lg:px-8">
          {[
            { metric: '98%', label: 'Average WhatsApp Open Rate' },
            { metric: '3x', label: 'Faster Team Response Time' },
            { metric: '0 Keys', label: 'Customer AI Setup Required' },
            { metric: '24/7', label: 'Automated Chatbot & AI Coverage' },
          ].map((item) => (
            <div key={item.label}>
              <p className="font-mono text-3xl font-extrabold text-primary sm:text-4xl">
                {item.metric}
              </p>
              <p className="mt-1 text-xs font-medium text-muted-foreground sm:text-sm">
                {item.label}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Core Capabilities */}
      <section className="py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="font-heading text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
              Everything you need to sell, market & support on WhatsApp
            </h2>
            <p className="mt-3 text-sm text-muted-foreground sm:text-base">
              Built to match and exceed WATI and AiSensy—with cleaner workflows, instant AI, and full control.
            </p>
          </div>

          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {CAPABILITIES.map((cap) => {
              const Icon = cap.icon;
              return (
                <div
                  key={cap.title}
                  className="rounded-2xl border border-border bg-card p-6 transition-colors hover:border-primary/40"
                >
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 text-base font-semibold text-foreground">
                    {cap.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    {cap.desc}
                  </p>
                </div>
              );
            })}
          </div>

          <div className="mt-10 text-center">
            <Link href="/features">
              <Button variant="outline" className="gap-2">
                Explore All Features
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Solutions & Integrations */}
      <section className="border-y border-border bg-muted/30 py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-12 lg:grid-cols-2">
            <div className="space-y-5">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
                <Sparkles className="h-3.5 w-3.5" />
                Connected Ecosystem
              </span>
              <h2 className="font-heading text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
                Connect any CRM, store, or payment gateway
              </h2>
              <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
                Trigger approved WhatsApp templates from LeadSquared, Salesforce, Zoho, HubSpot, or any custom CRM via our Universal REST API &amp; Webhooks—plus Shopify, WooCommerce, Razorpay, and Stripe.
              </p>
              <div className="flex flex-wrap gap-3 pt-2">
                <Link href="/connectors">
                  <Button className="gap-2">
                    View Integrations
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
                <Link href="/solutions">
                  <Button variant="outline">Browse Industry Solutions</Button>
                </Link>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-2">
              {INTEGRATIONS.map((int) => (
                <div
                  key={int.name}
                  className="flex items-center justify-between rounded-xl border border-border bg-card px-4 py-3.5"
                >
                  <span className="text-sm font-semibold text-foreground">{int.name}</span>
                  <span className="rounded bg-muted px-2 py-0.5 text-[10px] font-medium text-muted-foreground">
                    {int.tag}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Real-time Industry Challenges Solved */}
      <PainPointsSection />

      {/* 3-Step Go Live */}
      <section className="py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="font-heading text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
              Go live on WhatsApp in 3 simple steps
            </h2>
            <p className="mt-2 text-sm text-muted-foreground">
              No coding, no server headaches, no AI API key setup.
            </p>
          </div>
          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {[
              {
                step: '01',
                title: 'Connect Meta Cloud API',
                desc: 'Link your WhatsApp Business number & WABA ID in Settings with AES-256 encrypted storage.',
              },
              {
                step: '02',
                title: 'Sync Templates & Docs',
                desc: 'Import your Meta-approved templates and upload FAQ/CSV docs to your Managed AI Knowledge Base.',
              },
              {
                step: '03',
                title: 'Automate & Scale',
                desc: 'Launch retargeted broadcasts, test visual flows in the simulator, and connect any CRM via webhooks.',
              },
            ].map((s) => (
              <div key={s.step} className="rounded-2xl border border-border bg-card p-6">
                <span className="font-mono text-xs font-bold text-primary">STEP {s.step}</span>
                <h3 className="mt-2 text-lg font-bold text-foreground">{s.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* WaPulse Comparison */}
      <section className="border-y border-border bg-muted/25 py-16 sm:py-20">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h2 className="font-heading text-3xl font-bold tracking-tight text-foreground">
              Why growing teams choose WaPulse
            </h2>
          </div>
          <div className="mt-10 overflow-hidden rounded-2xl border border-border bg-card">
            <div className="grid grid-cols-3 border-b border-border bg-muted/50 px-5 py-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              <span>Capability</span>
              <span className="text-primary">WaPulse</span>
              <span>Legacy BSPs / Raw API</span>
            </div>
            {[
              ['Zero-Key Managed AI', 'Built-in out of the box', 'Requires separate AI keys & fees'],
              ['24h Session Timer + Notes', 'Live badges & private notes', 'Manual tracking / no internal notes'],
              ['1-Click Broadcast Retargeting', 'Unread / Replied / Failed', 'Manual CSV re-export'],
              ['Live Flow Simulator', 'Test every branch in-app', 'Publish & pray'],
              ['Universal CRM Bridge', 'LSQ, Zoho, HubSpot, SFDC + Any CRM', 'Expensive custom middleware'],
            ].map(([cap, wp, leg]) => (
              <div
                key={cap}
                className="grid grid-cols-3 items-center gap-2 border-b border-border px-5 py-3.5 text-xs last:border-b-0 sm:text-sm"
              >
                <span className="font-medium text-foreground">{cap}</span>
                <span className="font-semibold text-emerald-600 dark:text-emerald-400">{wp}</span>
                <span className="text-muted-foreground">{leg}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Industry Use Cases & Testimonials */}
      <section className="py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-6 md:grid-cols-3">
            {[
              {
                icon: ShoppingBag,
                title: 'E-Commerce & D2C',
                desc: 'Recover abandoned carts, verify COD orders, and send automated shipping updates.',
              },
              {
                icon: GitBranch,
                title: 'Sales & Lead Gen',
                desc: 'Capture Click-to-WhatsApp ad leads, qualify with AI, and route to Kanban pipelines.',
              },
              {
                icon: Zap,
                title: 'Customer Support',
                desc: 'Resolve 70% of FAQs with Knowledge Base AI and hand off complex tickets to agents.',
              },
            ].map((card) => {
              const Icon = card.icon;
              return (
                <div key={card.title} className="rounded-2xl border border-border bg-card p-6">
                  <Icon className="h-6 w-6 text-primary" />
                  <h3 className="mt-4 text-base font-semibold text-foreground">{card.title}</h3>
                  <p className="mt-1.5 text-sm text-muted-foreground">{card.desc}</p>
                </div>
              );
            })}
          </div>

          <div className="mt-14 grid gap-6 md:grid-cols-3">
            {[
              {
                quote: '“Our D2C team recovered 3.2x more abandoned carts in the first month using WaPulse broadcast retargeting.”',
                author: 'Rohan Mehta',
                role: 'Founder, UrbanKart D2C',
              },
              {
                quote: '“Connecting LeadSquared to our approved WhatsApp templates took 5 minutes. Zero developer headaches.”',
                author: 'Sneha Iyer',
                role: 'Head of Admissions, SkillBridge EdTech',
              },
              {
                quote: '“Managed AI + 24h expiry alerts cut our first response time from 42 minutes to under 3 minutes.”',
                author: 'David Chen',
                role: 'Support Lead, CloudServe',
              },
            ].map((t) => (
              <div key={t.author} className="flex flex-col justify-between rounded-2xl border border-border bg-card p-6">
                <p className="text-sm leading-relaxed text-foreground">{t.quote}</p>
                <div className="mt-4 border-t border-border pt-3">
                  <p className="text-xs font-semibold text-foreground">{t.author}</p>
                  <p className="text-[11px] text-muted-foreground">{t.role}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Commerce, Tracking & Drip Suite */}
      <section className="border-y border-border bg-muted/30 py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
              <Sparkles className="h-3.5 w-3.5" />
              New Growth Suite
            </span>
            <h2 className="mt-4 font-heading text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
              Sell directly inside WhatsApp — track every click &amp; follow-up
            </h2>
            <p className="mt-3 text-sm text-muted-foreground sm:text-base">
              Turn conversations into completed orders with built-in product catalogs, instant payment links, short-link attribution, and automated multi-day drip sequences.
            </p>
          </div>
          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                icon: ShoppingBag,
                title: 'Product Catalog',
                desc: 'Organize SKUs, pricing, and stock status to share products directly in WhatsApp chats.',
              },
              {
                icon: CreditCard,
                title: 'Payment Links',
                desc: 'Generate instant Razorpay & Stripe payment links right from your sales workflow.',
              },
              {
                icon: Link2,
                title: 'Click Tracking Links',
                desc: 'Wrap campaign URLs in short links to measure exact click-through rates per broadcast.',
              },
              {
                icon: Clock,
                title: 'Multi-Day Drip Sequences',
                desc: 'Nurture cold leads and onboard new buyers with timed, approved template follow-ups.',
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="rounded-2xl border border-border bg-card p-6">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 text-sm font-semibold text-foreground">{item.title}</h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Omnichannel & PWA */}
      <section className="py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-10 lg:grid-cols-2">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
                <Globe className="h-3.5 w-3.5" />
                Omnichannel &amp; Mobile
              </span>
              <h2 className="mt-4 font-heading text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
                Meet customers wherever they message you
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
                Start with Official WhatsApp Business API, add our 1-line embeddable Web Chat widget to your website, and prepare for Instagram DM &amp; Facebook Messenger inside one shared inbox.
              </p>
              <ul className="mt-6 space-y-2.5 text-sm text-foreground">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-primary" />
                  1-line floating WhatsApp widget for any website
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-primary" />
                  Installable Mobile PWA with Web Push reply alerts
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-primary" />
                  Shared Postgres segments synced across your whole team
                </li>
              </ul>
            </div>
            <div className="grid grid-cols-2 gap-4">
              {[
                { icon: MessageSquare, title: 'WhatsApp Cloud API', badge: 'Live' },
                { icon: Globe, title: 'Web Chat Widget', badge: 'Live' },
                { icon: Smartphone, title: 'Mobile PWA + Push', badge: 'Live' },
                { icon: Megaphone, title: 'IG & Messenger', badge: 'Ready' },
              ].map((ch) => {
                const Icon = ch.icon;
                return (
                  <div key={ch.title} className="rounded-2xl border border-border bg-card p-5">
                    <div className="flex items-center justify-between">
                      <Icon className="h-5 w-5 text-primary" />
                      <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-semibold text-primary">
                        {ch.badge}
                      </span>
                    </div>
                    <p className="mt-3 text-sm font-semibold text-foreground">{ch.title}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Startup Pricing Snapshot */}
      <section className="border-y border-border bg-muted/25 py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="font-heading text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
              Startup-first pricing that scales with your team
            </h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Built to beat inflated BSP pricing—with transparent Meta template rates and lower per-seat add-ons as you grow.
            </p>
          </div>
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { name: 'Starter', price: '₹500', sub: '1 seat · 1,500 contacts', note: 'Best for solo founders' },
              { name: 'Growth', price: '₹1,510', sub: '3 seats · 15,000 contacts', note: 'Most popular · Flows + AI' },
              { name: 'Pro', price: '₹2,940', sub: '5 seats · 50,000 contacts', note: 'Lowest seat add-on + CRM API' },
              { name: 'Enterprise', price: '₹6,720', sub: '15 seats · 500k+ contacts', note: 'Dedicated Admin & SLA' },
            ].map((plan) => (
              <div
                key={plan.name}
                className={`rounded-2xl border bg-card p-6 ${
                  plan.name === 'Growth' ? 'border-primary shadow-md shadow-primary/10' : 'border-border'
                }`}
              >
                <p className="text-sm font-semibold text-foreground">{plan.name}</p>
                <p className="mt-2 font-mono text-3xl font-extrabold text-foreground">
                  {plan.price}
                  <span className="text-xs font-medium text-muted-foreground">/mo</span>
                </p>
                <p className="mt-1 text-xs text-muted-foreground">{plan.sub}</p>
                <p className="mt-3 text-xs font-medium text-primary">{plan.note}</p>
              </div>
            ))}
          </div>
          <div className="mt-8 text-center">
            <Link href="/pricing">
              <Button variant="outline" className="gap-2">
                Compare Full Plans &amp; Cost Estimator
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Enterprise Security & Reliability */}
      <section className="py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="rounded-3xl border border-border bg-card p-8 sm:p-10">
            <div className="mx-auto max-w-2xl text-center">
              <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <Lock className="h-5 w-5" />
              </div>
              <h2 className="mt-4 font-heading text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                Enterprise-grade security &amp; reliability baked in
              </h2>
            </div>
            <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {[
                { title: 'AES-256 Encryption', desc: 'Meta access tokens and secrets are encrypted at rest before storage.' },
                { title: 'HMAC Webhook Signing', desc: 'Every Razorpay, Stripe, and Meta webhook is cryptographically verified.' },
                { title: 'Workspace RLS Isolation', desc: 'Strict Postgres Row-Level Security isolates every customer workspace.' },
                { title: 'Audit Logs & DLQ', desc: 'Full Super Admin audit trail and webhook dead-letter queue monitoring.' },
              ].map((s) => (
                <div key={s.title} className="rounded-xl border border-border/70 bg-muted/30 p-4">
                  <p className="text-sm font-semibold text-foreground">{s.title}</p>
                  <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{s.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <HomeFaq />

      {/* Final CTA Banner */}
      <section className="pb-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="rounded-3xl bg-gradient-to-br from-emerald-600 via-emerald-600 to-emerald-700 px-6 py-14 text-center text-white shadow-xl sm:px-12">
            <h2 className="font-heading text-3xl font-bold tracking-tight sm:text-4xl">
              Launch your WaPulse workspace today
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-sm text-emerald-100 sm:text-base">
              Start your free 14-day trial with Managed AI, Team Inbox 2.0, Broadcast Retargeting, and Visual Flow Builder included.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <Link href="/signup">
                <Button size="lg" variant="secondary" className="h-11 px-6 font-semibold">
                  Get Started Free
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
              <Link href="/pricing">
                <Button
                  size="lg"
                  variant="outline"
                  className="h-11 border-white/30 bg-transparent px-6 text-white hover:bg-white/10"
                >
                  View Pricing
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
