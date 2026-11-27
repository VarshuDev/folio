import { NextRequest, NextResponse } from 'next/server';
import { getEndorsementRepository, EndorsementSubmitSchema } from '@/lib/endorsements/repository';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = EndorsementSubmitSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { ok: false, error: parsed.error.issues[0]?.message || 'Validation failed' },
        { status: 400 }
      );
    }

    const clientIp =
      req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
      req.headers.get('x-real-ip') ||
      '127.0.0.1';

    const repo = getEndorsementRepository();
    const result = await repo.submitEndorsement(parsed.data, clientIp);

    if (!result.ok) {
      const statusCode =
        result.code === 'rate_limited' ? 429 : result.code === 'validation_failed' ? 400 : 404;
      return NextResponse.json({ ok: false, error: result.error, code: result.code }, { status: statusCode });
    }

    return NextResponse.json({
      ok: true,
      submissionId: result.submission.id,
      message: 'Endorsement submitted successfully.',
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Submission failed';
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}
