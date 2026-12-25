'use client';

import { useEffect, useState } from 'react';
import { Bot, CheckCircle2, AlertTriangle, Loader2 } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

export default function AdminAiPage() {
  const [info, setInfo] = useState<{
    configured: boolean;
    provider: string | null;
    model: string | null;
  } | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/admin/overview')
      .then((r) => r.json())
      .then((d) => setInfo(d.platformAi ?? null))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">
          Platform Managed AI
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Global AI engine powering all customer workspaces without requiring customer API keys.
        </p>
      </div>

      {loading ? (
        <div className="flex h-40 items-center justify-center rounded-xl border border-border bg-card">
          <Loader2 className="h-5 w-5 animate-spin text-primary" />
        </div>
      ) : (
        <div className="rounded-xl border border-border bg-card p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <Bot className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-sm font-semibold text-foreground">
                  Platform AI Status
                </h2>
                <p className="text-xs text-muted-foreground">
                  Configured via environment variables on the server
                </p>
              </div>
            </div>
            <Badge variant={info?.configured ? 'default' : 'secondary'}>
              {info?.configured ? 'Active' : 'Not Configured'}
            </Badge>
          </div>

          {info?.configured ? (
            <div className="flex items-center gap-2 rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs text-emerald-700 dark:text-emerald-300">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>
                Running on <strong>{info.provider}</strong> ({info.model}). All customer workspaces can use AI Replies, Auto-Reply, and Knowledge Base out of the box.
              </span>
            </div>
          ) : (
            <div className="flex items-start gap-2 rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-700 dark:text-amber-300">
              <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold">Managed AI key not set yet</p>
                <p className="mt-1">
                  Set <code className="font-mono">PLATFORM_AI_API_KEY</code>, <code className="font-mono">PLATFORM_AI_PROVIDER</code>, and <code className="font-mono">PLATFORM_AI_MODEL</code> in <code className="font-mono">.env.local</code> and restart the server.
                </p>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
