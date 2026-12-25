import { NextResponse } from 'next/server'
import { requirePlatformAdmin, toAdminErrorResponse } from '@/lib/admin/platform-auth'

export async function GET() {
  try {
    const { adminDb } = await requirePlatformAdmin()

    const [profilesRes, accountsRes, adminsRes] = await Promise.all([
      adminDb
        .from('profiles')
        .select('user_id, email, full_name, role, account_id, created_at')
        .order('created_at', { ascending: false }),
      adminDb.from('accounts').select('id, name'),
      adminDb.from('platform_admins').select('user_id'),
    ])

    const accountMap = new Map((accountsRes.data ?? []).map((a) => [a.id, a.name]))
    const adminSet = new Set((adminsRes.data ?? []).map((a) => a.user_id))

    const users = (profilesRes.data ?? []).map((p) => ({
      user_id: p.user_id,
      email: p.email ?? '—',
      full_name: p.full_name ?? '—',
      role: p.role ?? 'member',
      account_id: p.account_id,
      account_name: p.account_id ? accountMap.get(p.account_id) ?? '—' : '—',
      is_platform_admin: adminSet.has(p.user_id),
      created_at: p.created_at,
    }))

    return NextResponse.json({ users })
  } catch (err) {
    return toAdminErrorResponse(err)
  }
}

export async function PATCH(request: Request) {
  try {
    const { user, adminDb } = await requirePlatformAdmin()
    const body = await request.json().catch(() => null)
    if (!body?.user_id || typeof body.is_platform_admin !== 'boolean') {
      return NextResponse.json(
        { error: 'user_id and is_platform_admin are required' },
        { status: 400 },
      )
    }

    if (body.user_id === user.id && !body.is_platform_admin) {
      return NextResponse.json(
        { error: 'You cannot revoke your own Super Admin access.' },
        { status: 400 },
      )
    }

    if (body.is_platform_admin) {
      const { error } = await adminDb
        .from('platform_admins')
        .upsert({ user_id: body.user_id }, { onConflict: 'user_id' })
      if (error) throw error
    } else {
      const { error } = await adminDb
        .from('platform_admins')
        .delete()
        .eq('user_id', body.user_id)
      if (error) throw error
    }

    return NextResponse.json({ ok: true })
  } catch (err) {
    return toAdminErrorResponse(err)
  }
}
