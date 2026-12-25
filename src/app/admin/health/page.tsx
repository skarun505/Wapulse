'use client';

import { useEffect, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  Loader2,
  RefreshCw,
  ShieldCheck,
} from 'lucide-react';
import { Button } from '@/components/ui/button';

interface AuditRow {
  id: string;
  action: string;
  target_type: string | null;
  target_id: string | null;
  created_at: string;
}

interface DeadLetterRow {
  id: string;
  provider: string;
  event_type: string;
  error_message: string;
  status: string;
  created_at: string;
}

export default function AdminHealthPage() {
  const [health, setHealth] = useState<{
    status?: string;
    version?: string;
    checks?: Record<string, string>;
  } | null>(null);
  const [auditLogs, setAuditLogs] = useState<AuditRow[]>([]);
  const [deadLetters, setDeadLetters] = useState<DeadLetterRow[]>([]);
  const [loading, setLoading] = useState(true);

  const check = async () => {
    setLoading(true);
    try {
      const [hRes, aRes] = await Promise.all([
        fetch('/api/health'),
        fetch('/api/admin/audit'),
      ]);
      setHealth(await hRes.json());
      if (aRes.ok) {
        const aJson = (await aRes.json()) as {
          audit_logs?: AuditRow[];
          dead_letters?: DeadLetterRow[];
        };
        setAuditLogs(aJson.audit_logs ?? []);
        setDeadLetters(aJson.dead_letters ?? []);
      }
    } finally {
      setLoading(false);
    }
  };

  const updateDlq = async (id: string, status: 'retried' | 'resolved') => {
    const res = await fetch('/api/admin/audit', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, status }),
    });
    if (res.ok) void check();
  };

  useEffect(() => {
    void check();
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            System Health & Reliability
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Runtime connectivity, audit logs, and webhook dead-letter queue.
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={() => void check()} disabled={loading}>
          <RefreshCw className={`mr-1.5 h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </Button>
      </div>

      {loading && !health ? (
        <div className="flex h-40 items-center justify-center rounded-xl border border-border bg-card">
          <Loader2 className="h-5 w-5 animate-spin text-primary" />
        </div>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="rounded-xl border border-border bg-card p-5">
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>API Status</span>
                <Activity className="h-4 w-4 text-primary" />
              </div>
              <p className="mt-2 flex items-center gap-2 text-lg font-bold text-foreground">
                <CheckCircle2 className="h-5 w-5 text-emerald-500" />
                {health?.status?.toUpperCase() ?? 'UNKNOWN'}
              </p>
            </div>
            <div className="rounded-xl border border-border bg-card p-5">
              <p className="text-xs text-muted-foreground">Database</p>
              <p className="mt-2 flex items-center gap-2 text-lg font-bold text-foreground">
                <CheckCircle2 className="h-5 w-5 text-emerald-500" />
                {health?.checks?.database?.toUpperCase() ?? 'UNKNOWN'}
              </p>
            </div>
            <div className="rounded-xl border border-border bg-card p-5">
              <p className="text-xs text-muted-foreground">App Version</p>
              <p className="mt-2 font-mono text-lg font-bold text-foreground">
                v{health?.version ?? '0.8.0'}
              </p>
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <div className="rounded-xl border border-border bg-card p-5">
              <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-foreground">
                <ShieldCheck className="h-4 w-4 text-primary" />
                Recent Audit Logs ({auditLogs.length})
              </div>
              {auditLogs.length === 0 ? (
                <p className="text-xs text-muted-foreground">
                  No audit events recorded yet. Events populate after migration 073 is applied.
                </p>
              ) : (
                <div className="max-h-72 space-y-2 overflow-y-auto">
                  {auditLogs.map((log) => (
                    <div
                      key={log.id}
                      className="flex items-center justify-between rounded-lg border border-border/60 px-3 py-2 text-xs"
                    >
                      <div>
                        <span className="font-mono font-medium text-foreground">{log.action}</span>
                        {log.target_type && (
                          <span className="ml-2 text-muted-foreground">
                            {log.target_type}:{log.target_id ?? ''}
                          </span>
                        )}
                      </div>
                      <span className="text-muted-foreground">
                        {new Date(log.created_at).toLocaleString()}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="rounded-xl border border-border bg-card p-5">
              <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-foreground">
                <AlertTriangle className="h-4 w-4 text-amber-500" />
                Webhook Dead-Letter Queue ({deadLetters.length})
              </div>
              {deadLetters.length === 0 ? (
                <p className="text-xs text-muted-foreground">
                  Queue is clear — zero failed webhooks waiting for retry.
                </p>
              ) : (
                <div className="max-h-72 space-y-2 overflow-y-auto">
                  {deadLetters.map((dl) => (
                    <div
                      key={dl.id}
                      className="rounded-lg border border-amber-500/30 bg-amber-500/5 px-3 py-2 text-xs"
                    >
                      <div className="flex items-center justify-between font-medium text-foreground">
                        <span>
                          {dl.provider} · {dl.event_type}
                        </span>
                        <span className="uppercase text-amber-600">{dl.status}</span>
                      </div>
                      <p className="mt-1 text-muted-foreground">{dl.error_message}</p>
                      <div className="mt-2 flex gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          className="h-6 px-2 text-[10px]"
                          onClick={() => void updateDlq(dl.id, 'retried')}
                        >
                          Mark Retried
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          className="h-6 px-2 text-[10px]"
                          onClick={() => void updateDlq(dl.id, 'resolved')}
                        >
                          Resolve
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
