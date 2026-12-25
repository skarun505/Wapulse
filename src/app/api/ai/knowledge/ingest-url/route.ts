import { NextResponse } from 'next/server';
import { getCurrentAccount, toErrorResponse } from '@/lib/auth/account';

function isBlockedHost(hostname: string): boolean {
  const lower = hostname.toLowerCase();
  if (
    lower === 'localhost' ||
    lower === '127.0.0.1' ||
    lower === '::1' ||
    lower.endsWith('.local') ||
    lower.endsWith('.internal') ||
    /^10\./.test(lower) ||
    /^192\.168\./.test(lower) ||
    /^172\.(1[6-9]|2\d|3[0-1])\./.test(lower) ||
    /^169\.254\./.test(lower)
  ) {
    return true;
  }
  return false;
}

function htmlToPlainText(html: string): string {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 12000);
}

export async function POST(request: Request) {
  try {
    await getCurrentAccount();
    const body = (await request.json().catch(() => null)) as { url?: string } | null;
    if (!body?.url) {
      return NextResponse.json({ error: 'URL is required' }, { status: 400 });
    }

    let parsed: URL;
    try {
      parsed = new URL(body.url);
      if (!['http:', 'https:'].includes(parsed.protocol)) {
        throw new Error('Only http/https allowed');
      }
    } catch {
      return NextResponse.json({ error: 'Invalid URL' }, { status: 400 });
    }

    if (isBlockedHost(parsed.hostname)) {
      return NextResponse.json({ error: 'Private or local hosts are not permitted' }, { status: 400 });
    }

    const res = await fetch(parsed.toString(), {
      signal: AbortSignal.timeout(8000),
      headers: { 'User-Agent': 'WaPulseKnowledgeBot/1.0' },
    });

    if (!res.ok) {
      return NextResponse.json(
        { error: `Failed to fetch URL (HTTP ${res.status})` },
        { status: 502 },
      );
    }

    const html = await res.text();
    const content = htmlToPlainText(html);
    if (!content) {
      return NextResponse.json({ error: 'No readable text found at URL' }, { status: 422 });
    }

    return NextResponse.json({
      source_url: parsed.toString(),
      title: parsed.hostname,
      content,
      characters: content.length,
    });
  } catch (err) {
    return toErrorResponse(err);
  }
}
