'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Download,
  Loader2,
  Plus,
  Receipt,
  RefreshCw,
  TrendingUp,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { toast } from 'sonner';

interface InvoiceRow {
  id: string;
  account_id: string;
  account_name: string;
  provider: string;
  plan_id: string | null;
  billing_cycle: string;
  currency: string;
  amount_cents: number;
  status: string;
  created_at: string;
}

interface BillingData {
  metrics: {
    mrr_usd_cents: number;
    arr_usd_cents: number;
    active_subscriptions: number;
    trialing_subscriptions: number;
    suspended_subscriptions: number;
    total_subscriptions: number;
    by_plan: Record<string, number>;
  };
  invoices: InvoiceRow[];
  accounts: Array<{ id: string; name: string }>;
  plans: Array<{ id: string; name: string }>;
}

export default function AdminBillingPage() {
  const [data, setData] = useState<BillingData | null>(null);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [accountId, setAccountId] = useState('');
  const [planId, setPlanId] = useState('growth');
  const [currency, setCurrency] = useState<'INR' | 'USD'>('INR');
  const [amount, setAmount] = useState('1510');
  const [saving, setSaving] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/billing');
      if (!res.ok) throw new Error('Failed to load billing data');
      const json = (await res.json()) as BillingData;
      setData(json);
      if (!accountId && json.accounts.length > 0) {
        setAccountId(json.accounts[0].id);
      }
    } catch {
      toast.error('Could not load billing metrics');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const filtered = useMemo(() => {
    const list = data?.invoices ?? [];
    return statusFilter === 'all' ? list : list.filter((i) => i.status === statusFilter);
  }, [data, statusFilter]);

  const exportCsv = () => {
    const rows = [
      ['Invoice ID', 'Workspace', 'Provider', 'Plan', 'Cycle', 'Currency', 'Amount', 'Status', 'Created'],
      ...filtered.map((i) => [
        i.id,
        i.account_name,
        i.provider,
        i.plan_id ?? '',
        i.billing_cycle,
        i.currency,
        (i.amount_cents / 100).toFixed(2),
        i.status,
        i.created_at,
      ]),
    ];
    const csv = rows.map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `wapulse-invoices-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const recordPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!accountId) return;
    setSaving(true);
    try {
      const res = await fetch('/api/admin/billing', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          account_id: accountId,
          plan_id: planId,
          currency,
          amount_cents: Math.round(Number(amount) * 100),
          billing_cycle: 'monthly',
          activate_plan: true,
        }),
      });
      if (!res.ok) {
        const err = (await res.json().catch(() => ({}))) as { error?: string };
        toast.error(err.error ?? 'Failed to record payment');
        return;
      }
      toast.success('Manual payment recorded & workspace activated');
      void load();
    } finally {
      setSaving(false);
    }
  };

  if (loading && !data) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-primary" />
      </div>
    );
  }

  const m = data?.metrics;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            Billing, MRR &amp; Invoices
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Track live recurring revenue, export GST/accounting invoices, and record offline payments.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={exportCsv}>
            <Download className="mr-1.5 h-3.5 w-3.5" />
            Export CSV
          </Button>
          <Button variant="outline" size="sm" onClick={() => void load()} disabled={loading}>
            <RefreshCw className={`mr-1.5 h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-xl border border-border bg-card p-5">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>Active MRR</span>
            <TrendingUp className="h-4 w-4 text-primary" />
          </div>
          <p className="mt-2 font-mono text-2xl font-bold text-foreground">
            ${((m?.mrr_usd_cents ?? 0) / 100).toLocaleString()}
          </p>
        </div>
        <div className="rounded-xl border border-border bg-card p-5">
          <p className="text-xs text-muted-foreground">Projected ARR</p>
          <p className="mt-2 font-mono text-2xl font-bold text-foreground">
            ${((m?.arr_usd_cents ?? 0) / 100).toLocaleString()}
          </p>
        </div>
        <div className="rounded-xl border border-border bg-card p-5">
          <p className="text-xs text-muted-foreground">Active / Trialing</p>
          <p className="mt-2 font-mono text-2xl font-bold text-foreground">
            {m?.active_subscriptions ?? 0} / {m?.trialing_subscriptions ?? 0}
          </p>
        </div>
        <div className="rounded-xl border border-border bg-card p-5">
          <p className="text-xs text-muted-foreground">Suspended</p>
          <p className="mt-2 font-mono text-2xl font-bold text-amber-500">
            {m?.suspended_subscriptions ?? 0}
          </p>
        </div>
      </div>

      {/* Record Manual / Offline Payment */}
      <form
        onSubmit={recordPayment}
        className="rounded-xl border border-border bg-card p-5 space-y-4"
      >
        <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
          <CheckCircle2 className="h-4 w-4 text-primary" />
          Record Offline / Bank / UPI Payment &amp; Activate Plan
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <select
            value={accountId}
            onChange={(e) => setAccountId(e.target.value)}
            className="h-9 rounded-md border border-border bg-background px-3 text-xs text-foreground"
            required
          >
            {(data?.accounts ?? []).map((a) => (
              <option key={a.id} value={a.id}>{a.name}</option>
            ))}
          </select>
          <select
            value={planId}
            onChange={(e) => setPlanId(e.target.value)}
            className="h-9 rounded-md border border-border bg-background px-3 text-xs text-foreground"
          >
            {(data?.plans ?? []).map((p) => (
              <option key={p.id} value={p.id}>{p.name}</option>
            ))}
          </select>
          <select
            value={currency}
            onChange={(e) => setCurrency(e.target.value as 'INR' | 'USD')}
            className="h-9 rounded-md border border-border bg-background px-3 text-xs text-foreground"
          >
            <option value="INR">INR (₹)</option>
            <option value="USD">USD ($)</option>
          </select>
          <Input
            type="number"
            min="0"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="Amount"
            className="h-9 text-xs"
            required
          />
          <Button type="submit" size="sm" disabled={saving}>
            <Plus className="mr-1.5 h-3.5 w-3.5" />
            {saving ? 'Saving...' : 'Record & Activate'}
          </Button>
        </div>
      </form>

      {/* Invoices Table */}
      <div className="rounded-xl border border-border bg-card overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-5 py-3.5">
          <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
            <Receipt className="h-4 w-4 text-primary" />
            Invoices ({filtered.length})
          </div>
          <div className="flex gap-1.5">
            {['all', 'paid', 'pending', 'failed', 'refunded'].map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`rounded-md px-2.5 py-1 text-xs font-medium capitalize transition-colors ${
                  statusFilter === st
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-muted text-muted-foreground hover:text-foreground'
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        </div>
        {filtered.length === 0 ? (
          <p className="p-6 text-center text-xs text-muted-foreground">
            No invoices match the selected filter.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-border bg-muted/40 text-muted-foreground">
                <tr>
                  <th className="px-4 py-2.5">Workspace</th>
                  <th className="px-4 py-2.5">Plan</th>
                  <th className="px-4 py-2.5">Provider</th>
                  <th className="px-4 py-2.5">Amount</th>
                  <th className="px-4 py-2.5">Status</th>
                  <th className="px-4 py-2.5">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filtered.map((inv) => (
                  <tr key={inv.id} className="hover:bg-muted/20">
                    <td className="px-4 py-2.5 font-medium text-foreground">{inv.account_name}</td>
                    <td className="px-4 py-2.5 uppercase">{inv.plan_id ?? '—'}</td>
                    <td className="px-4 py-2.5 uppercase text-muted-foreground">{inv.provider}</td>
                    <td className="px-4 py-2.5 font-mono font-semibold">
                      {inv.currency} {(inv.amount_cents / 100).toFixed(2)}
                    </td>
                    <td className="px-4 py-2.5">
                      <Badge variant={inv.status === 'paid' ? 'default' : 'secondary'}>
                        {inv.status}
                      </Badge>
                    </td>
                    <td className="px-4 py-2.5 text-muted-foreground">
                      {new Date(inv.created_at).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
