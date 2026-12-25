import { NextResponse } from 'next/server';
import { createPlatformAdminClient } from '@/lib/admin/platform-auth';
import { verifyStripeSignature } from '@/lib/billing/providers';
import { recordAuditLog, recordWebhookDeadLetter } from '@/lib/audit/log';

export async function POST(request: Request) {
  const rawBody = await request.text();
  const signature = request.headers.get('stripe-signature');
  const secret = process.env.STRIPE_WEBHOOK_SECRET ?? '';

  if (!verifyStripeSignature(rawBody, signature, secret)) {
    return NextResponse.json({ error: 'Invalid webhook signature' }, { status: 401 });
  }

  let event: {
    id?: string;
    type?: string;
    data?: { object?: Record<string, unknown> };
  };
  try {
    event = JSON.parse(rawBody);
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 });
  }

  const eventId = String(event.id ?? `stripe_${Date.now()}`);
  const eventType = String(event.type ?? 'unknown');
  const adminDb = createPlatformAdminClient();

  try {
    const { error: dupErr } = await adminDb.from('subscription_events').insert({
      provider: 'stripe',
      provider_event_id: eventId,
      event_type: eventType,
    });
    if (dupErr?.code === '23505') {
      return NextResponse.json({ ok: true, duplicate: true });
    }

    if (eventType === 'checkout.session.completed') {
      const obj = (event.data?.object ?? {}) as {
        id?: string;
        payment_intent?: string;
        metadata?: Record<string, string>;
      };
      const accountId = obj.metadata?.account_id;
      const planId = obj.metadata?.plan_id;

      if (accountId && planId) {
        await adminDb.from('account_subscriptions').upsert({
          account_id: accountId,
          plan_id: planId,
          status: 'active',
          updated_at: new Date().toISOString(),
        });

        if (obj.id) {
          await adminDb
            .from('billing_invoices')
            .update({ status: 'paid', provider_payment_id: obj.payment_intent ?? null })
            .eq('provider_session_id', obj.id);
        }

        await recordAuditLog({
          accountId,
          action: 'billing.plan_activated',
          targetType: 'plan',
          targetId: planId,
          metadata: { provider: 'stripe', sessionId: obj.id },
        });
      }
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    await recordWebhookDeadLetter({
      provider: 'stripe',
      eventType,
      payload: event as unknown as Record<string, unknown>,
      errorMessage: err instanceof Error ? err.message : 'Unknown error',
    });
    return NextResponse.json({ error: 'Webhook processing failed' }, { status: 500 });
  }
}
