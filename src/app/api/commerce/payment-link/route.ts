import { NextResponse } from 'next/server';
import { getCurrentAccount, toErrorResponse } from '@/lib/auth/account';
import { enforceFeatureQuota } from '@/lib/billing/quota';

export async function POST(request: Request) {
  try {
    const { supabase, accountId } = await getCurrentAccount();
    const gate = await enforceFeatureQuota(supabase, accountId, 'commerce');
    if (gate) return gate;

    const body = (await request.json().catch(() => null)) as {
      amount?: number;
      currency?: string;
      description?: string;
      customer_phone?: string;
    } | null;

    const amount = Number(body?.amount ?? 0);
    if (!Number.isFinite(amount) || amount <= 0) {
      return NextResponse.json({ error: 'Valid positive amount is required.' }, { status: 400 });
    }

    const currency = (body?.currency ?? 'INR').toUpperCase();
    const description = body?.description?.trim() || 'WaPulse Order Payment';
    const keyId = process.env.RAZORPAY_KEY_ID;
    const keySecret = process.env.RAZORPAY_KEY_SECRET;

    if (keyId && keySecret && currency === 'INR') {
      const auth = Buffer.from(`${keyId}:${keySecret}`).toString('base64');
      const rzpRes = await fetch('https://api.razorpay.com/v1/payment_links', {
        method: 'POST',
        headers: {
          Authorization: `Basic ${auth}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          amount: Math.round(amount * 100),
          currency: 'INR',
          description,
          customer: body?.customer_phone ? { contact: body.customer_phone } : undefined,
        }),
      });
      const json = (await rzpRes.json()) as { short_url?: string; error?: { description?: string } };
      if (rzpRes.ok && json.short_url) {
        return NextResponse.json({ configured: true, payment_url: json.short_url, provider: 'razorpay' });
      }
      return NextResponse.json(
        { error: json.error?.description ?? 'Failed to create Razorpay payment link' },
        { status: 502 },
      );
    }

    return NextResponse.json({
      configured: false,
      provider: currency === 'INR' ? 'razorpay' : 'stripe',
      message: 'Configure RAZORPAY_KEY_ID / RAZORPAY_KEY_SECRET (INR) or STRIPE_SECRET_KEY (global) to generate live payment links.',
    });
  } catch (err) {
    return toErrorResponse(err);
  }
}
