import { NextResponse } from 'next/server';
import { createPlatformAdminClient } from '@/lib/admin/platform-auth';

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => null);
    if (!body?.name || !body?.email) {
      return NextResponse.json(
        { error: 'Name and email are required.' },
        { status: 400 },
      );
    }

    const adminDb = createPlatformAdminClient();
    const { error } = await adminDb.from('demo_requests').insert({
      name: String(body.name).trim(),
      email: String(body.email).trim(),
      company: body.company ? String(body.company).trim() : null,
      phone: body.phone ? String(body.phone).trim() : null,
      monthly_volume: body.monthly_volume ? String(body.monthly_volume).trim() : null,
      notes: body.notes ? String(body.notes).trim() : null,
      status: 'new',
    });

    if (error) throw error;
    return NextResponse.json({ ok: true });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to submit request';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
