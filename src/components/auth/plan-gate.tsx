'use client';

import Link from 'next/link';
import { ArrowRight, Lock, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useSubscription, type AccountSubscription } from '@/hooks/use-subscription';

interface PlanGateProps {
  feature: keyof AccountSubscription['features'];
  requiredPlan: 'Growth' | 'Pro' | 'Enterprise';
  title: string;
  description: string;
  children: React.ReactNode;
}

export function PlanGate({
  feature,
  requiredPlan,
  title,
  description,
  children,
}: PlanGateProps) {
  const { subscription, loading } = useSubscription();

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="h-6 w-6 animate-spin rounded-full border-2 border-primary border-t-transparent" />
      </div>
    );
  }

  if (!subscription || subscription.features[feature]) {
    return <>{children}</>;
  }

  return (
    <div className="mx-auto my-8 max-w-xl rounded-2xl border border-border bg-card p-8 text-center shadow-sm">
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-amber-500/10 text-amber-500">
        <Lock className="h-6 w-6" />
      </div>
      <span className="mt-4 inline-flex items-center gap-1 rounded-full bg-primary/10 px-3 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-primary">
        <Sparkles className="h-3 w-3" />
        {requiredPlan} Plan Feature
      </span>
      <h2 className="mt-3 text-xl font-bold text-foreground">{title}</h2>
      <p className="mt-2 text-sm text-muted-foreground">{description}</p>
      <p className="mt-3 text-xs text-muted-foreground">
        Your workspace is currently on the <strong>{subscription.plan_name}</strong> plan ({subscription.status}).
      </p>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        <Link href="/pricing" target="_blank" rel="noopener noreferrer">
          <Button className="gap-1.5">
            Upgrade to {requiredPlan}
            <ArrowRight className="h-4 w-4" />
          </Button>
        </Link>
        <Link href="/book-demo" target="_blank" rel="noopener noreferrer">
          <Button variant="outline">Contact Sales</Button>
        </Link>
      </div>
    </div>
  );
}
