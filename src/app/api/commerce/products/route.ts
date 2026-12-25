import { NextResponse } from 'next/server';
import { getCurrentAccount, toErrorResponse } from '@/lib/auth/account';
import { enforceFeatureQuota } from '@/lib/billing/quota';

export async function GET() {
  try {
    const { supabase, accountId } = await getCurrentAccount();
    const { data, error } = await supabase
      .from('catalog_products')
      .select('*')
      .eq('account_id', accountId)
      .order('created_at', { ascending: false });

    if (error) {
      return NextResponse.json({ products: [], warning: error.message });
    }
    return NextResponse.json({ products: data ?? [] });
  } catch (err) {
    return toErrorResponse(err);
  }
}

export async function POST(request: Request) {
  try {
    const { supabase, accountId } = await getCurrentAccount();
    const gate = await enforceFeatureQuota(supabase, accountId, 'commerce');
    if (gate) return gate;

    const body = (await request.json().catch(() => null)) as {
      retailer_id?: string;
      name?: string;
      description?: string;
      price_cents?: number;
      currency?: string;
      image_url?: string;
      product_url?: string;
      availability?: 'in stock' | 'out of stock';
    } | null;

    if (!body?.name?.trim() || !body?.retailer_id?.trim()) {
      return NextResponse.json(
        { error: 'Product name and retailer_id (SKU) are required.' },
        { status: 400 },
      );
    }

    const { data, error } = await supabase
      .from('catalog_products')
      .upsert(
        {
          account_id: accountId,
          retailer_id: body.retailer_id.trim(),
          name: body.name.trim(),
          description: body.description?.trim() ?? null,
          price_cents: Math.max(0, Math.round(Number(body.price_cents ?? 0))),
          currency: (body.currency ?? 'INR').toUpperCase(),
          image_url: body.image_url?.trim() || null,
          product_url: body.product_url?.trim() || null,
          availability: body.availability === 'out of stock' ? 'out of stock' : 'in stock',
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'account_id,retailer_id' },
      )
      .select()
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
    return NextResponse.json({ product: data }, { status: 201 });
  } catch (err) {
    return toErrorResponse(err);
  }
}
