import { NextResponse } from 'next/server';
import type { SupabaseClient } from '@supabase/supabase-js';

export type PlanFeature = 'flows' | 'ai' | 'ads' | 'crm_api' | 'commerce' | 'omnichannel';

export interface AccountEntitlements {
  planId: string;
  planName: string;
  status: string;
  limits: {
    maxAgents: number;
    maxContacts: number;
    maxMonthlyMessages: number;
  };
  features: Record<PlanFeature, boolean>;
}

const DEFAULT_PLAN = {
  id: 'starter',
  name: 'Starter',
  max_agents: 1,
  max_contacts: 1500,
  max_monthly_messages: 5000,
  ai_enabled: true,
  flows_enabled: false,
};

export async function getAccountEntitlements(
  supabase: SupabaseClient,
  accountId: string,
): Promise<AccountEntitlements> {
  const [subRes, plansRes] = await Promise.all([
    supabase
      .from('account_subscriptions')
      .select('plan_id, status')
      .eq('account_id', accountId)
      .maybeSingle(),
    supabase.from('plans').select('*'),
  ]);

  const planId = subRes.data?.plan_id ?? DEFAULT_PLAN.id;
  const status = subRes.data?.status ?? 'trialing';
  const active = status !== 'suspended';

  const plan =
    (plansRes.data ?? []).find((p) => p.id === planId) ?? DEFAULT_PLAN;

  const isProOrHigher = planId === 'pro' || planId === 'enterprise';
  const isGrowthOrHigher = planId === 'growth' || isProOrHigher;

  return {
    planId,
    planName: plan.name,
    status,
    limits: {
      maxAgents: plan.max_agents ?? DEFAULT_PLAN.max_agents,
      maxContacts: plan.max_contacts ?? DEFAULT_PLAN.max_contacts,
      maxMonthlyMessages: plan.max_monthly_messages ?? DEFAULT_PLAN.max_monthly_messages,
    },
    features: {
      flows: active && (Boolean(plan.flows_enabled) || isGrowthOrHigher),
      ai: active && Boolean(plan.ai_enabled),
      ads: active && isProOrHigher,
      crm_api: active && isProOrHigher,
      commerce: active && isGrowthOrHigher,
      omnichannel: active && isProOrHigher,
    },
  };
}

export async function enforceFeatureQuota(
  supabase: SupabaseClient,
  accountId: string,
  feature: PlanFeature,
): Promise<NextResponse | null> {
  const ent = await getAccountEntitlements(supabase, accountId);

  if (ent.status === 'suspended') {
    return NextResponse.json(
      {
        error: 'Workspace is suspended. Please renew your plan to continue.',
        code: 'WORKSPACE_SUSPENDED',
      },
      { status: 403 },
    );
  }

  if (!ent.features[feature]) {
    const required = feature === 'ads' || feature === 'crm_api' || feature === 'omnichannel' ? 'Pro' : 'Growth';
    return NextResponse.json(
      {
        error: `This feature requires the ${required} plan or higher.`,
        code: 'PLAN_UPGRADE_REQUIRED',
        current_plan: ent.planId,
        required_plan: required.toLowerCase(),
      },
      { status: 403 },
    );
  }

  return null;
}

export async function enforceSeatQuota(
  supabase: SupabaseClient,
  accountId: string,
): Promise<NextResponse | null> {
  const [ent, seatsRes] = await Promise.all([
    getAccountEntitlements(supabase, accountId),
    supabase
      .from('profiles')
      .select('id', { count: 'exact', head: true })
      .eq('account_id', accountId),
  ]);

  if (ent.status === 'suspended') {
    return NextResponse.json(
      { error: 'Workspace is suspended.', code: 'WORKSPACE_SUSPENDED' },
      { status: 403 },
    );
  }

  const used = seatsRes.count ?? 0;
  if (used >= ent.limits.maxAgents) {
    return NextResponse.json(
      {
        error: `Seat limit reached (${used}/${ent.limits.maxAgents}). Upgrade your plan or add extra seats.`,
        code: 'SEAT_QUOTA_EXCEEDED',
        used,
        limit: ent.limits.maxAgents,
      },
      { status: 403 },
    );
  }

  return null;
}

export async function enforceContactQuota(
  supabase: SupabaseClient,
  accountId: string,
  addingCount = 1,
): Promise<NextResponse | null> {
  const [ent, contactsRes] = await Promise.all([
    getAccountEntitlements(supabase, accountId),
    supabase
      .from('contacts')
      .select('id', { count: 'exact', head: true })
      .eq('account_id', accountId),
  ]);

  if (ent.status === 'suspended') {
    return NextResponse.json(
      { error: 'Workspace is suspended.', code: 'WORKSPACE_SUSPENDED' },
      { status: 403 },
    );
  }

  const used = contactsRes.count ?? 0;
  if (used + addingCount > ent.limits.maxContacts) {
    return NextResponse.json(
      {
        error: `Contact limit reached (${used}/${ent.limits.maxContacts}). Upgrade your plan to add more contacts.`,
        code: 'CONTACT_QUOTA_EXCEEDED',
        used,
        limit: ent.limits.maxContacts,
      },
      { status: 403 },
    );
  }

  return null;
}
