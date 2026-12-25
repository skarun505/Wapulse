'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Bot,
  Building2,
  Inbox,
  Loader2,
  MessageSquare,
  Radio,
  Smartphone,
  Users,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

interface OverviewData {
  stats: {
    totalAccounts: number;
    totalUsers: number;
    totalContacts: number;
    totalMessages: number;
    totalBroadcasts: number;
    connectedWabas: number;
    newDemoLeads: number;
  };
  platformAi: {
    configured: boolean;
    provider: string | null;
    model: string | null;
  };
  recentAccounts: Array<{ id: string; name: string; created_at: string }>;
}

export default function AdminOverviewPage() {
  const [data, setData] = useState<OverviewData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/admin/overview')
      .then((r) => r.json())
      .then((d) => setData(d))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-primary" />
      </div>
    );
  }

  const s = data?.stats;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            Platform Overview
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Global metrics across all customer workspaces on WaPulse.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link href="/admin/billing">
            <Button variant="outline" size="sm">Billing &amp; MRR</Button>
          </Link>
          <Link href="/admin/analytics">
            <Button variant="outline" size="sm">Analytics</Button>
          </Link>
          <Link href="/admin/workspaces">
            <Button size="sm">Manage Workspaces</Button>
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {[
          { label: 'Companies', value: s?.totalAccounts ?? 0, icon: Building2 },
          { label: 'Total Users', value: s?.totalUsers ?? 0, icon: Users },
          { label: 'Connected WABAs', value: s?.connectedWabas ?? 0, icon: Smartphone },
          { label: 'Messages', value: s?.totalMessages ?? 0, icon: MessageSquare },
          { label: 'Broadcasts', value: s?.totalBroadcasts ?? 0, icon: Radio },
          { label: 'New Demo Leads', value: s?.newDemoLeads ?? 0, icon: Inbox },
        ].map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div key={kpi.label} className="rounded-xl border border-border bg-card p-4">
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>{kpi.label}</span>
                <Icon className="h-4 w-4 text-primary" />
              </div>
              <p className="mt-2 font-mono text-2xl font-bold text-foreground">
                {kpi.value.toLocaleString()}
              </p>
            </div>
          );
        })}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Platform AI Status */}
        <div className="rounded-xl border border-border bg-card p-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Bot className="h-5 w-5 text-primary" />
              <h2 className="text-sm font-semibold text-foreground">
                Managed AI Engine
              </h2>
            </div>
            <Badge variant={data?.platformAi.configured ? 'default' : 'secondary'}>
              {data?.platformAi.configured ? 'Active' : 'Not Set'}
            </Badge>
          </div>
          <p className="mt-2 text-xs text-muted-foreground">
            {data?.platformAi.configured
              ? `Serving all customer workspaces via ${data.platformAi.provider} (${data.platformAi.model}) — zero customer API key required.`
              : 'Add PLATFORM_AI_API_KEY in .env.local so customers can use AI Replies without entering their own keys.'}
          </p>
          <div className="mt-4">
            <Link href="/admin/ai">
              <Button variant="outline" size="sm">
                Configure Platform AI
              </Button>
            </Link>
          </div>
        </div>

        {/* Recent Companies */}
        <div className="rounded-xl border border-border bg-card p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-foreground">
              Recent Workspaces
            </h2>
            <Link href="/admin/workspaces" className="text-xs text-primary hover:underline">
              View all
            </Link>
          </div>
          <div className="mt-3 divide-y divide-border">
            {(data?.recentAccounts ?? []).map((acc) => (
              <div key={acc.id} className="flex items-center justify-between py-2.5 text-sm">
                <Link href={`/admin/workspaces/${acc.id}`} className="font-medium text-foreground hover:text-primary hover:underline">
                  {acc.name}
                </Link>
                <span className="font-mono text-xs text-muted-foreground">
                  {new Date(acc.created_at).toLocaleDateString()}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
