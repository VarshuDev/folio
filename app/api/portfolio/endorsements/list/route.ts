import { NextRequest, NextResponse } from 'next/server';
import { authenticateServerRequest } from '@/lib/publishing/auth';
import { getEndorsementRepository } from '@/lib/endorsements/repository';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    const auth = await authenticateServerRequest(req);
    if (!auth.ok) {
      return NextResponse.json(
        { ok: false, error: auth.error, code: 'unauthenticated' },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(req.url);
    const slug = searchParams.get('slug') || undefined;
    const statusParam = searchParams.get('status') as 'pending' | 'approved' | 'rejected' | null;

    const repo = getEndorsementRepository();
    const status = statusParam || undefined;
    const submissions = await repo.listSubmissionsForOwner(auth.userId, slug, status);

    return NextResponse.json({ ok: true, submissions });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Failed to fetch endorsements';
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}
