'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';
import {
  Megaphone,
  TrendingUp,
  Users,
  ExternalLink,
  Loader2,
  MousePointerClick,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { PlanGate } from '@/components/auth/plan-gate';

interface AdContact {
  id: string;
  name: string | null;
  phone: string | null;
  referral_received_at: string | null;
  referral_source: {
    source_type?: string;
    source_id?: string;
    source_url?: string;
    headline?: string;
    body?: string;
    ctwa_clid?: string;
  } | null;
}

export default function CtwaAdsPage() {
  const [contacts, setContacts] = useState<AdContact[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const supabase = createClient();
    (async () => {
      try {
        const { data } = await supabase
          .from('contacts')
          .select('id, name, phone, referral_received_at, referral_source')
          .not('referral_source', 'is', null)
          .order('referral_received_at', { ascending: false })
          .limit(250);
        setContacts((data as AdContact[]) ?? []);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const campaigns = useMemo(() => {
    const map = new Map<
      string,
      {
        sourceId: string;
        headline: string;
        sourceType: string;
        sourceUrl?: string;
        leads: number;
        latestAt: string | null;
      }
    >();

    for (const c of contacts) {
      const ref = c.referral_source;
      if (!ref) continue;
      const key = ref.source_id || ref.headline || 'unknown';
      const existing = map.get(key);
      if (existing) {
        existing.leads += 1;
      } else {
        map.set(key, {
          sourceId: ref.source_id ?? '—',
          headline: ref.headline || 'Meta Ad Campaign',
          sourceType: ref.source_type ?? 'ad',
          sourceUrl: ref.source_url,
          leads: 1,
          latestAt: c.referral_received_at,
        });
      }
    }

    return Array.from(map.values()).sort((a, b) => b.leads - a.leads);
  }, [contacts]);

  const withClidCount = useMemo(
    () => contacts.filter((c) => Boolean(c.referral_source?.ctwa_clid)).length,
    [contacts],
  );

  return (
    <PlanGate
      feature="ads"
      requiredPlan="Pro"
      title="Unlock Click-to-WhatsApp Ads Attribution"
      description="Track Meta Ad IDs, headlines, and ctwa_clid conversions directly into your CRM pipeline on Pro & Enterprise plans."
    >
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Megaphone className="h-5 w-5 text-primary" />
            <h1 className="text-2xl font-bold tracking-tight text-foreground">
              Click-to-WhatsApp Ads
            </h1>
          </div>
          <p className="mt-1 text-sm text-muted-foreground">
            Track leads captured from Meta Click-to-WhatsApp ads via automatic webhook referral attribution.
          </p>
        </div>
        <Link href="/contacts">
          <Button variant="outline" size="sm">
            <Users className="mr-1.5 h-4 w-4" />
            View All Contacts
          </Button>
        </Link>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="rounded-xl border border-border bg-card p-4">
          <div className="flex items-center justify-between text-xs font-medium text-muted-foreground">
            <span>Ad-Attributed Leads</span>
            <Users className="h-4 w-4 text-primary" />
          </div>
          <p className="mt-2 font-mono text-2xl font-bold text-foreground">
            {contacts.length}
          </p>
        </div>
        <div className="rounded-xl border border-border bg-card p-4">
          <div className="flex items-center justify-between text-xs font-medium text-muted-foreground">
            <span>Active Ad Creatives</span>
            <TrendingUp className="h-4 w-4 text-emerald-500" />
          </div>
          <p className="mt-2 font-mono text-2xl font-bold text-foreground">
            {campaigns.length}
          </p>
        </div>
        <div className="rounded-xl border border-border bg-card p-4">
          <div className="flex items-center justify-between text-xs font-medium text-muted-foreground">
            <span>CTWA Click IDs Captured</span>
            <MousePointerClick className="h-4 w-4 text-primary" />
          </div>
          <p className="mt-2 font-mono text-2xl font-bold text-foreground">
            {withClidCount}
          </p>
        </div>
      </div>

      {loading ? (
        <div className="flex h-48 items-center justify-center rounded-xl border border-border bg-card">
          <Loader2 className="h-5 w-5 animate-spin text-primary" />
        </div>
      ) : contacts.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border bg-card p-10 text-center">
          <Megaphone className="mx-auto h-10 w-10 text-muted-foreground" />
          <h3 className="mt-3 text-sm font-semibold text-foreground">
            No Click-to-WhatsApp ad leads yet
          </h3>
          <p className="mx-auto mt-1 max-w-md text-xs text-muted-foreground">
            When prospects message your WhatsApp number from a Meta Click-to-WhatsApp ad, WaPulse automatically captures their ad ID, headline, and <code className="font-mono">ctwa_clid</code> here.
          </p>
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-2">
          {/* Ad Campaigns Breakdown */}
          <div className="rounded-xl border border-border bg-card p-4">
            <h2 className="text-sm font-semibold text-foreground">
              Performance by Ad
            </h2>
            <div className="mt-3 divide-y divide-border">
              {campaigns.map((ad) => (
                <div
                  key={`${ad.sourceId}-${ad.headline}`}
                  className="flex items-center justify-between gap-3 py-3"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-foreground">
                      {ad.headline}
                    </p>
                    <p className="mt-0.5 font-mono text-xs text-muted-foreground">
                      ID: {ad.sourceId} · {ad.sourceType}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <Badge variant="secondary" className="font-mono">
                      {ad.leads} {ad.leads === 1 ? 'lead' : 'leads'}
                    </Badge>
                    {ad.sourceUrl && (
                      <a
                        href={ad.sourceUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="text-muted-foreground hover:text-primary"
                        aria-label="Open ad URL"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Recent Attributed Leads */}
          <div className="rounded-xl border border-border bg-card p-4">
            <h2 className="text-sm font-semibold text-foreground">
              Recent Ad Leads
            </h2>
            <div className="mt-3 divide-y divide-border">
              {contacts.slice(0, 15).map((c) => (
                <div
                  key={c.id}
                  className="flex items-center justify-between gap-3 py-2.5"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-foreground">
                      {c.name || c.phone || 'Unknown'}
                    </p>
                    <p className="truncate text-xs text-muted-foreground">
                      {c.referral_source?.headline || c.referral_source?.source_id || 'Meta Ad'}
                    </p>
                  </div>
                  <span className="shrink-0 font-mono text-xs text-muted-foreground">
                    {c.referral_received_at
                      ? new Date(c.referral_received_at).toLocaleDateString()
                      : ''}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
    </PlanGate>
  );
}
