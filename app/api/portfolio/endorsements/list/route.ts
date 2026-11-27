import { NextRequest, NextResponse } from 'next/server';
import { getEndorsementRepository } from '@/lib/endorsements/repository';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const slug = searchParams.get('slug');
    const statusParam = searchParams.get('status') as 'pending' | 'approved' | 'rejected' | null;

    if (!slug) {
      return NextResponse.json({ ok: false, error: 'slug parameter is required' }, { status: 400 });
    }

    const repo = getEndorsementRepository();
    const status = statusParam || undefined;
    const submissions = await repo.listSubmissions(slug, status);

    return NextResponse.json({ ok: true, submissions });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Failed to fetch endorsements';
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}
