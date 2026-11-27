import { NextRequest, NextResponse } from 'next/server';
import { getEndorsementRepository } from '@/lib/endorsements/repository';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { submissionId, status } = body;

    if (!submissionId || (status !== 'approved' && status !== 'rejected')) {
      return NextResponse.json(
        { ok: false, error: 'submissionId and valid status (approved/rejected) are required' },
        { status: 400 }
      );
    }

    const repo = getEndorsementRepository();
    const updated = await repo.updateSubmissionStatus(submissionId, status);

    if (!updated) {
      return NextResponse.json({ ok: false, error: 'Submission not found' }, { status: 404 });
    }

    return NextResponse.json({ ok: true, message: `Submission marked as ${status}` });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Action failed';
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}
