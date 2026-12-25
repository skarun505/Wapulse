import { NextResponse } from 'next/server';
import { createPlatformAdminClient } from '@/lib/admin/platform-auth';

export async function GET(
  request: Request,
  context: { params: Promise<{ slug: string }> },
) {
  const { slug } = await context.params;
  if (!slug || !/^[a-zA-Z0-9_-]{4,32}$/.test(slug)) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 });
  }

  try {
    const adminDb = createPlatformAdminClient();
    const { data: link } = await adminDb
      .from('short_links')
      .select('id, target_url, click_count')
      .eq('slug', slug)
      .maybeSingle();

    if (!link?.target_url) {
      return NextResponse.json({ error: 'Short link not found' }, { status: 404 });
    }

    void adminDb
      .from('short_links')
      .update({ click_count: (link.click_count ?? 0) + 1 })
      .eq('id', link.id);

    void adminDb.from('short_link_clicks').insert({
      link_id: link.id,
      user_agent: request.headers.get('user-agent')?.slice(0, 300) ?? null,
      referrer: request.headers.get('referer')?.slice(0, 300) ?? null,
    });

    return NextResponse.redirect(link.target_url, { status: 302 });
  } catch {
    return NextResponse.json({ error: 'Redirect failed' }, { status: 500 });
  }
}
