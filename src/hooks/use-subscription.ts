'use client';

import { useEffect, useState } from 'react';

export interface AccountSubscription {
  plan_id: string;
  plan_name: string;
  status: 'trialing' | 'active' | 'suspended';
  trial_ends_at: string | null;
  limits: {
    max_agents: number;
    max_contacts: number;
    max_monthly_messages: number;
  };
  features: {
    flows: boolean;
    ai: boolean;
    ads: boolean;
    crm_api: boolean;
  };
}

export function useSubscription() {
  const [subscription, setSubscription] = useState<AccountSubscription | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    fetch('/api/account/subscription')
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (!cancelled && d?.plan_id) setSubscription(d as AccountSubscription);
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return { subscription, loading };
}
