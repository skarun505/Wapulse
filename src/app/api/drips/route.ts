import { NextResponse } from 'next/server';
import { getCurrentAccount, toErrorResponse } from '@/lib/auth/account';
import { enforceFeatureQuota } from '@/lib/billing/quota';

export async function GET() {
  try {
    const { supabase, accountId } = await getCurrentAccount();
    const { data, error } = await supabase
      .from('drip_sequences')
      .select('*, drip_sequence_steps(*)')
      .eq('account_id', accountId)
      .order('created_at', { ascending: false });

    if (error) {
      return NextResponse.json({ sequences: [], warning: error.message });
    }
    return NextResponse.json({ sequences: data ?? [] });
  } catch (err) {
    return toErrorResponse(err);
  }
}

export async function POST(request: Request) {
  try {
    const { supabase, accountId } = await getCurrentAccount();
    const gate = await enforceFeatureQuota(supabase, accountId, 'flows');
    if (gate) return gate;

    const body = (await request.json().catch(() => null)) as {
      name?: string;
      description?: string;
      steps?: Array<{ delay_hours: number; template_name: string; body_preview?: string }>;
    } | null;

    if (!body?.name?.trim()) {
      return NextResponse.json({ error: 'Sequence name is required' }, { status: 400 });
    }

    const { data: seq, error } = await supabase
      .from('drip_sequences')
      .insert({
        account_id: accountId,
        name: body.name.trim(),
        description: body.description?.trim() ?? null,
        status: 'draft',
      })
      .select()
      .single();

    if (error || !seq) {
      return NextResponse.json({ error: error?.message ?? 'Create failed' }, { status: 500 });
    }

    const steps = (body.steps ?? []).filter((s) => s.template_name?.trim());
    if (steps.length > 0) {
      await supabase.from('drip_sequence_steps').insert(
        steps.map((s, idx) => ({
          sequence_id: seq.id,
          step_order: idx + 1,
          delay_hours: Math.max(1, Math.round(Number(s.delay_hours || 24))),
          template_name: s.template_name.trim(),
          body_preview: s.body_preview?.trim() ?? null,
        })),
      );
    }

    return NextResponse.json({ sequence: seq }, { status: 201 });
  } catch (err) {
    return toErrorResponse(err);
  }
}
