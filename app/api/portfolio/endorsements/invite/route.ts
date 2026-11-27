import { NextRequest, NextResponse } from 'next/server';
import { getEndorsementRepository, EndorsementInviteCreateSchema } from '@/lib/endorsements/repository';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = EndorsementInviteCreateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { ok: false, error: parsed.error.issues[0]?.message || 'Invalid parameters' },
        { status: 400 }
      );
    }

    const repo = getEndorsementRepository();
    const invite = await repo.createInvite(
      parsed.data.portfolioSlug,
      parsed.data.creatorName,
      parsed.data.validDays
    );

    return NextResponse.json({
      ok: true,
      token: invite.token,
      inviteUrl: `/endorse/${invite.token}`,
      expiresAt: invite.expiresAt,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Failed to create invite';
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const token = searchParams.get('token');
    if (!token) {
      return NextResponse.json({ ok: false, error: 'Token is required' }, { status: 400 });
    }

    const repo = getEndorsementRepository();
    const invite = await repo.getInviteByToken(token);
    if (!invite) {
      return NextResponse.json({ ok: false, error: 'Invite token is invalid or expired' }, { status: 404 });
    }

    return NextResponse.json({
      ok: true,
      invite: {
        token: invite.token,
        creatorName: invite.creatorName,
        portfolioSlug: invite.portfolioSlug,
        expiresAt: invite.expiresAt,
      },
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Internal error';
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}
