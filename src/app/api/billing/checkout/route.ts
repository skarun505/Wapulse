import { NextResponse } from 'next/server';
import { getCurrentAccount, toErrorResponse } from '@/lib/auth/account';
import {
  computeCheckoutAmountCents,
  type BillingCycle,
  type BillingProvider,
} from '@/lib/billing/providers';
import { recordAuditLog } from '@/lib/audit/log';

export async function POST(request: Request) {
  try {
    const { supabase, userId, accountId } = await getCurrentAccount();
    const body = (await request.json().catch(() => null)) as {
      planId?: string;
      cycle?: BillingCycle;
      currency?: 'USD' | 'INR';
      provider?: BillingProvider;
      extraSeats?: number;
    } | null;

    if (!body?.planId || !['starter', 'growth', 'pro', 'enterprise'].includes(body.planId)) {
      return NextResponse.json({ error: 'Invalid planId' }, { status: 400 });
    }

    const cycle: BillingCycle = body.cycle === 'monthly' ? 'monthly' : 'annual';
    const currency: 'USD' | 'INR' = body.currency === 'INR' ? 'INR' : 'USD';
    const provider: BillingProvider =
      body.provider === 'razorpay' || currency === 'INR' ? 'razorpay' : 'stripe';
    const extraSeats = Math.max(0, Math.min(500, Math.floor(Number(body.extraSeats ?? 0))));
    const amountCents = computeCheckoutAmountCents(body.planId, cycle, currency, extraSeats);

    const origin = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';

    if (provider === 'razorpay') {
      const keyId = process.env.RAZORPAY_KEY_ID;
      const keySecret = process.env.RAZORPAY_KEY_SECRET;
      if (!keyId || !keySecret) {
        return NextResponse.json(
          {
            configured: false,
            provider: 'razorpay',
            amount_cents: amountCents,
            currency,
            message:
              'Add RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET to .env.local to enable live INR checkout.',
          },
          { status: 200 },
        );
      }

      const auth = Buffer.from(`${keyId}:${keySecret}`).toString('base64');
      const rzpRes = await fetch('https://api.razorpay.com/v1/orders', {
        method: 'POST',
        headers: {
          Authorization: `Basic ${auth}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          amount: amountCents,
          currency,
          receipt: `wp_${accountId.slice(0, 8)}_${Date.now()}`,
          notes: {
            account_id: accountId,
            plan_id: body.planId,
            billing_cycle: cycle,
            extra_seats: String(extraSeats),
          },
        }),
      });

      const order = (await rzpRes.json()) as { id?: string; error?: { description?: string } };
      if (!rzpRes.ok || !order.id) {
        return NextResponse.json(
          { error: order.error?.description ?? 'Razorpay order creation failed' },
          { status: 502 },
        );
      }

      await supabase.from('billing_invoices').insert({
        account_id: accountId,
        provider: 'razorpay',
        provider_session_id: order.id,
        plan_id: body.planId,
        billing_cycle: cycle,
        seats_added: extraSeats,
        currency,
        amount_cents: amountCents,
        status: 'pending',
      });

      await recordAuditLog({
        accountId,
        actorUserId: userId,
        action: 'billing.checkout_initiated',
        targetType: 'plan',
        targetId: body.planId,
        metadata: { provider: 'razorpay', orderId: order.id, amountCents, currency },
      });

      return NextResponse.json({
        configured: true,
        provider: 'razorpay',
        key_id: keyId,
        order_id: order.id,
        amount_cents: amountCents,
        currency,
      });
    }

    const stripeKey = process.env.STRIPE_SECRET_KEY;
    if (!stripeKey) {
      return NextResponse.json(
        {
          configured: false,
          provider: 'stripe',
          amount_cents: amountCents,
          currency,
          message: 'Add STRIPE_SECRET_KEY to .env.local to enable live Stripe checkout.',
        },
        { status: 200 },
      );
    }

    const form = new URLSearchParams({
      mode: 'payment',
      success_url: `${origin}/settings?tab=overview&billing=success`,
      cancel_url: `${origin}/pricing?billing=cancelled`,
      'line_items[0][quantity]': '1',
      'line_items[0][price_data][currency]': currency.toLowerCase(),
      'line_items[0][price_data][unit_amount]': String(amountCents),
      'line_items[0][price_data][product_data][name]': `WaPulse ${body.planId.toUpperCase()} (${cycle})`,
      'metadata[account_id]': accountId,
      'metadata[plan_id]': body.planId,
      'metadata[billing_cycle]': cycle,
      'metadata[extra_seats]': String(extraSeats),
    });

    const stripeRes = await fetch('https://api.stripe.com/v1/checkout/sessions', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${stripeKey}`,
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: form.toString(),
    });

    const session = (await stripeRes.json()) as {
      id?: string;
      url?: string;
      error?: { message?: string };
    };
    if (!stripeRes.ok || !session.id) {
      return NextResponse.json(
        { error: session.error?.message ?? 'Stripe session creation failed' },
        { status: 502 },
      );
    }

    await supabase.from('billing_invoices').insert({
      account_id: accountId,
      provider: 'stripe',
      provider_session_id: session.id,
      plan_id: body.planId,
      billing_cycle: cycle,
      seats_added: extraSeats,
      currency,
      amount_cents: amountCents,
      status: 'pending',
    });

    return NextResponse.json({
      configured: true,
      provider: 'stripe',
      session_id: session.id,
      checkout_url: session.url,
    });
  } catch (err) {
    return toErrorResponse(err);
  }
}
