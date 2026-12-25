import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { isUserPlatformAdmin } from '@/lib/admin/platform-auth'

export async function GET() {
  try {
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ isPlatformAdmin: false })
    }

    const isPlatformAdmin = await isUserPlatformAdmin(user.id, user.email)
    return NextResponse.json({ isPlatformAdmin })
  } catch {
    return NextResponse.json({ isPlatformAdmin: false })
  }
}
