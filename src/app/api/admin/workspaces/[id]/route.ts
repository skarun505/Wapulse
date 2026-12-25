import { NextResponse } from 'next/server'
import { requirePlatformAdmin, toAdminErrorResponse } from '@/lib/admin/platform-auth'
import { recordAuditLog } from '@/lib/audit/log'

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const { adminDb } = await requirePlatformAdmin()
    const { id } = await context.params

    const [
      accountRes,
      subRes,
      membersRes,
      wabaRes,
      aiRes,
      contactsCountRes,
      messagesCountRes,
      dealsCountRes,
      broadcastsRes,
      flowsRes,
    ] = await Promise.all([
      adminDb.from('accounts').select('*').eq('id', id).maybeSingle(),
      adminDb.from('account_subscriptions').select('*').eq('account_id', id).maybeSingle(),
      adminDb
        .from('profiles')
        .select('user_id, email, full_name, role, created_at')
        .eq('account_id', id)
        .order('created_at', { ascending: true }),
      adminDb
        .from('whatsapp_config')
        .select('phone_number_id, waba_id, is_connected, updated_at')
        .eq('account_id', id)
        .maybeSingle(),
      adminDb
        .from('ai_configs')
        .select('provider, model, is_active, auto_reply_enabled, auto_reply_max_per_conversation')
        .eq('account_id', id)
        .maybeSingle(),
      adminDb.from('contacts').select('id', { count: 'exact', head: true }).eq('account_id', id),
      adminDb.from('messages').select('id', { count: 'exact', head: true }).eq('account_id', id),
      adminDb.from('deals').select('id', { count: 'exact', head: true }).eq('account_id', id),
      adminDb
        .from('broadcasts')
        .select('id, name, template_name, status, total_recipients, sent_count, delivered_count, read_count, created_at')
        .eq('account_id', id)
        .order('created_at', { ascending: false })
        .limit(10),
      adminDb
        .from('flows')
        .select('id, name, status, execution_count, created_at')
        .eq('account_id', id)
        .order('created_at', { ascending: false })
        .limit(10),
    ])

    if (!accountRes.data) {
      return NextResponse.json({ error: 'Workspace not found' }, { status: 404 })
    }

    return NextResponse.json({
      account: accountRes.data,
      subscription: subRes.data ?? { account_id: id, plan_id: 'starter', status: 'trialing' },
      members: membersRes.data ?? [],
      whatsapp: wabaRes.data ?? null,
      ai: aiRes.data ?? null,
      counts: {
        contacts: contactsCountRes.count ?? 0,
        messages: messagesCountRes.count ?? 0,
        deals: dealsCountRes.count ?? 0,
      },
      broadcasts: broadcastsRes.data ?? [],
      flows: flowsRes.data ?? [],
    })
  } catch (err) {
    return toAdminErrorResponse(err)
  }
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const { user, adminDb } = await requirePlatformAdmin()
    const { id } = await context.params
    const body = await request.json().catch(() => null)
    if (!body || typeof body !== 'object') {
      return NextResponse.json({ error: 'Invalid body' }, { status: 400 })
    }

    if (typeof body.name === 'string' && body.name.trim()) {
      const { error } = await adminDb
        .from('accounts')
        .update({ name: body.name.trim() })
        .eq('id', id)
      if (error) throw error
    }

    if (body.plan_id || body.status || body.extend_trial_days) {
      const updates: Record<string, unknown> = {
        account_id: id,
        updated_at: new Date().toISOString(),
      }
      if (body.plan_id) updates.plan_id = body.plan_id
      if (body.status) updates.status = body.status
      if (typeof body.extend_trial_days === 'number' && body.extend_trial_days > 0) {
        updates.trial_ends_at = new Date(
          Date.now() + body.extend_trial_days * 24 * 60 * 60 * 1000,
        ).toISOString()
      }
      const { error } = await adminDb
        .from('account_subscriptions')
        .upsert(updates, { onConflict: 'account_id' })
      if (error) throw error
    }

    await recordAuditLog({
      accountId: id,
      actorUserId: user.id,
      action: 'admin.workspace_updated',
      targetType: 'account',
      targetId: id,
      metadata: {
        name: body.name,
        plan_id: body.plan_id,
        status: body.status,
        extend_trial_days: body.extend_trial_days,
      },
    })

    return NextResponse.json({ ok: true })
  } catch (err) {
    return toAdminErrorResponse(err)
  }
}
