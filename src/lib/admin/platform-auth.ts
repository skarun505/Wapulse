import { createClient as createServiceClient, type SupabaseClient } from '@supabase/supabase-js'
import { NextResponse } from 'next/server'
import { createClient as createServerClient } from '@/lib/supabase/server'

export function createPlatformAdminClient(): SupabaseClient {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !key) {
    throw new Error('Missing Supabase URL or service-role key')
  }
  return createServiceClient(url, key, {
    auth: { autoRefreshToken: false, persistSession: false },
  })
}

export async function isUserPlatformAdmin(
  userId: string,
  email?: string | null,
): Promise<boolean> {
  const allowList = (process.env.PLATFORM_ADMIN_EMAILS ?? '')
    .split(',')
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean)

  if (email && allowList.includes(email.toLowerCase())) {
    return true
  }

  const adminDb = createPlatformAdminClient()
  const { data } = await adminDb
    .from('platform_admins')
    .select('user_id')
    .eq('user_id', userId)
    .maybeSingle()

  return Boolean(data)
}

export async function requirePlatformAdmin() {
  const supabase = await createServerClient()
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser()

  if (error || !user) {
    throw NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const ok = await isUserPlatformAdmin(user.id, user.email)
  if (!ok) {
    throw NextResponse.json({ error: 'Forbidden: Super Admin access required' }, { status: 403 })
  }

  return { user, adminDb: createPlatformAdminClient() }
}

export function toAdminErrorResponse(err: unknown) {
  if (err instanceof NextResponse) return err
  const message = err instanceof Error ? err.message : 'Internal server error'
  return NextResponse.json({ error: message }, { status: 500 })
}
