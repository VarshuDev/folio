import { NextRequest, NextResponse } from 'next/server';
import { authenticateServerRequest } from '@/lib/publishing/auth';
import { getEndorsementRepository } from '@/lib/endorsements/repository';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  try {
    const auth = await authenticateServerRequest(req);
    if (!auth.ok) {
      return NextResponse.json(
        { ok: false, error: auth.error, code: 'unauthenticated' },
        { status: 401 }
      );
    }

    const body = await req.json();
    const { submissionId, status } = body;

    if (!submissionId || (status !== 'approved' && status !== 'rejected')) {
      return NextResponse.json(
        { ok: false, error: 'submissionId and valid status (approved/rejected) are required' },
        { status: 400 }
      );
    }

    const repo = getEndorsementRepository();
    const outcome = await repo.updateSubmissionStatusForOwner(submissionId, auth.userId, status);

    if (outcome === 'not_found') {
      return NextResponse.json({ ok: false, error: 'Submission not found' }, { status: 404 });
    }
    if (outcome === 'forbidden') {
      return NextResponse.json(
        { ok: false, error: 'Forbidden: You do not own this endorsement submission.', code: 'forbidden' },
        { status: 403 }
      );
    }

    return NextResponse.json({ ok: true, message: `Submission marked as ${status}` });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Action failed';
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}
