import { NextResponse, type NextRequest } from 'next/server';
import type { Result } from '@/lib/arcade/service';

/** The caller's network address, used only for the hourly rate limit (hashed). */
export function clientIp(req: NextRequest): string {
  return (
    req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    req.headers.get('x-real-ip') ||
    'unknown'
  );
}

/** Scores change all the time, so nothing here is cached. */
export function json(body: unknown, status = 200): NextResponse {
  return NextResponse.json(body, { status, headers: { 'Cache-Control': 'no-store' } });
}

export function reply<T>(r: Result<T>): NextResponse {
  if (!r.ok) return json({ error: r.error }, r.status);
  const { ok: _ok, ...rest } = r as { ok: true } & T;
  return json(rest);
}

/** Read a small JSON body; anything bigger than 2 KB or not JSON is an empty object. */
export async function body(req: NextRequest): Promise<Record<string, unknown>> {
  try {
    const text = await req.text();
    if (text.length > 2048) return {};
    const v = JSON.parse(text);
    return v && typeof v === 'object' ? v : {};
  } catch {
    return {};
  }
}

/** Any failure talking to Upstash: say so plainly, keep the details in the logs. */
export function failed(err: unknown): NextResponse {
  console.error('[arcade]', err);
  return json({ error: 'High scores are not reachable right now' }, 502);
}
