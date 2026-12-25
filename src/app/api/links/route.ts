import crypto from 'node:crypto';
import { NextResponse } from 'next/server';
import { getCurrentAccount, toErrorResponse } from '@/lib/auth/account';

export async function GET() {
  try {
    const { supabase, accountId } = await getCurrentAccount();
    const { data, error } = await supabase
      .from('short_links')
      .select('*')
      .eq('account_id', accountId)
      .order('created_at', { ascending: false })
      .limit(100);

    if (error) {
      return NextResponse.json({ links: [], warning: error.message });
    }
    return NextResponse.json({ links: data ?? [] });
  } catch (err) {
    return toErrorResponse(err);
  }
}

export async function POST(request: Request) {
  try {
    const { supabase, accountId } = await getCurrentAccount();
    const body = (await request.json().catch(() => null)) as {
      target_url?: string;
      label?: string;
      broadcast_id?: string;
    } | null;

    if (!body?.target_url) {
      return NextResponse.json({ error: 'target_url is required' }, { status: 400 });
    }

    let parsed: URL;
    try {
      parsed = new URL(body.target_url);
      if (!['http:', 'https:'].includes(parsed.protocol)) {
        throw new Error('Unsupported protocol');
      }
    } catch {
      return NextResponse.json({ error: 'Invalid http/https URL' }, { status: 400 });
    }

    const slug = crypto.randomBytes(4).toString('hex');
    const { data, error } = await supabase
      .from('short_links')
      .insert({
        account_id: accountId,
        slug,
        target_url: parsed.toString(),
        label: body.label?.trim() || null,
        broadcast_id: body.broadcast_id || null,
      })
      .select()
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    const origin = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';
    return NextResponse.json(
      { link: data, short_url: `${origin}/r/${slug}` },
      { status: 201 },
    );
  } catch (err) {
    return toErrorResponse(err);
  }
}
