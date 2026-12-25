import { NextResponse } from 'next/server';
import { requirePlatformAdmin, toAdminErrorResponse } from '@/lib/admin/platform-auth';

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
