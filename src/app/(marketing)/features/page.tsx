import Link from 'next/link';
import {
  ArrowRight,
  Bot,
  CheckCircle2,
  GitBranch,
  Megaphone,
  MessageSquare,
  Radio,
  Shield,
  Workflow,
} from 'lucide-react';
import { Button } from '@/components/ui/button';

const MODULES = [
  {
    id: 'inbox',
    icon: MessageSquare,
    badge: 'Team Inbox 2.0',
    title: 'Multi-agent shared inbox built for speed',
    desc: 'Collaborate on one official WhatsApp Business number with live 24-hour session window timers, 1-click triage pills (All, Unread, Waiting, Expiring), and private internal team notes.',
    bullets: [
      '24-hour customer service window countdown on every thread',
      'Private Internal Note mode (never sent to the customer)',
      'Slash quick replies, media/voice notes & AI draft button',
      'Customer 360° sidebar with tags, custom fields & deals',
    ],
  },
  {
    id: 'campaigns',
    icon: Radio,
    badge: 'Broadcasts & Retargeting',
    title: 'High-deliverability campaigns with 1-click retargeting',
    desc: 'Launch Meta-approved template broadcasts to Smart Segments or CSV lists, monitor live delivery and read funnels, and retarget unread or replied contacts in a single click.',
    bullets: [
      '4-step guided campaign builder with variable personalization',
      'Real-time Sent → Delivered → Read → Replied funnel',
      '1-click Retarget Unread, Follow-up Replied & Retry Failed',
      'Saved Smart Segments for instant audience targeting',
    ],
  },
  {
    id: 'flows',
    icon: Workflow,
    badge: 'Visual Flow Builder',
    title: 'No-code chatbot builder with a Live Simulator',
    desc: 'Drag-and-drop interactive WhatsApp reply buttons, list menus, input capture nodes, and conditional branches—and test every path before going live.',
    bullets: [
      'WhatsApp-native Reply Buttons, List Menus & Media nodes',
      'Capture customer input into CRM variables with {{vars.*}}',
      'Built-in Live Flow Simulator drawer for instant testing',
      'Seamless human agent handoff when complex help is needed',
    ],
  },
  {
    id: 'ai',
    icon: Bot,
    badge: 'Zero-Key Managed AI',
    title: 'AI replies & knowledge search — no API key needed',
    desc: 'WaPulse comes with Managed AI built in. Upload your FAQs, policies, or CSV catalogs and let AI draft agent replies or auto-reply 24/7 with clean human handoff.',
    bullets: [
      'Works out of the box—customers never enter an AI API key',
      '1-click Knowledge Base file importer (.txt, .md, .csv, .json)',
      'Per-conversation auto-reply cap & automatic agent handoff',
      'Optional custom key override for enterprise workspaces',
    ],
  },
  {
    id: 'ads',
    icon: Megaphone,
    badge: 'CTWA Ads & Pipelines',
    title: 'Attribute Meta Ad leads directly to pipeline revenue',
    desc: 'Capture Click-to-WhatsApp Ad referrals (ad ID, headline, ctwa_clid) automatically and move qualified leads through your visual Kanban sales pipeline.',
    bullets: [
      'Automatic Meta referral_source & ctwa_clid capture',
      'Dedicated CTWA Ads attribution dashboard',
      'Kanban deal pipelines linked directly to chat threads',
      'Multi-currency support & pipeline analytics',
    ],
  },
  {
    id: 'admin',
    icon: Shield,
    badge: 'Enterprise Control',
    title: 'Dual-dashboard architecture for companies & platform owners',
    desc: 'Every business gets an isolated, role-gated workspace (Owner, Admin, Agent, Viewer), while platform operators get a full Super Admin Console.',
    bullets: [
      'AES-256-GCM encrypted WhatsApp credentials & HMAC webhooks',
      'Super Admin Console for workspaces, plans, analytics & leads',
      'Public REST API (/api/v1) with scoped, revocable API keys',
      '4-language UI support (English, Spanish, Portuguese, Korean)',
    ],
  },
  {
    id: 'commerce',
    icon: Shield,
    badge: 'Commerce, Links & Drips',
    title: 'Turn WhatsApp threads into trackable revenue',
    desc: 'Manage WhatsApp product catalogs, send instant Razorpay/Stripe payment links, measure every broadcast click via short links, and automate multi-day drip sequences.',
    bullets: [
      'SKU-based Product Catalog synced per workspace',
      'Instant Razorpay & Stripe payment link API',
      'Built-in /r/[slug] short-link click tracking & CTR',
      'Multi-day approved template Drip Sequences',
    ],
  },
  {
    id: 'omnichannel',
    icon: MessageSquare,
    badge: 'Omnichannel & Mobile PWA',
    title: 'One inbox across web, mobile & social channels',
    desc: 'Drop a 1-line WhatsApp chat widget onto any website, install WaPulse as a mobile PWA with Web Push alerts, and keep segments synced in Postgres across every device.',
    bullets: [
      '1-line embeddable web chat widget (/embed/wapulse-chat.js)',
      'Installable PWA with native Web Push notifications',
      'Instagram DM & Facebook Messenger channel architecture',
      'Postgres-backed Smart Contact Segments for teams',
    ],
  },
];

export default function FeaturesPage() {
  return (
    <div className="py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
            <GitBranch className="h-3.5 w-3.5" />
            Platform Capabilities
          </span>
          <h1 className="mt-4 font-heading text-4xl font-extrabold tracking-tight text-foreground sm:text-5xl">
            Built for every stage of the WhatsApp customer journey
          </h1>
          <p className="mt-4 text-base text-muted-foreground">
            From first Click-to-WhatsApp ad click to AI qualification, broadcast retargeting, and closed deal.
          </p>
        </div>

        <div className="mt-16 grid gap-8 lg:grid-cols-2">
          {MODULES.map((m) => {
            const Icon = m.icon;
            return (
              <div
                key={m.id}
                id={m.id}
                className="flex flex-col justify-between rounded-2xl border border-border bg-card p-7"
              >
                <div>
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                      <Icon className="h-5 w-5" />
                    </div>
                    <span className="text-xs font-semibold uppercase tracking-wider text-primary">
                      {m.badge}
                    </span>
                  </div>
                  <h2 className="mt-4 text-xl font-bold text-foreground">{m.title}</h2>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    {m.desc}
                  </p>
                  <ul className="mt-5 space-y-2.5">
                    {m.bullets.map((b) => (
                      <li key={b} className="flex items-start gap-2.5 text-sm text-foreground">
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-16 rounded-2xl border border-border bg-card overflow-hidden">
          <div className="border-b border-border bg-muted/40 px-6 py-4">
            <h2 className="text-lg font-bold text-foreground">Platform Comparison</h2>
            <p className="text-xs text-muted-foreground">
              How WaPulse stacks up against legacy BSPs and raw Cloud API setups.
            </p>
          </div>
          <div className="grid grid-cols-3 border-b border-border bg-muted/20 px-6 py-2.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            <span>Feature</span>
            <span className="text-primary">WaPulse</span>
            <span>Others</span>
          </div>
          {[
            ['Zero-Key Managed AI', 'Included out of the box', 'Separate API key & billing'],
            ['Product Catalog & Payment Links', 'Built-in (/commerce)', 'Paid add-on or external tool'],
            ['Broadcast Click Tracking', 'Built-in /r/[slug] short links', 'Requires Bitly / third-party'],
            ['Audit Logs & Webhook DLQ', 'Live in /admin/health', 'Enterprise-only'],
            ['Server-Side Plan & Seat Quotas', 'Enforced on API & UI', 'Often manual'],
            ['Mobile PWA + Web Push', 'Included', 'Native app extra'],
          ].map(([feat, wp, other]) => (
            <div
              key={feat}
              className="grid grid-cols-3 items-center gap-2 border-b border-border px-6 py-3.5 text-xs last:border-b-0 sm:text-sm"
            >
              <span className="font-medium text-foreground">{feat}</span>
              <span className="font-semibold text-emerald-600 dark:text-emerald-400">{wp}</span>
              <span className="text-muted-foreground">{other}</span>
            </div>
          ))}
        </div>

        <div className="mt-16 text-center">
          <Link href="/signup">
            <Button size="lg" className="gap-2">
              Start Free Trial
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
