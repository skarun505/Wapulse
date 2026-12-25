import { NextResponse } from 'next/server';
import { getCurrentAccount, toErrorResponse } from '@/lib/auth/account';
import { enforceFeatureQuota } from '@/lib/billing/quota';

const VALID_CHANNELS = ['instagram', 'messenger', 'webchat'] as const;

export async function GET() {
  try {
    const { supabase, accountId } = await getCurrentAccount();
    const { data, error } = await supabase
      .from('channel_connections')
      .select('*')
      .eq('account_id', accountId)
      .order('channel', { ascending: true });

    if (error) {
      return NextResponse.json({ channels: [], warning: error.message });
    }
    return NextResponse.json({ channels: data ?? [] });
  } catch (err) {
    return toErrorResponse(err);
  }
}

export async function POST(request: Request) {
  try {
    const { supabase, accountId } = await getCurrentAccount();
    const gate = await enforceFeatureQuota(supabase, accountId, 'omnichannel');
    if (gate) return gate;

    const body = (await request.json().catch(() => null)) as {
      channel?: string;
      display_name?: string;
      external_id?: string;
      status?: 'connected' | 'disconnected' | 'pending';
      widget_config?: Record<string, unknown>;
    } | null;

    if (!body?.channel || !VALID_CHANNELS.includes(body.channel as (typeof VALID_CHANNELS)[number])) {
      return NextResponse.json({ error: 'Invalid channel' }, { status: 400 });
    }

    const { data, error } = await supabase
      .from('channel_connections')
      .upsert(
        {
          account_id: accountId,
          channel: body.channel,
          display_name: body.display_name?.trim() ?? body.channel,
          external_id: body.external_id?.trim() ?? null,
          status: body.status ?? 'pending',
          widget_config: body.widget_config ?? {},
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'account_id,channel' },
      )
      .select()
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
    return NextResponse.json({ channel: data }, { status: 201 });
  } catch (err) {
    return toErrorResponse(err);
  }
}
