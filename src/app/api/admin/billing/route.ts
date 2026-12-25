import { NextResponse } from 'next/server';
import { requirePlatformAdmin, toAdminErrorResponse } from '@/lib/admin/platform-auth';
import { recordAuditLog } from '@/lib/audit/log';

export async function GET() {
  try {
    const { adminDb } = await requirePlatformAdmin();
    const [subsRes, plansRes, invoicesRes, accountsRes] = await Promise.all([
      adminDb.from('account_subscriptions').select('account_id, plan_id, status, trial_ends_at'),
      adminDb.from('plans').select('id, name, price_monthly_cents, price_annual_cents'),
      adminDb
        .from('billing_invoices')
        .select('id, account_id, provider, plan_id, billing_cycle, seats_added, currency, amount_cents, status, created_at')
        .order('created_at', { ascending: false })
        .limit(200),
      adminDb.from('accounts').select('id, name'),
    ]);

    const plans = new Map((plansRes.data ?? []).map((p) => [p.id, p]));
    const accountNames = new Map((accountsRes.data ?? []).map((a) => [a.id, a.name]));

    let mrrUsdCents = 0;
    let activeCount = 0;
    let trialingCount = 0;
    let suspendedCount = 0;
    const byPlan: Record<string, number> = {};

    for (const sub of subsRes.data ?? []) {
      const plan = plans.get(sub.plan_id);
      byPlan[sub.plan_id] = (byPlan[sub.plan_id] ?? 0) + 1;
      if (sub.status === 'active') {
        activeCount += 1;
        mrrUsdCents += plan?.price_annual_cents ?? 0;
      } else if (sub.status === 'trialing') {
        trialingCount += 1;
      } else if (sub.status === 'suspended') {
        suspendedCount += 1;
      }
    }

    const totalInvoices = (invoicesRes.data ?? []).map((inv) => ({
      ...inv,
      account_name: accountNames.get(inv.account_id) ?? inv.account_id.slice(0, 8),
    }));

    return NextResponse.json({
      metrics: {
        mrr_usd_cents: mrrUsdCents,
        arr_usd_cents: mrrUsdCents * 12,
        active_subscriptions: activeCount,
        trialing_subscriptions: trialingCount,
        suspended_subscriptions: suspendedCount,
        total_subscriptions: (subsRes.data ?? []).length,
        by_plan: byPlan,
      },
      invoices: totalInvoices,
      accounts: accountsRes.data ?? [],
      plans: plansRes.data ?? [],
    });
  } catch (err) {
    return toAdminErrorResponse(err);
  }
}

export async function POST(request: Request) {
  try {
    const { user, adminDb } = await requirePlatformAdmin();
    const body = (await request.json().catch(() => null)) as {
      account_id?: string;
      plan_id?: string;
      billing_cycle?: 'monthly' | 'annual';
      currency?: 'USD' | 'INR';
      amount_cents?: number;
      activate_plan?: boolean;
      note?: string;
    } | null;

    if (!body?.account_id || !body?.plan_id) {
      return NextResponse.json({ error: 'account_id and plan_id are required' }, { status: 400 });
    }

    const currency = body.currency === 'INR' ? 'INR' : 'USD';
    const cycle = body.billing_cycle === 'monthly' ? 'monthly' : 'annual';
    const amountCents = Math.max(0, Math.round(Number(body.amount_cents ?? 0)));

    const { data, error } = await adminDb
      .from('billing_invoices')
      .insert({
        account_id: body.account_id,
        provider: 'manual',
        plan_id: body.plan_id,
        billing_cycle: cycle,
        currency,
        amount_cents: amountCents,
        status: 'paid',
      })
      .select()
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    if (body.activate_plan !== false) {
      await adminDb.from('account_subscriptions').upsert({
        account_id: body.account_id,
        plan_id: body.plan_id,
        status: 'active',
        updated_at: new Date().toISOString(),
      });
    }

    await recordAuditLog({
      accountId: body.account_id,
      actorUserId: user.id,
      action: 'admin.manual_payment_recorded',
      targetType: 'invoice',
      targetId: data.id,
      metadata: { plan_id: body.plan_id, amount_cents: amountCents, currency, note: body.note ?? '' },
    });

    return NextResponse.json({ invoice: data }, { status: 201 });
  } catch (err) {
    return toAdminErrorResponse(err);
  }
}
