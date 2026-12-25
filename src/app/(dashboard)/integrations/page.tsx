'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';
import {
  Blocks,
  Check,
  Copy,
  CreditCard,
  FileSpreadsheet,
  KeyRound,
  ShoppingBag,
  Smartphone,
  Webhook,
  Workflow,
  ArrowUpRight,
  Database,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { toast } from 'sonner';
import { PlanGate } from '@/components/auth/plan-gate';

interface ApprovedTemplate {
  id: string;
  name: string;
  language: string | null;
  body_text: string;
}

const CRM_VAR_EXAMPLE: Record<string, string[]> = {
  leadsquared: ['@{Lead:FirstName,}', '@{Lead:ProspectStage,}'],
  hubspot: ['{{contact.firstname}}', '{{deal.dealstage}}'],
  zoho: ['${Leads.First Name}', '${Leads.Lead Status}'],
  salesforce: ['{!Lead.FirstName}', '{!Lead.Status}'],
};

interface Connector {
  id: string;
  name: string;
  category: 'CRM' | 'Commerce' | 'Payments' | 'Automation' | 'Core';
  description: string;
  icon: typeof ShoppingBag;
  status: 'native' | 'webhook-ready';
  href?: string;
  sampleEndpoint?: string;
  samplePayload?: string;
}

const CONNECTORS: Connector[] = [
  {
    id: 'whatsapp-cloud',
    name: 'Meta WhatsApp Cloud API',
    category: 'Core',
    description: 'Official WABA connection, template sync, and real-time inbound webhooks.',
    icon: Smartphone,
    status: 'native',
    href: '/settings?tab=whatsapp',
  },
  {
    id: 'rest-api',
    name: 'WaPulse Public REST API',
    category: 'Core',
    description: 'Scoped API keys to send template/text messages and sync contacts from any backend.',
    icon: KeyRound,
    status: 'native',
    href: '/settings?tab=api-keys',
  },
  {
    id: 'universal-crm',
    name: 'Any CRM (Universal Webhook & API)',
    category: 'CRM',
    description: 'Using Freshsales, Pipedrive, Kylas, Bitrix24, or a custom CRM? Connect any CRM in 2 minutes via REST API + Outbound Webhooks.',
    icon: Webhook,
    status: 'webhook-ready',
    sampleEndpoint: 'POST /api/v1/messages',
    samplePayload: JSON.stringify(
      {
        phone: '+919876543210',
        type: 'template',
        template_name: 'welcome_lead',
        language: 'en',
        variables: ['Customer Name', 'Inquiry Details'],
      },
      null,
      2,
    ),
  },
  {
    id: 'leadsquared',
    name: 'LeadSquared (LSQ)',
    category: 'CRM',
    description: 'Sync LSQ leads to WhatsApp campaigns & trigger instant WhatsApp alerts from LSQ Automations.',
    icon: Database,
    status: 'webhook-ready',
    sampleEndpoint: 'POST /api/v1/messages',
    samplePayload: JSON.stringify(
      {
        phone: '+919876543210',
        type: 'template',
        template_name: 'lsq_lead_welcome',
        language: 'en',
        variables: ['@{Lead:FirstName,}', '@{Lead:mx_Course_Interest,}'],
      },
      null,
      2,
    ),
  },
  {
    id: 'hubspot',
    name: 'HubSpot CRM',
    category: 'CRM',
    description: 'Trigger WhatsApp messages from HubSpot Workflows and sync inbound replies & deals.',
    icon: Database,
    status: 'webhook-ready',
    sampleEndpoint: 'POST /api/v1/contacts',
    samplePayload: JSON.stringify(
      {
        phone: '+14155550199',
        name: 'Sarah Jenkins',
        email: 'sarah@acme.com',
        tags: ['hubspot-mql'],
      },
      null,
      2,
    ),
  },
  {
    id: 'zoho',
    name: 'Zoho CRM',
    category: 'CRM',
    description: 'Connect Zoho Deluge / Workflow Rules to send WhatsApp updates & log leads automatically.',
    icon: Database,
    status: 'webhook-ready',
    sampleEndpoint: 'POST /api/v1/messages',
    samplePayload: JSON.stringify(
      {
        phone: '+919876543210',
        type: 'template',
        template_name: 'zoho_deal_followup',
        language: 'en',
        variables: ['Vikram', 'Enterprise Plan'],
      },
      null,
      2,
    ),
  },
  {
    id: 'salesforce',
    name: 'Salesforce',
    category: 'CRM',
    description: 'Universal REST & Outbound Webhook bridge for Salesforce Flows, Leads, and Cases.',
    icon: Database,
    status: 'webhook-ready',
    sampleEndpoint: 'POST /api/v1/messages',
    samplePayload: JSON.stringify(
      {
        phone: '+14155550123',
        type: 'template',
        template_name: 'sf_case_update',
        language: 'en',
        variables: ['Case #00491', 'Resolved'],
      },
      null,
      2,
    ),
  },
  {
    id: 'shopify',
    name: 'Shopify',
    category: 'Commerce',
    description: 'Trigger abandoned cart recovery, order confirmations, and COD verification on WhatsApp.',
    icon: ShoppingBag,
    status: 'webhook-ready',
    sampleEndpoint: 'POST /api/v1/messages',
    samplePayload: JSON.stringify(
      {
        phone: '+919876543210',
        type: 'template',
        template_name: 'order_confirmation',
        language: 'en',
        variables: ['Ananya', '#SH-4821', '₹1,499'],
      },
      null,
      2,
    ),
  },
  {
    id: 'woocommerce',
    name: 'WooCommerce',
    category: 'Commerce',
    description: 'Connect WooCommerce order webhooks to send instant shipping & delivery alerts.',
    icon: ShoppingBag,
    status: 'webhook-ready',
    sampleEndpoint: 'POST /api/v1/messages',
    samplePayload: JSON.stringify(
      {
        phone: '+919876543210',
        type: 'template',
        template_name: 'shipping_update',
        language: 'en',
        variables: ['Rahul', 'AWB-99281'],
      },
      null,
      2,
    ),
  },
  {
    id: 'razorpay',
    name: 'Razorpay / Stripe Payments',
    category: 'Payments',
    description: 'Send payment links in WhatsApp and automatically confirm orders on payment capture.',
    icon: CreditCard,
    status: 'webhook-ready',
    sampleEndpoint: 'POST /api/v1/messages',
    samplePayload: JSON.stringify(
      {
        phone: '+919876543210',
        type: 'text',
        text: 'Payment of ₹1,499 received! Your order #4821 is confirmed.',
      },
      null,
      2,
    ),
  },
  {
    id: 'sheets',
    name: 'Google Sheets & Zapier / n8n',
    category: 'Automation',
    description: 'Sync new WhatsApp leads to Google Sheets or trigger n8n/Zapier/Make workflows.',
    icon: FileSpreadsheet,
    status: 'webhook-ready',
    sampleEndpoint: 'POST /api/v1/contacts',
    samplePayload: JSON.stringify(
      {
        phone: '+919876543210',
        name: 'Priya Sharma',
        tags: ['google-sheets-lead'],
      },
      null,
      2,
    ),
  },
];

export default function IntegrationsPage() {
  const [selected, setSelected] = useState<Connector | null>(null);
  const [copied, setCopied] = useState(false);
  const [templates, setTemplates] = useState<ApprovedTemplate[]>([]);
  const [selectedTemplateName, setSelectedTemplateName] = useState<string>('');

  useEffect(() => {
    const supabase = createClient();
    supabase
      .from('message_templates')
      .select('id, name, language, body_text')
      .eq('status', 'APPROVED')
      .order('name')
      .then(({ data }) => {
        const list = (data as ApprovedTemplate[]) ?? [];
        setTemplates(list);
        if (list.length > 0) setSelectedTemplateName(list[0].name);
      });
  }, []);

  const generatedPayload = useMemo(() => {
    if (!selected) return '';
    const tpl = templates.find((t) => t.name === selectedTemplateName);
    if (!tpl) return selected.samplePayload ?? '';

    const matches = tpl.body_text.match(/\{\{\d+\}\}/g) ?? [];
    const crmHints = CRM_VAR_EXAMPLE[selected.id] ?? ['value_1', 'value_2'];
    const variables = matches.map((_m, idx) => crmHints[idx] ?? `field_${idx + 1}`);

    return JSON.stringify(
      {
        phone: selected.id === 'leadsquared' ? '@{Lead:Phone,}' : '+919876543210',
        type: 'template',
        template_name: tpl.name,
        language: tpl.language || 'en',
        ...(variables.length > 0 ? { variables } : {}),
      },
      null,
      2,
    );
  }, [selected, templates, selectedTemplateName]);

  const origin =
    typeof window !== 'undefined' ? window.location.origin : 'https://your-wapulse-domain.com';

  const copyPayload = async (text: string) => {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    toast.success('Copied to clipboard');
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <PlanGate
      feature="crm_api"
      requiredPlan="Pro"
      title="Unlock Universal CRM & E-Commerce Integrations"
      description="Connect LeadSquared, Salesforce, Zoho, HubSpot, Shopify, Razorpay, and any custom CRM via REST API & Webhooks on Pro & Enterprise plans."
    >
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Blocks className="h-5 w-5 text-primary" />
            <h1 className="text-2xl font-bold tracking-tight text-foreground">
              Integrations Hub
            </h1>
          </div>
          <p className="mt-1 text-sm text-muted-foreground">
            Connect e-commerce stores, payment gateways, and automation tools to WaPulse.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link href="/settings?tab=api-keys">
            <Button variant="outline" size="sm">
              <KeyRound className="mr-1.5 h-4 w-4" />
              Manage API Keys
            </Button>
          </Link>
          <Link href="/flows">
            <Button size="sm">
              <Workflow className="mr-1.5 h-4 w-4" />
              Open Flow Builder
            </Button>
          </Link>
        </div>
      </div>

      <div className="rounded-xl border border-primary/25 bg-primary/5 p-4 text-xs leading-relaxed text-foreground">
        <strong>How Universal CRM Sync works:</strong>{' '}
        (1) From your CRM workflow/automation, send a <code className="font-mono">POST</code> webhook to{' '}
        <code className="font-mono">{origin}/api/v1/messages</code> to trigger approved WhatsApp templates.{' '}
        (2) Create an API key &amp; outbound webhook in{' '}
        <Link href="/settings?tab=api-keys" className="font-semibold text-primary underline">
          Settings → API Keys
        </Link>{' '}
        to push inbound WhatsApp replies back into any CRM.
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {CONNECTORS.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.id}
              className="flex flex-col justify-between rounded-xl border border-border bg-card p-5 transition-colors hover:border-primary/40"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <Icon className="h-5 w-5" />
                  </div>
                  <Badge
                    variant={item.status === 'native' ? 'default' : 'secondary'}
                    className="text-[10px] uppercase tracking-wider"
                  >
                    {item.status === 'native' ? 'Built-in' : 'API / Webhook'}
                  </Badge>
                </div>
                <h3 className="mt-4 text-sm font-semibold text-foreground">
                  {item.name}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                  {item.description}
                </p>
              </div>

              <div className="mt-5 pt-3 border-t border-border">
                {item.href ? (
                  <Link href={item.href}>
                    <Button variant="outline" size="sm" className="w-full justify-between">
                      Configure
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </Button>
                  </Link>
                ) : (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setSelected(item)}
                    className="w-full justify-between"
                  >
                    <span className="flex items-center gap-1.5">
                      <Webhook className="h-3.5 w-3.5 text-primary" />
                      Setup Guide & Payload
                    </span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </Button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <Dialog open={Boolean(selected)} onOpenChange={(o) => !o && setSelected(null)}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>{selected?.name} Integration</DialogTitle>
            <DialogDescription>
              Use your WaPulse API key (<code className="font-mono">Authorization: Bearer &lt;key&gt;</code>) to trigger WhatsApp messages from {selected?.name}.
            </DialogDescription>
          </DialogHeader>
          {selected && (
            <div className="space-y-3">
              <div>
                <p className="text-xs font-medium text-muted-foreground">
                  Approved WhatsApp Template (Auto-generates CRM payload)
                </p>
                {templates.length > 0 ? (
                  <Select
                    value={selectedTemplateName}
                    onValueChange={(v) => v && setSelectedTemplateName(v)}
                  >
                    <SelectTrigger className="mt-1 h-9 text-xs">
                      <SelectValue placeholder="Choose an approved template" />
                    </SelectTrigger>
                    <SelectContent>
                      {templates.map((t) => (
                        <SelectItem key={t.id} value={t.name}>
                          {t.name} ({t.language || 'en'})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                ) : (
                  <p className="mt-1 text-xs text-muted-foreground">
                    No approved templates synced yet — using sample payload.{' '}
                    <Link href="/settings?tab=templates" className="text-primary underline">
                      Sync templates
                    </Link>
                  </p>
                )}
              </div>

              <div>
                <p className="text-xs font-medium text-muted-foreground">Webhook URL (POST)</p>
                <div className="mt-1 truncate rounded-lg border border-border bg-muted px-3 py-2 font-mono text-xs text-foreground">
                  {origin}/api/v1/messages
                </div>
              </div>
              <div>
                <div className="flex items-center justify-between">
                  <p className="text-xs font-medium text-muted-foreground">
                    Ready-to-Paste JSON Payload
                  </p>
                  <button
                    type="button"
                    onClick={() => void copyPayload(generatedPayload)}
                    className="inline-flex items-center gap-1 text-xs text-primary hover:underline"
                  >
                    {copied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                    {copied ? 'Copied' : 'Copy'}
                  </button>
                </div>
                <pre className="mt-1 max-h-56 overflow-auto rounded-lg border border-border bg-muted p-3 font-mono text-xs text-foreground">
                  {generatedPayload}
                </pre>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <Link href="/settings?tab=api-keys">
                  <Button size="sm">Get API Key</Button>
                </Link>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
    </PlanGate>
  );
}
