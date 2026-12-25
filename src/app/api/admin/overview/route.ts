import { NextResponse } from 'next/server'
import { requirePlatformAdmin, toAdminErrorResponse } from '@/lib/admin/platform-auth'
import { getPlatformAiFallback } from '@/lib/ai/config'

export async function GET() {
  try {
    const { adminDb } = await requirePlatformAdmin()

    const [
      accountsRes,
      profilesRes,
      contactsRes,
      messagesRes,
      broadcastsRes,
      wabaRes,
      leadsRes,
      recentAccountsRes,
    ] = await Promise.all([
      adminDb.from('accounts').select('id', { count: 'exact', head: true }),
      adminDb.from('profiles').select('user_id', { count: 'exact', head: true }),
      adminDb.from('contacts').select('id', { count: 'exact', head: true }),
      adminDb.from('messages').select('id', { count: 'exact', head: true }),
      adminDb.from('broadcasts').select('id', { count: 'exact', head: true }),
      adminDb
        .from('whatsapp_config')
        .select('id', { count: 'exact', head: true })
        .eq('is_connected', true),
      adminDb
        .from('demo_requests')
        .select('id', { count: 'exact', head: true })
        .eq('status', 'new'),
      adminDb
        .from('accounts')
        .select('id, name, created_at')
        .order('created_at', { ascending: false })
        .limit(8),
    ])

    const platformAi = getPlatformAiFallback()

    return NextResponse.json({
      stats: {
        totalAccounts: accountsRes.count ?? 0,
        totalUsers: profilesRes.count ?? 0,
        totalContacts: contactsRes.count ?? 0,
        totalMessages: messagesRes.count ?? 0,
        totalBroadcasts: broadcastsRes.count ?? 0,
        connectedWabas: wabaRes.count ?? 0,
        newDemoLeads: leadsRes.count ?? 0,
      },
      platformAi: platformAi
        ? {
            configured: true,
            provider: platformAi.provider,
            model: platformAi.model,
          }
        : { configured: false, provider: null, model: null },
      recentAccounts: recentAccountsRes.data ?? [],
    })
  } catch (err) {
    return toAdminErrorResponse(err)
  }
}
