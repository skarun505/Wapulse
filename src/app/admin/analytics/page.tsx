'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  BarChart3,
  DollarSign,
  Loader2,
  MessageSquare,
  Radio,
  TrendingUp,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

interface AnalyticsData {
  days: number;
  messageSeries: Array<{ date: string; inbound: number; outbound: number }>;
  totals: {
    inbound: number;
    outbound: number;
    broadcastSent: number;
    broadcastDelivered: number;
    broadcastRead: number;
    broadcastReplied: number;
    broadcastFailed: number;
    estimatedMrrCents: number;
    activeCount: number;
    trialingCount: number;
    suspendedCount: number;
  };
  planDistribution: Array<{ plan: string; count: number }>;
  topWorkspaces: Array<{
    id: string;
    name: string;
    plan: string;
    status: string;
    messages: number;
    contacts: number;
    flows: number;
  }>;
}

export default function AdminAnalyticsPage() {
  const [days, setDays] = useState<7 | 30 | 90>(30);
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    fetch(`/api/admin/analytics?days=${days}`)
      .then((r) => r.json())
      .then((d) => {
        if (!cancelled) setData(d);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [days]);

  const t = data?.totals;
  const deliveryRate =
    t && t.broadcastSent > 0
      ? Math.round((t.broadcastDelivered / t.broadcastSent) * 100)
      : 0;
  const readRate =
    t && t.broadcastDelivered > 0
      ? Math.round((t.broadcastRead / t.broadcastDelivered) * 100)
      : 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <BarChart3 className="h-5 w-5 text-primary" />
            <h1 className="text-2xl font-bold tracking-tight text-foreground">
              Platform Analytics
            </h1>
          </div>
          <p className="mt-1 text-sm text-muted-foreground">
            Cross-tenant messaging volume, broadcast delivery, MRR, and workspace usage.
          </p>
        </div>

        <div className="inline-flex rounded-lg border border-border bg-muted p-0.5">
          {([7, 30, 90] as const).map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => {
                setLoading(true);
                setDays(d);
              }}
              className={`rounded-md px-3 py-1 text-xs font-medium transition-colors ${
                days === d
                  ? 'bg-background text-foreground shadow-xs'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              {d}D
            </button>
          ))}
        </div>
      </div>

      {loading && !data ? (
        <div className="flex h-64 items-center justify-center rounded-xl border border-border bg-card">
          <Loader2 className="h-6 w-6 animate-spin text-primary" />
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <div className="rounded-xl border border-border bg-card p-4">
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>Estimated MRR</span>
                <DollarSign className="h-4 w-4 text-emerald-500" />
              </div>
              <p className="mt-2 font-mono text-2xl font-bold text-foreground">
                ${Math.round((t?.estimatedMrrCents ?? 0) / 100).toLocaleString()}
              </p>
              <p className="mt-1 text-[11px] text-muted-foreground">
                {t?.activeCount ?? 0} active · {t?.trialingCount ?? 0} trialing
              </p>
            </div>

            <div className="rounded-xl border border-border bg-card p-4">
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>{days}D Message Volume</span>
                <MessageSquare className="h-4 w-4 text-primary" />
              </div>
              <p className="mt-2 font-mono text-2xl font-bold text-foreground">
                {((t?.inbound ?? 0) + (t?.outbound ?? 0)).toLocaleString()}
              </p>
              <p className="mt-1 text-[11px] text-muted-foreground">
                {(t?.inbound ?? 0).toLocaleString()} in · {(t?.outbound ?? 0).toLocaleString()} out
              </p>
            </div>

            <div className="rounded-xl border border-border bg-card p-4">
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>Broadcast Delivery</span>
                <Radio className="h-4 w-4 text-primary" />
              </div>
              <p className="mt-2 font-mono text-2xl font-bold text-emerald-600 dark:text-emerald-400">
                {deliveryRate}%
              </p>
              <p className="mt-1 text-[11px] text-muted-foreground">
                {(t?.broadcastSent ?? 0).toLocaleString()} total sent
              </p>
            </div>

            <div className="rounded-xl border border-border bg-card p-4">
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>Broadcast Read Rate</span>
                <TrendingUp className="h-4 w-4 text-primary" />
              </div>
              <p className="mt-2 font-mono text-2xl font-bold text-primary">
                {readRate}%
              </p>
              <p className="mt-1 text-[11px] text-muted-foreground">
                {(t?.broadcastReplied ?? 0).toLocaleString()} replies
              </p>
            </div>
          </div>

          {/* Charts */}
          <div className="grid gap-6 lg:grid-cols-3">
            <div className="rounded-xl border border-border bg-card p-5 lg:col-span-2">
              <h2 className="text-sm font-semibold text-foreground">
                Platform Message Traffic ({days} Days)
              </h2>
              <div className="mt-4 h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={data?.messageSeries ?? []}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                    <XAxis
                      dataKey="date"
                      tick={{ fontSize: 11, fill: 'var(--muted-foreground)' }}
                      tickFormatter={(v: string) => v.slice(5)}
                    />
                    <YAxis tick={{ fontSize: 11, fill: 'var(--muted-foreground)' }} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'var(--popover)',
                        borderColor: 'var(--border)',
                        borderRadius: '8px',
                        fontSize: '12px',
                      }}
                    />
                    <Area
                      type="monotone"
                      dataKey="outbound"
                      name="Outbound"
                      stroke="#10b981"
                      fill="#10b981"
                      fillOpacity={0.18}
                    />
                    <Area
                      type="monotone"
                      dataKey="inbound"
                      name="Inbound"
                      stroke="#6366f1"
                      fill="#6366f1"
                      fillOpacity={0.15}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="rounded-xl border border-border bg-card p-5">
              <h2 className="text-sm font-semibold text-foreground">
                Workspaces by Plan
              </h2>
              <div className="mt-4 h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data?.planDistribution ?? []}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                    <XAxis
                      dataKey="plan"
                      tick={{ fontSize: 11, fill: 'var(--muted-foreground)' }}
                    />
                    <YAxis
                      allowDecimals={false}
                      tick={{ fontSize: 11, fill: 'var(--muted-foreground)' }}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'var(--popover)',
                        borderColor: 'var(--border)',
                        borderRadius: '8px',
                        fontSize: '12px',
                      }}
                    />
                    <Bar dataKey="count" name="Companies" fill="#10b981" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Top Workspaces Usage Leaderboard */}
          <div className="rounded-xl border border-border bg-card p-5">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-foreground">
                Workspace Usage Leaderboard
              </h2>
              <Link href="/admin/workspaces">
                <Button variant="outline" size="sm">
                  All Workspaces
                </Button>
              </Link>
            </div>
            <div className="mt-3 divide-y divide-border">
              {(data?.topWorkspaces ?? []).map((w) => (
                <div
                  key={w.id}
                  className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm"
                >
                  <div className="flex items-center gap-3">
                    <Link
                      href={`/admin/workspaces/${w.id}`}
                      className="font-semibold text-foreground hover:text-primary hover:underline"
                    >
                      {w.name}
                    </Link>
                    <Badge variant="secondary" className="text-[10px] uppercase">
                      {w.plan}
                    </Badge>
                    <Badge
                      variant={w.status === 'suspended' ? 'destructive' : 'outline'}
                      className="text-[10px] uppercase"
                    >
                      {w.status}
                    </Badge>
                  </div>
                  <div className="flex items-center gap-5 font-mono text-xs text-muted-foreground">
                    <span>{w.messages.toLocaleString()} msgs</span>
                    <span>{w.contacts.toLocaleString()} contacts</span>
                    <span>{w.flows} flows</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
