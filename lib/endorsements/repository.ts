import { z } from 'zod';
import { randomUUID } from 'node:crypto';

export interface EndorsementInvite {
  token: string;
  ownerId: string;
  portfolioSlug: string;
  creatorName: string;
  createdAt: string;
  expiresAt: string;
  status: 'active' | 'used' | 'revoked';
}

export interface EndorsementSubmission {
  id: string;
  token: string;
  ownerId: string;
  portfolioSlug: string;
  author: string;
  role: string;
  company: string;
  text: string;
  link: string;
  submittedAt: string;
  status: 'pending' | 'approved' | 'rejected';
}

export const EndorsementInviteCreateSchema = z.object({
  portfolioSlug: z.string().min(1).max(100),
  creatorName: z.string().max(120).default('Portfolio Creator'),
  validDays: z.number().int().min(1).max(90).default(30),
});

export const EndorsementSubmitSchema = z.object({
  token: z.string().min(1).max(100),
  author: z.string().min(1, 'Name is required').max(120),
  role: z.string().max(180).default(''),
  company: z.string().max(120).default(''),
  text: z.string().min(10, 'Recommendation text must be at least 10 characters').max(3000),
  link: z.string().max(500).default(''),
});

export interface IEndorsementRepository {
  createInvite(
    ownerId: string,
    portfolioSlug: string,
    creatorName?: string,
    validDays?: number
  ): Promise<EndorsementInvite>;
  getInviteByToken(token: string): Promise<EndorsementInvite | null>;
  submitEndorsement(
    data: z.infer<typeof EndorsementSubmitSchema>,
    clientIp?: string
  ): Promise<
    | { ok: true; submission: EndorsementSubmission }
    | { ok: false; error: string; code: 'invalid_token' | 'expired' | 'rate_limited' | 'validation_failed' }
  >;
  listSubmissionsForOwner(
    ownerId: string,
    portfolioSlug?: string,
    status?: 'pending' | 'approved' | 'rejected'
  ): Promise<EndorsementSubmission[]>;
  updateSubmissionStatusForOwner(
    submissionId: string,
    ownerId: string,
    status: 'approved' | 'rejected'
  ): Promise<'updated' | 'not_found' | 'forbidden'>;
  clear(): void;
}

export class InMemoryEndorsementRepository implements IEndorsementRepository {
  private invites = new Map<string, EndorsementInvite>();
  private submissions = new Map<string, EndorsementSubmission>();
  private rateLimitMap = new Map<string, { count: number; expiresAt: number }>();

  clear(): void {
    this.invites.clear();
    this.submissions.clear();
    this.rateLimitMap.clear();
  }

  async createInvite(
    ownerId: string,
    portfolioSlug: string,
    creatorName: string = 'Portfolio Creator',
    validDays: number = 30
  ): Promise<EndorsementInvite> {
    const token = randomUUID().replace(/-/g, '').slice(0, 24);
    const now = new Date();
    const expiresAt = new Date(now.getTime() + validDays * 24 * 60 * 60 * 1000);

    const invite: EndorsementInvite = {
      token,
      ownerId,
      portfolioSlug: portfolioSlug.toLowerCase(),
      creatorName,
      createdAt: now.toISOString(),
      expiresAt: expiresAt.toISOString(),
      status: 'active',
    };

    this.invites.set(token, invite);
    return invite;
  }

  async getInviteByToken(token: string): Promise<EndorsementInvite | null> {
    const invite = this.invites.get(token);
    if (!invite) return null;

    if (new Date(invite.expiresAt).getTime() < Date.now()) {
      return null;
    }

    return invite;
  }

  async submitEndorsement(
    data: z.infer<typeof EndorsementSubmitSchema>,
    clientIp: string = 'global'
  ): Promise<
    | { ok: true; submission: EndorsementSubmission }
    | { ok: false; error: string; code: 'invalid_token' | 'expired' | 'rate_limited' | 'validation_failed' }
  > {
    const parsed = EndorsementSubmitSchema.safeParse(data);
    if (!parsed.success) {
      return {
        ok: false,
        error: parsed.error.issues[0]?.message || 'Validation failed',
        code: 'validation_failed',
      };
    }

    const invite = this.invites.get(parsed.data.token);
    if (!invite || invite.status === 'revoked') {
      return {
        ok: false,
        error: 'Invalid or missing endorsement invitation token.',
        code: 'invalid_token',
      };
    }

    if (new Date(invite.expiresAt).getTime() < Date.now()) {
      return {
        ok: false,
        error: 'This endorsement invitation has expired.',
        code: 'expired',
      };
    }

    // Rate limiting: max 5 submissions per token/IP per 10 minutes
    const rateKey = `${clientIp}:${invite.token}`;
    const now = Date.now();
    const record = this.rateLimitMap.get(rateKey);

    if (record) {
      if (record.expiresAt > now) {
        if (record.count >= 5) {
          return {
            ok: false,
            error: 'Too many submissions. Please wait before submitting again.',
            code: 'rate_limited',
          };
        }
        record.count += 1;
      } else {
        this.rateLimitMap.set(rateKey, { count: 1, expiresAt: now + 10 * 60 * 1000 });
      }
    } else {
      this.rateLimitMap.set(rateKey, { count: 1, expiresAt: now + 10 * 60 * 1000 });
    }

    const submission: EndorsementSubmission = {
      id: randomUUID(),
      token: invite.token,
      ownerId: invite.ownerId,
      portfolioSlug: invite.portfolioSlug,
      author: parsed.data.author.trim(),
      role: parsed.data.role.trim(),
      company: parsed.data.company.trim(),
      text: parsed.data.text.trim(),
      link: parsed.data.link.trim(),
      submittedAt: new Date().toISOString(),
      status: 'pending',
    };

    this.submissions.set(submission.id, submission);
    return { ok: true, submission };
  }

  async listSubmissionsForOwner(
    ownerId: string,
    portfolioSlug?: string,
    status?: 'pending' | 'approved' | 'rejected'
  ): Promise<EndorsementSubmission[]> {
    const targetSlug = portfolioSlug ? portfolioSlug.toLowerCase() : null;
    const results: EndorsementSubmission[] = [];

    for (const sub of this.submissions.values()) {
      if (sub.ownerId !== ownerId) continue;
      if (targetSlug && sub.portfolioSlug !== targetSlug) continue;
      if (status && sub.status !== status) continue;
      results.push(sub);
    }

    return results.sort((a, b) => new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime());
  }

  async updateSubmissionStatusForOwner(
    submissionId: string,
    ownerId: string,
    status: 'approved' | 'rejected'
  ): Promise<'updated' | 'not_found' | 'forbidden'> {
    const sub = this.submissions.get(submissionId);
    if (!sub) return 'not_found';
    if (sub.ownerId !== ownerId) return 'forbidden';
    sub.status = status;
    return 'updated';
  }
}

// Global singleton instance persisted across Next.js route worker reloads
const globalForEndorsements = globalThis as unknown as {
  endorsementRepo?: IEndorsementRepository;
};

export function getEndorsementRepository(): IEndorsementRepository {
  if (!globalForEndorsements.endorsementRepo) {
    globalForEndorsements.endorsementRepo = new InMemoryEndorsementRepository();
  }
  return globalForEndorsements.endorsementRepo;
}

export function resetEndorsementRepository(): void {
  if (globalForEndorsements.endorsementRepo) {
    globalForEndorsements.endorsementRepo.clear();
  }
}
