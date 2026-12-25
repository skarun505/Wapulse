import { NextResponse } from 'next/server';
import { getCurrentAccount, toErrorResponse } from '@/lib/auth/account';

export async function GET() {
  try {
    const { supabase, accountId } = await getCurrentAccount();
    const { data, error } = await supabase
      .from('contact_segments')
      .select('id, name, filters, created_at, updated_at')
      .eq('account_id', accountId)
      .order('created_at', { ascending: false });

    if (error) {
      return NextResponse.json({ segments: [], warning: error.message });
    }
    return NextResponse.json({ segments: data ?? [] });
  } catch (err) {
    return toErrorResponse(err);
  }
}

export async function POST(request: Request) {
  try {
    const { supabase, userId, accountId } = await getCurrentAccount();
    const body = (await request.json().catch(() => null)) as {
      name?: string;
      filters?: Record<string, unknown>;
    } | null;

    if (!body?.name?.trim()) {
      return NextResponse.json({ error: 'Segment name is required' }, { status: 400 });
    }

    const { data, error } = await supabase
      .from('contact_segments')
      .insert({
        account_id: accountId,
        created_by: userId,
        name: body.name.trim(),
        filters: body.filters ?? {},
      })
      .select('id, name, filters, created_at, updated_at')
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
    return NextResponse.json({ segment: data }, { status: 201 });
  } catch (err) {
    return toErrorResponse(err);
  }
}

export async function DELETE(request: Request) {
  try {
    const { supabase, accountId } = await getCurrentAccount();
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    if (!id) {
      return NextResponse.json({ error: 'Missing segment id' }, { status: 400 });
    }
    await supabase
      .from('contact_segments')
      .delete()
      .eq('id', id)
      .eq('account_id', accountId);

    return NextResponse.json({ ok: true });
  } catch (err) {
    return toErrorResponse(err);
  }
}
