'use client';

import { useEffect, useState } from 'react';
import { Loader2, Save } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { toast } from 'sonner';

interface PlanRow {
  id: string;
  name: string;
  price_monthly_cents: number;
  price_annual_cents: number;
  max_agents: number;
  max_contacts: number;
  max_monthly_messages: number;
  ai_enabled: boolean;
  flows_enabled: boolean;
}

export default function AdminPlansPage() {
  const [plans, setPlans] = useState<PlanRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/admin/plans')
      .then((r) => r.json())
      .then((d) => setPlans(d.plans ?? []))
      .finally(() => setLoading(false));
  }, []);

  const updatePlanField = <K extends keyof PlanRow>(
    id: string,
    key: K,
    value: PlanRow[K],
  ) => {
    setPlans((prev) =>
      prev.map((p) => (p.id === id ? { ...p, [key]: value } : p)),
    );
  };

  const savePlan = async (plan: PlanRow) => {
    setSavingId(plan.id);
    try {
      const res = await fetch('/api/admin/plans', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(plan),
      });
      if (res.ok) toast.success(`Saved ${plan.name} plan`);
      else toast.error('Failed to save plan');
    } finally {
      setSavingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">
          Plans & Quotas
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Configure pricing, seat limits, contact limits, and feature access for every tier.
        </p>
      </div>

      {loading ? (
        <div className="flex h-48 items-center justify-center rounded-xl border border-border bg-card">
          <Loader2 className="h-5 w-5 animate-spin text-primary" />
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {plans.map((plan) => (
            <div
              key={plan.id}
              className="space-y-4 rounded-xl border border-border bg-card p-5"
            >
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold text-foreground">{plan.name}</h2>
                <Button
                  size="sm"
                  onClick={() => void savePlan(plan)}
                  disabled={savingId === plan.id}
                >
                  {savingId === plan.id ? (
                    <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Save className="mr-1.5 h-3.5 w-3.5" />
                  )}
                  Save
                </Button>
              </div>

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                <div>
                  <Label className="text-xs">Monthly Price ($)</Label>
                  <Input
                    type="number"
                    value={Math.round(plan.price_monthly_cents / 100)}
                    onChange={(e) =>
                      updatePlanField(plan.id, 'price_monthly_cents', Number(e.target.value) * 100)
                    }
                  />
                </div>
                <div>
                  <Label className="text-xs">Annual Price ($)</Label>
                  <Input
                    type="number"
                    value={Math.round(plan.price_annual_cents / 100)}
                    onChange={(e) =>
                      updatePlanField(plan.id, 'price_annual_cents', Number(e.target.value) * 100)
                    }
                  />
                </div>
                <div>
                  <Label className="text-xs">Max Team Seats</Label>
                  <Input
                    type="number"
                    value={plan.max_agents}
                    onChange={(e) =>
                      updatePlanField(plan.id, 'max_agents', Number(e.target.value))
                    }
                  />
                </div>
                <div>
                  <Label className="text-xs">Max Contacts</Label>
                  <Input
                    type="number"
                    value={plan.max_contacts}
                    onChange={(e) =>
                      updatePlanField(plan.id, 'max_contacts', Number(e.target.value))
                    }
                  />
                </div>
                <div>
                  <Label className="text-xs">Monthly Messages</Label>
                  <Input
                    type="number"
                    value={plan.max_monthly_messages}
                    onChange={(e) =>
                      updatePlanField(plan.id, 'max_monthly_messages', Number(e.target.value))
                    }
                  />
                </div>
              </div>

              <div className="flex items-center gap-6 pt-1">
                <label className="flex items-center gap-2 text-xs font-medium">
                  <Switch
                    checked={plan.ai_enabled}
                    onCheckedChange={(v) => updatePlanField(plan.id, 'ai_enabled', v)}
                  />
                  Managed AI
                </label>
                <label className="flex items-center gap-2 text-xs font-medium">
                  <Switch
                    checked={plan.flows_enabled}
                    onCheckedChange={(v) => updatePlanField(plan.id, 'flows_enabled', v)}
                  />
                  Flow Builder
                </label>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
