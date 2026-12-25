'use client';

import { useState } from 'react';
import {
  Bot,
  CheckCheck,
  Clock,
  MessageSquare,
  Radio,
  Sparkles,
  StickyNote,
  Workflow,
} from 'lucide-react';
import { cn } from '@/lib/utils';

type TabId = 'inbox' | 'campaigns' | 'flows' | 'ai';

const TABS: Array<{ id: TabId; label: string; icon: typeof MessageSquare }> = [
  { id: 'inbox', label: 'Team Inbox 2.0', icon: MessageSquare },
  { id: 'campaigns', label: 'Broadcast Funnel', icon: Radio },
  { id: 'flows', label: 'Flow Simulator', icon: Workflow },
  { id: 'ai', label: 'Managed AI', icon: Bot },
];

export function HeroPreview() {
  const [tab, setTab] = useState<TabId>('inbox');

  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-2xl shadow-emerald-500/5">
      {/* Window chrome + interactive tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border bg-muted/40 px-4 py-2.5">
        <div className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-red-400/80" />
          <span className="h-2.5 w-2.5 rounded-full bg-amber-400/80" />
          <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/80" />
        </div>
        <div className="flex flex-wrap items-center gap-1">
          {TABS.map((t) => {
            const Icon = t.icon;
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={cn(
                  'inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium transition-colors',
                  active
                    ? 'bg-primary text-primary-foreground shadow-xs'
                    : 'text-muted-foreground hover:bg-muted hover:text-foreground',
                )}
              >
                <Icon className="h-3.5 w-3.5" />
                {t.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Preview body */}
      <div className="p-5 sm:p-6">
        {tab === 'inbox' && (
          <div className="grid gap-4 md:grid-cols-5">
            <div className="space-y-2 md:col-span-2">
              {[
                { name: 'Ananya Sharma', msg: 'Yes, send the payment link!', window: '18h left', active: true },
                { name: 'Rahul Verma', msg: 'Can I book a demo for tomorrow?', window: '1h left', warn: true },
                { name: 'Priya Nair', msg: 'Order #4821 delivered', window: '24h expired', expired: true },
              ].map((c) => (
                <div
                  key={c.name}
                  className={cn(
                    'rounded-xl border p-3 text-left',
                    c.active ? 'border-primary/40 bg-primary/5' : 'border-border bg-background',
                  )}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-foreground">{c.name}</span>
                    <span
                      className={cn(
                        'inline-flex items-center gap-1 rounded px-1.5 py-0.5 font-mono text-[10px]',
                        c.expired
                          ? 'bg-red-500/10 text-red-500'
                          : c.warn
                            ? 'bg-amber-500/15 text-amber-600 dark:text-amber-400'
                            : 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400',
                      )}
                    >
                      <Clock className="h-2.5 w-2.5" />
                      {c.window}
                    </span>
                  </div>
                  <p className="mt-1 truncate text-[11px] text-muted-foreground">{c.msg}</p>
                </div>
              ))}
            </div>

            <div className="flex flex-col justify-between rounded-xl border border-border bg-background p-4 md:col-span-3">
              <div className="space-y-2.5">
                <div className="max-w-[80%] rounded-xl rounded-tl-sm border border-border bg-card px-3 py-2 text-xs text-foreground">
                  Hi! Do you have the Pro plan available with annual billing?
                </div>
                <div className="ml-auto max-w-[80%] rounded-xl rounded-tr-sm bg-primary px-3 py-2 text-xs text-primary-foreground">
                  Yes! Annual billing saves 20% and includes Managed AI + Flow Builder.
                  <CheckCheck className="ml-1 inline h-3 w-3 opacity-80" />
                </div>
                <div className="flex items-center gap-2 rounded-lg border border-amber-500/40 bg-amber-500/10 px-3 py-2 text-[11px] text-amber-700 dark:text-amber-300">
                  <StickyNote className="h-3.5 w-3.5 shrink-0" />
                  Internal Note: High-intent lead from Meta CTWA Ad — assign to Sales.
                </div>
              </div>
              <div className="mt-4 flex items-center justify-between border-t border-border pt-3 text-[11px] text-muted-foreground">
                <span>Smart Triage: All · Unread · Waiting · Expiring</span>
                <span className="font-semibold text-primary">24h Window Active</span>
              </div>
            </div>
          </div>
        )}

        {tab === 'campaigns' && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {[
                { label: 'Targeted', val: '12,400', pct: '100%' },
                { label: 'Delivered', val: '12,180', pct: '98.2%' },
                { label: 'Read', val: '10,490', pct: '86.1%' },
                { label: 'Replied', val: '2,340', pct: '18.9%' },
              ].map((s) => (
                <div key={s.label} className="rounded-xl border border-border bg-background p-3">
                  <p className="text-[11px] text-muted-foreground">{s.label}</p>
                  <p className="mt-1 font-mono text-lg font-bold text-foreground">{s.val}</p>
                  <p className="font-mono text-[11px] text-primary">{s.pct}</p>
                </div>
              ))}
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-xs">
              <span className="font-medium text-emerald-700 dark:text-emerald-300">
                1-Click Retargeting Ready: 1,690 delivered-but-unread contacts
              </span>
              <span className="rounded-md bg-primary px-2.5 py-1 font-semibold text-primary-foreground">
                Retarget Unread
              </span>
            </div>
          </div>
        )}

        {tab === 'flows' && (
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2.5 rounded-xl border border-border bg-background p-4">
              <p className="text-xs font-semibold text-foreground">Visual Flow Nodes</p>
              <div className="space-y-2 text-xs">
                <div className="rounded-lg border border-primary/40 bg-primary/10 px-3 py-2 font-medium text-primary">
                  1. Trigger: Inbound Keyword &ldquo;Pricing&rdquo;
                </div>
                <div className="rounded-lg border border-border bg-card px-3 py-2 text-foreground">
                  2. Interactive Buttons: Starter / Growth / Pro
                </div>
                <div className="rounded-lg border border-border bg-card px-3 py-2 text-foreground">
                  3. Capture Input → Save to Contact & Deal
                </div>
              </div>
            </div>
            <div className="space-y-2 rounded-xl border border-border bg-background p-4">
              <p className="text-xs font-semibold text-foreground">Live Flow Simulator</p>
              <div className="rounded-xl border border-border bg-card p-3 text-xs text-foreground">
                Hi! Which WaPulse plan fits your team best?
              </div>
              <div className="flex flex-wrap gap-1.5">
                {['Growth Plan', 'Pro Plan', 'Talk to Sales'].map((btn) => (
                  <span
                    key={btn}
                    className="rounded-lg border border-primary/40 bg-primary/5 px-2.5 py-1 text-[11px] font-medium text-primary"
                  >
                    {btn}
                  </span>
                ))}
              </div>
            </div>
          </div>
        )}

        {tab === 'ai' && (
          <div className="space-y-3 rounded-xl border border-border bg-background p-4">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                <Sparkles className="h-4 w-4" />
                WaPulse Managed AI Active — Zero Customer API Key Required
              </span>
              <span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-[11px] font-medium text-primary">
                KB + Auto-Reply
              </span>
            </div>
            <p className="text-xs leading-relaxed text-muted-foreground">
              Upload your FAQs, product docs, or CSV catalogs once. WaPulse AI drafts instant replies for agents, handles tier-1 support 24/7, and hands off complex leads seamlessly to your sales team.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
