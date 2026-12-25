import { NextResponse } from 'next/server'
import { requirePlatformAdmin, toAdminErrorResponse } from '@/lib/admin/platform-auth'

export async function GET() {
  try {
    const { adminDb } = await requirePlatformAdmin()

    const [accountsRes, subsRes, profilesRes, wabaRes] = await Promise.all([
      adminDb
        .from('accounts')
        .select('id, name, created_at')
        .order('created_at', { ascending: false }),
      adminDb
        .from('account_subscriptions')
        .select('account_id, plan_id, status, trial_ends_at'),
      adminDb.from('profiles').select('account_id, email, full_name, role'),
      adminDb.from('whatsapp_config').select('account_id, is_connected, phone_number_id'),
    ])

    const subMap = new Map(
      (subsRes.data ?? []).map((s) => [s.account_id, s]),
    )
    const wabaMap = new Map(
      (wabaRes.data ?? []).map((w) => [w.account_id, w]),
    )

    const membersByAccount = new Map<
      string,
      { count: number; ownerEmail: string | null }
    >()
    for (const p of profilesRes.data ?? []) {
      if (!p.account_id) continue
      const cur = membersByAccount.get(p.account_id) ?? {
        count: 0,
        ownerEmail: null,
      }
      cur.count += 1
      if (p.role === 'owner' || !cur.ownerEmail) {
        cur.ownerEmail = p.email ?? cur.ownerEmail
      }
      membersByAccount.set(p.account_id, cur)
    }

    const workspaces = (accountsRes.data ?? []).map((a) => {
      const sub = subMap.get(a.id)
      const waba = wabaMap.get(a.id)
      const members = membersByAccount.get(a.id)
      return {
        id: a.id,
        name: a.name,
        created_at: a.created_at,
        owner_email: members?.ownerEmail ?? '—',
        seats: members?.count ?? 0,
        plan_id: sub?.plan_id ?? 'starter',
        status: sub?.status ?? 'trialing',
        trial_ends_at: sub?.trial_ends_at ?? null,
        whatsapp_connected: Boolean(waba?.is_connected),
      }
    })

    return NextResponse.json({ workspaces })
  } catch (err) {
    return toAdminErrorResponse(err)
  }
}

export async function PATCH(request: Request) {
  try {
    const { adminDb } = await requirePlatformAdmin()
    const body = await request.json().catch(() => null)
    if (!body?.account_id) {
      return NextResponse.json({ error: 'account_id is required' }, { status: 400 })
    }

    const updates: Record<string, unknown> = {
      account_id: body.account_id,
      updated_at: new Date().toISOString(),
    }
    if (body.plan_id) updates.plan_id = body.plan_id
    if (body.status) updates.status = body.status

    const { error } = await adminDb
      .from('account_subscriptions')
      .upsert(updates, { onConflict: 'account_id' })

    if (error) throw error
    return NextResponse.json({ ok: true })
  } catch (err) {
    return toAdminErrorResponse(err)
  }
}
