import { NextResponse } from 'next/server'
import { requirePlatformAdmin, toAdminErrorResponse } from '@/lib/admin/platform-auth'

export async function GET(request: Request) {
  try {
    const { adminDb } = await requirePlatformAdmin()
    const { searchParams } = new URL(request.url)
    const days = Math.min(90, Math.max(7, Number(searchParams.get('days') ?? 30)))
    const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString()

    const [
      messagesRes,
      accountsRes,
      broadcastsRes,
      subsRes,
      plansRes,
      contactsRes,
      flowsRes,
    ] = await Promise.all([
      adminDb
        .from('messages')
        .select('created_at, sender_type, account_id')
        .gte('created_at', since)
        .limit(10000),
      adminDb
        .from('accounts')
        .select('id, name, created_at')
        .order('created_at', { ascending: false }),
      adminDb
        .from('broadcasts')
        .select('id, account_id, total_recipients, sent_count, delivered_count, read_count, replied_count, failed_count, created_at')
        .order('created_at', { ascending: false })
        .limit(500),
      adminDb
        .from('account_subscriptions')
        .select('account_id, plan_id, status'),
      adminDb
        .from('plans')
        .select('id, name, price_monthly_cents'),
      adminDb
        .from('contacts')
        .select('account_id')
        .limit(10000),
      adminDb
        .from('flows')
        .select('account_id, status')
        .limit(2000),
    ])

    // Build daily message series
    const dayMap = new Map<string, { date: string; inbound: number; outbound: number }>()
    for (let i = days - 1; i >= 0; i--) {
      const d = new Date(Date.now() - i * 24 * 60 * 60 * 1000)
      const key = d.toISOString().slice(0, 10)
      dayMap.set(key, { date: key, inbound: 0, outbound: 0 })
    }

    const messagesByAccount = new Map<string, number>()
    let inboundTotal = 0
    let outboundTotal = 0

    for (const m of messagesRes.data ?? []) {
      const key = m.created_at?.slice(0, 10)
      const isCustomer = m.sender_type === 'contact' || m.sender_type === 'customer'
      if (isCustomer) inboundTotal += 1
      else outboundTotal += 1

      if (key && dayMap.has(key)) {
        const entry = dayMap.get(key)!
        if (isCustomer) entry.inbound += 1
        else entry.outbound += 1
      }
      if (m.account_id) {
        messagesByAccount.set(m.account_id, (messagesByAccount.get(m.account_id) ?? 0) + 1)
      }
    }

    // Contacts & flows per account
    const contactsByAccount = new Map<string, number>()
    for (const c of contactsRes.data ?? []) {
      if (c.account_id) {
        contactsByAccount.set(c.account_id, (contactsByAccount.get(c.account_id) ?? 0) + 1)
      }
    }

    const flowsByAccount = new Map<string, number>()
    for (const f of flowsRes.data ?? []) {
      if (f.account_id) {
        flowsByAccount.set(f.account_id, (flowsByAccount.get(f.account_id) ?? 0) + 1)
      }
    }

    // Broadcast totals
    let bSent = 0
    let bDelivered = 0
    let bRead = 0
    let bReplied = 0
    let bFailed = 0
    for (const b of broadcastsRes.data ?? []) {
      bSent += b.sent_count ?? 0
      bDelivered += b.delivered_count ?? 0
      bRead += b.read_count ?? 0
      bReplied += b.replied_count ?? 0
      bFailed += b.failed_count ?? 0
    }

    // MRR & Plan distribution
    const planMap = new Map((plansRes.data ?? []).map((p) => [p.id, p]))
    const planCounts = new Map<string, number>()
    let estimatedMrrCents = 0
    let activeCount = 0
    let trialingCount = 0
    let suspendedCount = 0

    for (const s of subsRes.data ?? []) {
      planCounts.set(s.plan_id, (planCounts.get(s.plan_id) ?? 0) + 1)
      if (s.status === 'active') {
        activeCount += 1
        estimatedMrrCents += planMap.get(s.plan_id)?.price_monthly_cents ?? 0
      } else if (s.status === 'trialing') {
        trialingCount += 1
      } else if (s.status === 'suspended') {
        suspendedCount += 1
      }
    }

    const planDistribution = Array.from(planCounts.entries()).map(([id, count]) => ({
      plan: planMap.get(id)?.name ?? id,
      count,
    }))

    const subByAccount = new Map((subsRes.data ?? []).map((s) => [s.account_id, s]))
    const topWorkspaces = (accountsRes.data ?? [])
      .map((a) => ({
        id: a.id,
        name: a.name,
        plan: subByAccount.get(a.id)?.plan_id ?? 'starter',
        status: subByAccount.get(a.id)?.status ?? 'trialing',
        messages: messagesByAccount.get(a.id) ?? 0,
        contacts: contactsByAccount.get(a.id) ?? 0,
        flows: flowsByAccount.get(a.id) ?? 0,
      }))
      .sort((a, b) => b.messages - a.messages || b.contacts - a.contacts)
      .slice(0, 15)

    return NextResponse.json({
      days,
      messageSeries: Array.from(dayMap.values()),
      totals: {
        inbound: inboundTotal,
        outbound: outboundTotal,
        broadcastSent: bSent,
        broadcastDelivered: bDelivered,
        broadcastRead: bRead,
        broadcastReplied: bReplied,
        broadcastFailed: bFailed,
        estimatedMrrCents,
        activeCount,
        trialingCount,
        suspendedCount,
      },
      planDistribution,
      topWorkspaces,
    })
  } catch (err) {
    return toAdminErrorResponse(err)
  }
}
