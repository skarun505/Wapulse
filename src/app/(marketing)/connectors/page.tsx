import Link from 'next/link';
import {
  ArrowRight,
  CreditCard,
  Database,
  FileSpreadsheet,
  KeyRound,
  ShoppingBag,
  Smartphone,
  Webhook,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

const CONNECTORS = [
  {
    name: 'Any CRM (Universal Webhook & API)',
    category: 'Universal Bridge',
    icon: Webhook,
    desc: 'Connect Freshsales, Pipedrive, Bitrix24, Kylas, or any custom CRM in minutes using our REST API & outbound webhooks.',
  },
  {
    name: 'LeadSquared (LSQ)',
    category: 'Universal CRM',
    icon: Database,
    desc: 'Trigger instant WhatsApp messages from LSQ Lead Automations and sync inbound replies back.',
  },
  {
    name: 'Salesforce',
    category: 'Universal CRM',
    icon: Database,
    desc: 'Connect Salesforce Flows & Cases to WhatsApp templates and two-way team inbox events.',
  },
  {
    name: 'Zoho CRM',
    category: 'Universal CRM',
    icon: Database,
    desc: 'Wire Zoho Workflow Rules & Deluge webhooks to automate lead follow-ups on WhatsApp.',
  },
  {
    name: 'HubSpot CRM',
    category: 'Universal CRM',
    icon: Database,
    desc: 'Send WhatsApp messages from HubSpot Workflows and sync MQL contacts seamlessly.',
  },
  {
    name: 'Shopify',
    category: 'E-Commerce',
    icon: ShoppingBag,
    desc: 'Trigger abandoned cart recovery, order confirmations, and COD verification automatically.',
  },
  {
    name: 'WooCommerce',
    category: 'E-Commerce',
    icon: ShoppingBag,
    desc: 'Send real-time order, shipping, and delivery updates from WordPress stores.',
  },
  {
    name: 'Razorpay & Stripe',
    category: 'Payments',
    icon: CreditCard,
    desc: 'Send payment links inside WhatsApp chats and confirm orders on capture.',
  },
  {
    name: 'Google Sheets & Zapier / n8n',
    category: 'Automation',
    icon: FileSpreadsheet,
    desc: 'Sync inbound WhatsApp leads and trigger workflows across 5,000+ apps.',
  },
  {
    name: 'Meta WhatsApp Cloud API',
    category: 'Official API',
    icon: Smartphone,
    desc: 'Direct Meta integration with AES-256-GCM encrypted tokens and HMAC webhooks.',
  },
  {
    name: 'Public REST API & Webhooks',
    category: 'Developers',
    icon: KeyRound,
    desc: 'Scoped API keys (/api/v1) to send messages, sync contacts, and subscribe to events.',
  },
];

export default function ConnectorsPage() {
  return (
    <div className="py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
            <Webhook className="h-3.5 w-3.5" />
            Integrations Ecosystem
          </span>
          <h1 className="mt-4 font-heading text-4xl font-extrabold tracking-tight text-foreground sm:text-5xl">
            Connect WaPulse to any CRM or store
          </h1>
          <p className="mt-3 text-base text-muted-foreground">
            Native-ready setups for LeadSquared, Salesforce, Zoho &amp; HubSpot—plus a Universal Webhook &amp; REST API bridge for Freshsales, Pipedrive, Kylas, or any custom CRM.
          </p>
        </div>

        <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {CONNECTORS.map((c) => {
            const Icon = c.icon;
            return (
              <div key={c.name} className="rounded-2xl border border-border bg-card p-6">
                <div className="flex items-center justify-between">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <Icon className="h-5 w-5" />
                  </div>
                  <Badge variant="secondary">{c.category}</Badge>
                </div>
                <h2 className="mt-4 text-base font-bold text-foreground">{c.name}</h2>
                <p className="mt-2 text-sm text-muted-foreground">{c.desc}</p>
              </div>
            );
          })}
        </div>

        <div className="mt-16 grid gap-6 lg:grid-cols-2">
          <div className="rounded-2xl border border-border bg-card p-6">
            <h2 className="text-lg font-bold text-foreground">Connect any CRM in 3 steps</h2>
            <p className="mt-1 text-xs text-muted-foreground">
              Works with LeadSquared, Salesforce, Zoho, HubSpot, Freshsales, Pipedrive, or any custom stack.
            </p>
            <ol className="mt-5 space-y-4 text-sm">
              {[
                ['1. Generate a scoped API key', 'Create a revocable key in Settings → API Keys inside WaPulse.'],
                ['2. Copy your approved template payload', 'Use the Integrations Hub generator to copy ready-to-paste JSON.'],
                ['3. Trigger from your CRM workflow', 'POST to /api/v1/messages whenever a lead status or order changes.'],
              ].map(([title, desc]) => (
                <li key={title} className="rounded-xl border border-border/70 bg-muted/30 p-3.5">
                  <p className="font-semibold text-foreground">{title}</p>
                  <p className="mt-0.5 text-xs text-muted-foreground">{desc}</p>
                </li>
              ))}
            </ol>
          </div>

          <div className="rounded-2xl border border-border bg-card p-6">
            <h2 className="text-lg font-bold text-foreground">Developer API Quick-Reference</h2>
            <p className="mt-1 text-xs text-muted-foreground">
              Authenticated REST endpoints ready for automation tools &amp; custom backends.
            </p>
            <div className="mt-5 space-y-2.5 text-xs font-mono">
              {[
                ['POST', '/api/v1/messages', 'Send approved template or text message'],
                ['POST', '/api/commerce/payment-link', 'Generate Razorpay/Stripe payment URL'],
                ['POST', '/api/links', 'Create trackable /r/[slug] short link'],
                ['GET', '/api/contacts/segments', 'List shared Postgres smart segments'],
                ['POST', '/api/channels', 'Configure Web Chat, IG or Messenger'],
              ].map(([method, path, desc]) => (
                <div key={path} className="rounded-lg border border-border/70 bg-muted/30 px-3 py-2.5">
                  <div className="flex items-center gap-2">
                    <span className="rounded bg-primary/15 px-1.5 py-0.5 text-[10px] font-bold text-primary">
                      {method}
                    </span>
                    <span className="font-semibold text-foreground">{path}</span>
                  </div>
                  <p className="mt-1 font-sans text-[11px] text-muted-foreground">{desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-14 text-center">
          <Link href="/signup">
            <Button size="lg" className="gap-2">
              Connect Your Workspace
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
