import { NextResponse, type NextRequest } from 'next/server';
import { authenticateServerRequest } from '@/lib/publishing/auth';
import { verifyDomainDns, sanitizeDomainInput } from '@/lib/domain-verifier';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  try {
    const auth = await authenticateServerRequest(request);
    if (!auth.ok) {
      return NextResponse.json(
        { ok: false, error: auth.error, code: 'unauthenticated' },
        { status: 401 }
      );
    }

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
