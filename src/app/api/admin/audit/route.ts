import { NextResponse } from 'next/server';
import { requirePlatformAdmin, toAdminErrorResponse } from '@/lib/admin/platform-auth';
import { recordAuditLog } from '@/lib/audit/log';

export async function GET() {
  try {
    const { adminDb } = await requirePlatformAdmin();
    const [logsRes, dlqRes] = await Promise.all([
      adminDb
        .from('audit_logs')
        .select('id, account_id, actor_user_id, action, target_type, target_id, metadata, created_at')
        .order('created_at', { ascending: false })
        .limit(50),
      adminDb
        .from('webhook_dead_letters')
        .select('id, provider, event_type, error_message, attempts, status, created_at')
        .order('created_at', { ascending: false })
        .limit(50),
    ]);

    return NextResponse.json({
      audit_logs: logsRes.data ?? [],
      dead_letters: dlqRes.data ?? [],
    });
  } catch (err) {
    return toAdminErrorResponse(err);
  }
}

export async function PATCH(request: Request) {
  try {
    const { user, adminDb } = await requirePlatformAdmin();
    const body = (await request.json().catch(() => null)) as {
      id?: string;
      status?: 'retried' | 'resolved';
    } | null;

    if (!body?.id || !['retried', 'resolved'].includes(body.status ?? '')) {
      return NextResponse.json({ error: 'Valid id and status (retried|resolved) required' }, { status: 400 });
    }

    const { data: existing } = await adminDb
      .from('webhook_dead_letters')
      .select('attempts')
      .eq('id', body.id)
      .maybeSingle();

    const nextAttempts = body.status === 'retried' ? (existing?.attempts ?? 1) + 1 : existing?.attempts ?? 1;

    const { error } = await adminDb
      .from('webhook_dead_letters')
      .update({ status: body.status, attempts: nextAttempts })
      .eq('id', body.id);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    await recordAuditLog({
      actorUserId: user.id,
      action: `admin.dlq_${body.status}`,
      targetType: 'webhook_dead_letter',
      targetId: body.id,
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    return toAdminErrorResponse(err);
  }
}
