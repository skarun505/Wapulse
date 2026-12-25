import crypto from 'node:crypto';

export type BillingProvider = 'stripe' | 'razorpay';
export type BillingCycle = 'monthly' | 'annual';

export const PLAN_PRICING_USD_CENTS: Record<string, { monthly: number; annual: number; seatAddonCents: number }> = {
  starter: { monthly: 800, annual: 600, seatAddonCents: 1500 },
  growth: { monthly: 2400, annual: 1800, seatAddonCents: 1000 },
  pro: { monthly: 4500, annual: 3500, seatAddonCents: 700 },
  enterprise: { monthly: 9900, annual: 8000, seatAddonCents: 500 },
};

const USD_TO_INR_RATE = 84;

export function computeCheckoutAmountCents(
  planId: string,
  cycle: BillingCycle,
  currency: 'USD' | 'INR',
  extraSeats = 0,
): number {
  const tier = PLAN_PRICING_USD_CENTS[planId] ?? PLAN_PRICING_USD_CENTS.growth;
  const baseUsdCents = cycle === 'annual' ? tier.annual * 12 : tier.monthly;
  const seatsUsdCents =
    Math.max(0, extraSeats) * tier.seatAddonCents * (cycle === 'annual' ? 12 : 1);
  const totalUsdCents = baseUsdCents + seatsUsdCents;
  return currency === 'INR' ? Math.round(totalUsdCents * USD_TO_INR_RATE) : totalUsdCents;
}

export function verifyRazorpaySignature(
  rawBody: string,
  signature: string | null,
  secret: string,
): boolean {
  if (!signature || !secret) return false;
  const expected = crypto.createHmac('sha256', secret).update(rawBody).digest('hex');
  try {
    return crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(signature));
  } catch {
    return false;
  }
}

export function verifyStripeSignature(
  rawBody: string,
  signatureHeader: string | null,
  secret: string,
): boolean {
  if (!signatureHeader || !secret) return false;
  const parts = Object.fromEntries(
    signatureHeader.split(',').map((part) => {
      const idx = part.indexOf('=');
      return idx === -1 ? [part, ''] : [part.slice(0, idx), part.slice(idx + 1)];
    }),
  );
  const timestamp = parts.t;
  const sig = parts.v1;
  if (!timestamp || !sig) return false;

  const signedPayload = `${timestamp}.${rawBody}`;
  const expected = crypto.createHmac('sha256', secret).update(signedPayload).digest('hex');
  try {
    return crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(sig));
  } catch {
    return false;
  }
}
