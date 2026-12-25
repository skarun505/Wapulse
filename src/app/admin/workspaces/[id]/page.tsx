'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import {
  ArrowLeft,
  Bot,
  Building2,
  CalendarPlus,
  Loader2,
  Radio,
  Save,
  Smartphone,
  Users,
  Workflow,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { toast } from 'sonner';

interface WorkspaceDetail {
  account: { id: string; name: string; created_at: string };
  subscription: { plan_id: string; status: string; trial_ends_at: string | null };
  members: Array<{
    user_id: string;
    email: string | null;
    full_name: string | null;
    role: string | null;
  }>;
  whatsapp: {
    phone_number_id: string | null;
    waba_id: string | null;
    is_connected: boolean;
  } | null;
  ai: {
    provider: string;
    model: string;
    is_active: boolean;
    auto_reply_enabled: boolean;
  } | null;
  counts: { contacts: number; messages: number; deals: number };
  broadcasts: Array<{
    id: string;
    name: string;
    status: string;
    sent_count: number;
    delivered_count: number;
    read_count: number;
  }>;
  flows: Array<{
    id: string;
    name: string;
    status: string;
    execution_count: number;
  }>;
}

export default function AdminWorkspaceDetailPage() {
  const params = useParams<{ id: string }>();
  const [data, setData] = useState<WorkspaceDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [name, setName] = useState('');
  const [planId, setPlanId] = useState('starter');
  const [status, setStatus] = useState('trialing');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/workspaces/${params.id}`);
      if (!res.ok) return;
      const d = (await res.json()) as WorkspaceDetail;
      setData(d);
      setName(d.account.name);
      setPlanId(d.subscription.plan_id);
      setStatus(d.subscription.status);
    } finally {
      setLoading(false);
    }
  }, [params.id]);

  useEffect(() => {
    void load();
  }, [load]);

  const handleSave = async (extendTrialDays?: number) => {
    setSaving(true);
    try {
      const res = await fetch(`/api/admin/workspaces/${params.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          plan_id: planId,
          status,
          extend_trial_days: extendTrialDays,
        }),
      });
      if (res.ok) {
        toast.success(
          extendTrialDays
            ? `Extended trial by ${extendTrialDays} days`
            : 'Workspace updated',
        );
        await load();
      } else {
        toast.error('Failed to update workspace');
      }
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-primary" />
      </div>
    );
  }

  if (!data) {
    return (
      <div className="space-y-4">
        <Link href="/admin/workspaces">
          <Button variant="outline" size="sm">
            <ArrowLeft className="mr-1.5 h-4 w-4" />
            Back to Workspaces
          </Button>
        </Link>
        <p className="text-sm text-muted-foreground">Workspace not found.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link href="/admin/workspaces">
            <Button variant="outline" size="icon">
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </Link>
          <div>
            <div className="flex items-center gap-2">
              <Building2 className="h-5 w-5 text-primary" />
              <h1 className="text-2xl font-bold tracking-tight text-foreground">
                {data.account.name}
              </h1>
            </div>
            <p className="font-mono text-xs text-muted-foreground">
              ID: {data.account.id}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => void handleSave(14)}
            disabled={saving}
          >
            <CalendarPlus className="mr-1.5 h-4 w-4" />
            +14d Trial
          </Button>
          <Button size="sm" onClick={() => void handleSave()} disabled={saving}>
            <Save className="mr-1.5 h-4 w-4" />
            Save Changes
          </Button>
        </div>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-xl border border-border bg-card p-4">
          <p className="text-xs text-muted-foreground">Contacts</p>
          <p className="mt-1 font-mono text-2xl font-bold">{data.counts.contacts.toLocaleString()}</p>
        </div>
        <div className="rounded-xl border border-border bg-card p-4">
          <p className="text-xs text-muted-foreground">Messages</p>
          <p className="mt-1 font-mono text-2xl font-bold">{data.counts.messages.toLocaleString()}</p>
        </div>
        <div className="rounded-xl border border-border bg-card p-4">
          <p className="text-xs text-muted-foreground">Pipeline Deals</p>
          <p className="mt-1 font-mono text-2xl font-bold">{data.counts.deals.toLocaleString()}</p>
        </div>
        <div className="rounded-xl border border-border bg-card p-4">
          <p className="text-xs text-muted-foreground">Team Members</p>
          <p className="mt-1 font-mono text-2xl font-bold">{data.members.length}</p>
        </div>
      </div>

      {/* Controls + Infrastructure */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-4 rounded-xl border border-border bg-card p-5">
          <h2 className="text-sm font-semibold text-foreground">
            Account & Subscription Control
          </h2>
          <div className="space-y-3">
            <div>
              <Label className="text-xs">Company Name</Label>
              <Input value={name} onChange={(e) => setName(e.target.value)} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label className="text-xs">Plan</Label>
                <Select value={planId} onValueChange={(v) => v && setPlanId(v)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="starter">Starter</SelectItem>
                    <SelectItem value="growth">Growth</SelectItem>
                    <SelectItem value="pro">Pro</SelectItem>
                    <SelectItem value="enterprise">Enterprise</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label className="text-xs">Status</Label>
                <Select value={status} onValueChange={(v) => v && setStatus(v)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="trialing">Trialing</SelectItem>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="suspended">Suspended</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-4 rounded-xl border border-border bg-card p-5">
          <h2 className="text-sm font-semibold text-foreground">
            WhatsApp & AI Infrastructure
          </h2>
          <div className="space-y-3 text-xs">
            <div className="flex items-center justify-between rounded-lg border border-border p-3">
              <span className="flex items-center gap-2 font-medium">
                <Smartphone className="h-4 w-4 text-primary" />
                WhatsApp Cloud API
              </span>
              <Badge variant={data.whatsapp?.is_connected ? 'default' : 'secondary'}>
                {data.whatsapp?.is_connected ? 'Connected' : 'Not Connected'}
              </Badge>
            </div>
            {data.whatsapp?.phone_number_id && (
              <p className="font-mono text-muted-foreground">
                Phone ID: {data.whatsapp.phone_number_id} · WABA: {data.whatsapp.waba_id ?? '—'}
              </p>
            )}
            <div className="flex items-center justify-between rounded-lg border border-border p-3">
              <span className="flex items-center gap-2 font-medium">
                <Bot className="h-4 w-4 text-primary" />
                AI Agent Config
              </span>
              <Badge variant={data.ai?.is_active ? 'default' : 'secondary'}>
                {data.ai
                  ? `${data.ai.provider} (${data.ai.model})`
                  : 'Using Platform Default'}
              </Badge>
            </div>
          </div>
        </div>
      </div>

      {/* Team Members, Broadcasts, Flows */}
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="rounded-xl border border-border bg-card p-5">
          <h2 className="flex items-center gap-2 text-sm font-semibold text-foreground">
            <Users className="h-4 w-4 text-primary" />
            Team Members ({data.members.length})
          </h2>
          <div className="mt-3 divide-y divide-border text-xs">
            {data.members.map((m) => (
              <div key={m.user_id} className="flex items-center justify-between py-2">
                <div className="min-w-0">
                  <p className="truncate font-medium text-foreground">{m.full_name || 'User'}</p>
                  <p className="truncate text-muted-foreground">{m.email}</p>
                </div>
                <Badge variant="outline" className="text-[10px] uppercase">
                  {m.role ?? 'member'}
                </Badge>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-border bg-card p-5">
          <h2 className="flex items-center gap-2 text-sm font-semibold text-foreground">
            <Radio className="h-4 w-4 text-primary" />
            Recent Broadcasts ({data.broadcasts.length})
          </h2>
          <div className="mt-3 divide-y divide-border text-xs">
            {data.broadcasts.length === 0 ? (
              <p className="py-4 text-muted-foreground">No broadcasts yet.</p>
            ) : (
              data.broadcasts.map((b) => (
                <div key={b.id} className="flex items-center justify-between py-2">
                  <span className="truncate font-medium text-foreground">{b.name}</span>
                  <span className="font-mono text-muted-foreground">
                    {b.sent_count} sent
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="rounded-xl border border-border bg-card p-5">
          <h2 className="flex items-center gap-2 text-sm font-semibold text-foreground">
            <Workflow className="h-4 w-4 text-primary" />
            Chatbot Flows ({data.flows.length})
          </h2>
          <div className="mt-3 divide-y divide-border text-xs">
            {data.flows.length === 0 ? (
              <p className="py-4 text-muted-foreground">No flows yet.</p>
            ) : (
              data.flows.map((f) => (
                <div key={f.id} className="flex items-center justify-between py-2">
                  <span className="truncate font-medium text-foreground">{f.name}</span>
                  <Badge variant="secondary" className="text-[10px]">
                    {f.status} ({f.execution_count})
                  </Badge>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
