import { NextResponse } from 'next/server';
import { getCurrentAccount, toErrorResponse } from '@/lib/auth/account';

export async function GET() {
  try {
    const { supabase, accountId } = await getCurrentAccount();

    const [subRes, plansRes] = await Promise.all([
      supabase
        .from('account_subscriptions')
        .select('plan_id, status, trial_ends_at')
        .eq('account_id', accountId)
        .maybeSingle(),
      supabase.from('plans').select('*'),
    ]);

    const planId = subRes.data?.plan_id ?? 'starter';
    const status = subRes.data?.status ?? 'trialing';
    const trialEndsAt = subRes.data?.trial_ends_at ?? null;

    const plan =
      (plansRes.data ?? []).find((p) => p.id === planId) ?? {
        id: 'starter',
        name: 'Starter',
        max_agents: 1,
        max_contacts: 1500,
        max_monthly_messages: 2500,
        ai_enabled: true,
        flows_enabled: false,
      };

    const isProOrHigher = planId === 'pro' || planId === 'enterprise';

    return NextResponse.json({
      plan_id: planId,
      plan_name: plan.name,
      status,
      trial_ends_at: trialEndsAt,
      limits: {
        max_agents: plan.max_agents,
        max_contacts: plan.max_contacts,
        max_monthly_messages: plan.max_monthly_messages,
      },
      features: {
        flows: Boolean(plan.flows_enabled) && status !== 'suspended',
        ai: Boolean(plan.ai_enabled) && status !== 'suspended',
        ads: isProOrHigher && status !== 'suspended',
        crm_api: isProOrHigher && status !== 'suspended',
      },
    });
  } catch (err) {
    return toErrorResponse(err);
  }
}
