import { NextResponse, type NextRequest } from 'next/server';
import { verifyDomainDns, sanitizeDomainInput } from '@/lib/domain-verifier';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  try {
    const rawDomain = request.nextUrl.searchParams.get('domain');

    if (!rawDomain) {
      return NextResponse.json({ ok: false, error: 'Missing domain parameter' }, { status: 400 });
    }

    const cleanDomain = sanitizeDomainInput(rawDomain);
    if (!cleanDomain) {
      return NextResponse.json(
        { ok: false, error: 'Invalid domain format', domain: rawDomain },
        { status: 400 }
      );
    }

    const result = await verifyDomainDns(cleanDomain);

    return NextResponse.json({
      ok: true,
      result,
    });
  } catch (err: unknown) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : 'Failed to verify custom domain' },
      { status: 500 }
    );
  }
}
