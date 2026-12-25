import { NextResponse } from 'next/server'
import { requirePlatformAdmin, toAdminErrorResponse } from '@/lib/admin/platform-auth'

export async function GET() {
  try {
    const { adminDb } = await requirePlatformAdmin()
    const { data, error } = await adminDb
      .from('plans')
      .select('*')
      .order('sort_order', { ascending: true })

    if (error) throw error
    return NextResponse.json({ plans: data ?? [] })
  } catch (err) {
    return toAdminErrorResponse(err)
  }
}

export async function PATCH(request: Request) {
  try {
    const { adminDb } = await requirePlatformAdmin()
    const body = await request.json().catch(() => null)
    if (!body?.id) {
      return NextResponse.json({ error: 'Plan id is required' }, { status: 400 })
    }

    const { error } = await adminDb
      .from('plans')
      .update({
        price_monthly_cents: Number(body.price_monthly_cents ?? 0),
        price_annual_cents: Number(body.price_annual_cents ?? 0),
        max_agents: Number(body.max_agents ?? 2),
        max_contacts: Number(body.max_contacts ?? 1000),
        max_monthly_messages: Number(body.max_monthly_messages ?? 5000),
        ai_enabled: Boolean(body.ai_enabled),
        flows_enabled: Boolean(body.flows_enabled),
      })
      .eq('id', body.id)

    if (error) throw error
    return NextResponse.json({ ok: true })
  } catch (err) {
    return toAdminErrorResponse(err)
  }
}
