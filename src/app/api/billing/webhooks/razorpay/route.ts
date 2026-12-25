import { NextResponse } from 'next/server';
import { createPlatformAdminClient } from '@/lib/admin/platform-auth';
import { verifyRazorpaySignature } from '@/lib/billing/providers';
import { recordAuditLog, recordWebhookDeadLetter } from '@/lib/audit/log';

export async function POST(request: Request) {
  const rawBody = await request.text();
  const signature = request.headers.get('x-razorpay-signature');
  const secret = process.env.RAZORPAY_WEBHOOK_SECRET ?? '';

  if (!verifyRazorpaySignature(rawBody, signature, secret)) {
    return NextResponse.json({ error: 'Invalid webhook signature' }, { status: 401 });
  }

  let payload: Record<string, unknown>;
  try {
    payload = JSON.parse(rawBody) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 });
  }

  const eventId = String(payload.event_id ?? `${payload.event}_${Date.now()}`);
  const eventType = String(payload.event ?? 'unknown');
  const adminDb = createPlatformAdminClient();

  try {
    const { error: dupErr } = await adminDb.from('subscription_events').insert({
      provider: 'razorpay',
      provider_event_id: eventId,
      event_type: eventType,
    });
    if (dupErr?.code === '23505') {
      return NextResponse.json({ ok: true, duplicate: true });
    }

    if (eventType === 'payment.captured' || eventType === 'order.paid') {
      const entity = (
        (payload.payload as Record<string, { entity?: Record<string, unknown> }> | undefined)
          ?.payment?.entity ?? {}
      ) as { id?: string; order_id?: string; notes?: Record<string, string> };

      const accountId = entity.notes?.account_id;
      const planId = entity.notes?.plan_id;

      if (accountId && planId) {
        await adminDb.from('account_subscriptions').upsert({
          account_id: accountId,
          plan_id: planId,
          status: 'active',
          updated_at: new Date().toISOString(),
        });

        if (entity.order_id) {
          await adminDb
            .from('billing_invoices')
            .update({ status: 'paid', provider_payment_id: entity.id ?? null })
            .eq('provider_session_id', entity.order_id);
        }

        await recordAuditLog({
          accountId,
          action: 'billing.plan_activated',
          targetType: 'plan',
          targetId: planId,
          metadata: { provider: 'razorpay', paymentId: entity.id },
        });
      }
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    await recordWebhookDeadLetter({
      provider: 'razorpay',
      eventType,
      payload,
      errorMessage: err instanceof Error ? err.message : 'Unknown error',
    });
    return NextResponse.json({ error: 'Webhook processing failed' }, { status: 500 });
  }
}
