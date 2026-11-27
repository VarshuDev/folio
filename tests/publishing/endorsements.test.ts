import test from 'node:test';
import assert from 'node:assert/strict';
import {
  InMemoryEndorsementRepository,
  EndorsementSubmitSchema,
} from '@/lib/endorsements/repository';

test('EndorsementRepository: createInvite and getInviteByToken', async () => {
  const repo = new InMemoryEndorsementRepository();

  // Create active invite
  const invite = await repo.createInvite('alex-dev', 'Alex Developer', 30);
  assert.ok(invite.token);
  assert.equal(invite.portfolioSlug, 'alex-dev');
  assert.equal(invite.creatorName, 'Alex Developer');
  assert.equal(invite.status, 'active');

  // Retrieve valid invite
  const retrieved = await repo.getInviteByToken(invite.token);
  assert.notEqual(retrieved, null);
  assert.equal(retrieved?.token, invite.token);

  // Non-existent token returns null
  const nonExistent = await repo.getInviteByToken('not-a-real-token-12345');
  assert.equal(nonExistent, null);
});

test('EndorsementRepository: submitEndorsement validation and rate limiting', async () => {
  const repo = new InMemoryEndorsementRepository();
  const invite = await repo.createInvite('sarah-design', 'Sarah Designer', 14);

  // 1. Successful submission
  const validResult = await repo.submitEndorsement({
    token: invite.token,
    author: 'Elena Rostova',
    role: 'Product Lead',
    company: 'Fintech Studio',
    text: 'Sarah is an outstanding product designer who delivers beautiful, accessible experiences.',
    link: 'https://linkedin.com/in/elena-rostova',
  });
  assert.equal(validResult.ok, true);
  if (validResult.ok) {
    assert.equal(validResult.submission.author, 'Elena Rostova');
    assert.equal(validResult.submission.status, 'pending');
    assert.equal(validResult.submission.portfolioSlug, 'sarah-design');
  }

  // 2. Short recommendation (<10 chars) fails validation
  const shortResult = await repo.submitEndorsement({
    token: invite.token,
    author: 'Bob',
    role: '',
    company: '',
    text: 'Great job',
    link: '',
  });
  assert.equal(shortResult.ok, false);
  if (!shortResult.ok) {
    assert.equal(shortResult.code, 'validation_failed');
  }

  // 3. Invalid token fails
  const invalidTokenResult = await repo.submitEndorsement({
    token: 'invalid-token',
    author: 'Test User',
    role: '',
    company: '',
    text: 'A sufficiently long recommendation text.',
    link: '',
  });
  assert.equal(invalidTokenResult.ok, false);
  if (!invalidTokenResult.ok) {
    assert.equal(invalidTokenResult.code, 'invalid_token');
  }

  // 4. Rate limiting: test spam protection
  const testIp = '192.168.1.100';
  for (let i = 0; i < 5; i++) {
    await repo.submitEndorsement(
      {
        token: invite.token,
        author: `User ${i}`,
        role: 'Peer',
        company: 'Company',
        text: 'This is a great peer endorsement of high quality and craftsmanship.',
        link: '',
      },
      testIp
    );
  }
  // 6th should be rate-limited
  const rateLimitedResult = await repo.submitEndorsement(
    {
      token: invite.token,
      author: 'Spam User',
      role: 'Bot',
      company: '',
      text: 'This should trigger the rate limit error response.',
      link: '',
    },
    testIp
  );
  assert.equal(rateLimitedResult.ok, false);
  if (!rateLimitedResult.ok) {
    assert.equal(rateLimitedResult.code, 'rate_limited');
  }
});

test('EndorsementRepository: listing and status updates', async () => {
  const repo = new InMemoryEndorsementRepository();
  const invite = await repo.createInvite('jordan-eng', 'Jordan', 7);

  const subRes = await repo.submitEndorsement({
    token: invite.token,
    author: 'Marcus Vance',
    role: 'Principal Architect',
    company: 'Cloud Corp',
    text: 'Jordan wrote some of our most critical distributed services with impeccable tests.',
    link: '',
  });
  assert.equal(subRes.ok, true);
  if (!subRes.ok) return;

  const submissionId = subRes.submission.id;

  // List pending
  const pending = await repo.listSubmissions('jordan-eng', 'pending');
  assert.equal(pending.length, 1);
  assert.equal(pending[0].author, 'Marcus Vance');

  // Update to approved
  const updated = await repo.updateSubmissionStatus(submissionId, 'approved');
  assert.equal(updated, true);

  // Now pending is empty, approved has 1
  const pendingAfter = await repo.listSubmissions('jordan-eng', 'pending');
  assert.equal(pendingAfter.length, 0);

  const approved = await repo.listSubmissions('jordan-eng', 'approved');
  assert.equal(approved.length, 1);
  assert.equal(approved[0].status, 'approved');
});
