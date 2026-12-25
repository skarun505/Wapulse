import { NextResponse } from 'next/server';
import { getCurrentAccount, toErrorResponse } from '@/lib/auth/account';
import { recordAuditLog } from '@/lib/audit/log';

export async function POST(request: Request) {
  try {
    const { supabase, userId, accountId } = await getCurrentAccount();
    const body = (await request.json().catch(() => null)) as {
      code?: string;
      waba_id?: string;
      phone_number_id?: string;
    } | null;

    const appId = process.env.NEXT_PUBLIC_META_APP_ID ?? process.env.META_APP_ID;
    const appSecret = process.env.META_APP_SECRET;

    if (!appId || !appSecret) {
      return NextResponse.json(
        {
          configured: false,
          message:
            'Set NEXT_PUBLIC_META_APP_ID and META_APP_SECRET in .env.local to activate 2-click Meta Embedded Signup.',
        },
        { status: 200 },
      );
    }

    if (!body?.code) {
      return NextResponse.json({ error: 'Missing Meta OAuth authorization code' }, { status: 400 });
    }

    const tokenUrl = new URL('https://graph.facebook.com/v21.0/oauth/access_token');
    tokenUrl.searchParams.set('client_id', appId);
    tokenUrl.searchParams.set('client_secret', appSecret);
    tokenUrl.searchParams.set('code', body.code);

    const tokenRes = await fetch(tokenUrl.toString());
    const tokenJson = (await tokenRes.json()) as {
      access_token?: string;
      error?: { message?: string };
    };

    if (!tokenRes.ok || !tokenJson.access_token) {
      return NextResponse.json(
        { error: tokenJson.error?.message ?? 'Failed to exchange Meta OAuth code' },
        { status: 502 },
      );
    }

    await recordAuditLog({
      accountId,
      actorUserId: userId,
      action: 'whatsapp.embedded_signup_connected',
      targetType: 'waba',
      targetId: body.waba_id ?? body.phone_number_id ?? 'unknown',
    });

    // Save non-secret metadata if phone/waba ids are supplied.
    // Token encryption continues through the standard /api/whatsapp/config path.
    if (body.phone_number_id && body.waba_id) {
      await supabase.from('whatsapp_config').upsert(
        {
          account_id: accountId,
          phone_number_id: body.phone_number_id,
          waba_id: body.waba_id,
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'account_id' },
      );
    }

    return NextResponse.json({
      configured: true,
      connected: true,
      waba_id: body.waba_id ?? null,
      phone_number_id: body.phone_number_id ?? null,
    });
  } catch (err) {
    return toErrorResponse(err);
  }
}
