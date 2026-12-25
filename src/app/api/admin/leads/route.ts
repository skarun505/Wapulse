import { NextResponse } from 'next/server'
import { requirePlatformAdmin, toAdminErrorResponse } from '@/lib/admin/platform-auth'

export async function GET() {
  try {
    const { adminDb } = await requirePlatformAdmin()
    const { data, error } = await adminDb
      .from('demo_requests')
      .select('*')
      .order('created_at', { ascending: false })

    if (error) throw error
    return NextResponse.json({ leads: data ?? [] })
  } catch (err) {
    return toAdminErrorResponse(err)
  }
}

export async function PATCH(request: Request) {
  try {
    const { adminDb } = await requirePlatformAdmin()
    const body = await request.json().catch(() => null)
    if (!body?.id || !body?.status) {
      return NextResponse.json({ error: 'id and status are required' }, { status: 400 })
    }

    const { error } = await adminDb
      .from('demo_requests')
      .update({ status: body.status })
      .eq('id', body.id)

    if (error) throw error
    return NextResponse.json({ ok: true })
  } catch (err) {
    return toAdminErrorResponse(err)
  }
}
