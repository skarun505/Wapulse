import { createPlatformAdminClient } from '@/lib/admin/platform-auth';

export async function recordAuditLog(params: {
  accountId?: string | null;
  actorUserId?: string | null;
  action: string;
  targetType?: string;
  targetId?: string;
  metadata?: Record<string, unknown>;
}) {
  try {
    const adminDb = createPlatformAdminClient();
    await adminDb.from('audit_logs').insert({
      account_id: params.accountId ?? null,
      actor_user_id: params.actorUserId ?? null,
      action: params.action,
      target_type: params.targetType ?? null,
      target_id: params.targetId ?? null,
      metadata: params.metadata ?? {},
    });
  } catch {
    // Non-blocking audit logging; never fail primary request path.
  }
}

export async function recordWebhookDeadLetter(params: {
  accountId?: string | null;
  provider: string;
  eventType: string;
  payload: Record<string, unknown>;
  errorMessage: string;
}) {
  try {
    const adminDb = createPlatformAdminClient();
    await adminDb.from('webhook_dead_letters').insert({
      account_id: params.accountId ?? null,
      provider: params.provider,
      event_type: params.eventType,
      payload: params.payload,
      error_message: params.errorMessage,
      status: 'open',
    });
  } catch {
    // Non-blocking DLQ capture.
  }
}
