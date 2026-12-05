import test from 'node:test';
import assert from 'node:assert/strict';
import { NextRequest } from 'next/server';
import {
  InMemoryEndorsementRepository,
  getEndorsementRepository,
  resetEndorsementRepository,
} from '@/lib/endorsements/repository';
import { POST as invitePost, GET as inviteGet } from '@/app/api/portfolio/endorsements/invite/route';
import { GET as listGet } from '@/app/api/portfolio/endorsements/list/route';
import { POST as actionPost } from '@/app/api/portfolio/endorsements/action/route';
import { POST as submitPost } from '@/app/api/portfolio/endorsements/submit/route';

test('EndorsementRepository: createInvite and getInviteByToken', async () => {
  const repo = new InMemoryEndorsementRepository();

  // Create active invite scoped to owner-1
  const invite = await repo.createInvite('owner-1', 'alex-dev', 'Alex Developer', 30);
  assert.ok(invite.token);
  assert.equal(invite.ownerId, 'owner-1');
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
  const invite = await repo.createInvite('owner-2', 'sarah-design', 'Sarah Designer', 14);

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
    assert.equal(validResult.submission.ownerId, 'owner-2');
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

test('EndorsementRepository: owner-scoped listing and cross-user isolation', async () => {
  const repo = new InMemoryEndorsementRepository();
  const invite = await repo.createInvite('owner-jordan', 'jordan-eng', 'Jordan', 7);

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

  // Another user sees nothing even if querying jordan-eng slug
  const otherPending = await repo.listSubmissionsForOwner('owner-attacker', 'jordan-eng', 'pending');
  assert.equal(otherPending.length, 0);

  // Another user cannot approve Jordan's submission
  const forbiddenOutcome = await repo.updateSubmissionStatusForOwner(submissionId, 'owner-attacker', 'approved');
  assert.equal(forbiddenOutcome, 'forbidden');

  // Owner lists pending
  const pending = await repo.listSubmissionsForOwner('owner-jordan', 'jordan-eng', 'pending');
  assert.equal(pending.length, 1);
  assert.equal(pending[0].author, 'Marcus Vance');

  // Owner updates to approved
  const updated = await repo.updateSubmissionStatusForOwner(submissionId, 'owner-jordan', 'approved');
  assert.equal(updated, 'updated');

  // Now pending is empty, approved has 1
  const pendingAfter = await repo.listSubmissionsForOwner('owner-jordan', 'jordan-eng', 'pending');
  assert.equal(pendingAfter.length, 0);

  const approved = await repo.listSubmissionsForOwner('owner-jordan', 'jordan-eng', 'approved');
  assert.equal(approved.length, 1);
  assert.equal(approved[0].status, 'approved');
});

test('Endorsement API routes enforce authentication and ownership boundaries', async () => {
  resetEndorsementRepository();

  // 1. Anonymous invite creation fails with 401
  const anonInvite = await invitePost(
    new NextRequest('http://localhost/api/portfolio/endorsements/invite', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ portfolioSlug: 'alice', creatorName: 'Alice' }),
    })
  );
  assert.equal(anonInvite.status, 401);

  // 2. Anonymous inbox list fails with 401
  const anonList = await listGet(
    new NextRequest('http://localhost/api/portfolio/endorsements/list?slug=alice')
  );
  assert.equal(anonList.status, 401);

  // 3. Anonymous action fails with 401
  const anonAction = await actionPost(
    new NextRequest('http://localhost/api/portfolio/endorsements/action', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ submissionId: 'sub-1', status: 'approved' }),
    })
  );
  assert.equal(anonAction.status, 401);

  // 4. Authenticated owner creates invite
  const ownerHeaders = {
    'Content-Type': 'application/json',
    Authorization: 'Bearer test-owner-alice',
    'x-folio-test-user-id': 'owner-alice',
  };
  const authInviteRes = await invitePost(
    new NextRequest('http://localhost/api/portfolio/endorsements/invite', {
      method: 'POST',
      headers: ownerHeaders,
      body: JSON.stringify({ portfolioSlug: 'alice', creatorName: 'Alice', validDays: 14 }),
    })
  );
  assert.equal(authInviteRes.status, 200);
  const invitePayload = await authInviteRes.json();
  assert.equal(invitePayload.ok, true);
  assert.ok(invitePayload.token);

  // 5. Public recommender can GET invite & POST submission without auth
  const publicLookup = await inviteGet(
    new NextRequest(`http://localhost/api/portfolio/endorsements/invite?token=${invitePayload.token}`)
  );
  assert.equal(publicLookup.status, 200);

  const submitRes = await submitPost(
    new NextRequest('http://localhost/api/portfolio/endorsements/submit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        token: invitePayload.token,
        author: 'Prof. Lin',
        role: 'Advisor',
        company: 'MIT',
        text: 'Alice consistently demonstrated top-tier systems engineering leadership.',
      }),
    })
  );
  assert.equal(submitRes.status, 200);
  const submitJson = await submitRes.json();
  assert.ok(submitJson.submissionId);

  // 6. Another user sees zero items and gets 403 on action
  const malloryHeaders = {
    'Content-Type': 'application/json',
    Authorization: 'Bearer test-mallory',
    'x-folio-test-user-id': 'mallory',
  };
  const malloryList = await listGet(
    new NextRequest('http://localhost/api/portfolio/endorsements/list?slug=alice', {
      headers: malloryHeaders,
    })
  );
  assert.equal(malloryList.status, 200);
  const malloryListJson = await malloryList.json();
  assert.equal(malloryListJson.submissions.length, 0);

  const malloryAction = await actionPost(
    new NextRequest('http://localhost/api/portfolio/endorsements/action', {
      method: 'POST',
      headers: malloryHeaders,
      body: JSON.stringify({ submissionId: submitJson.submissionId, status: 'rejected' }),
    })
  );
  assert.equal(malloryAction.status, 403);

  // 7. Owner Alice can list and approve
  const aliceList = await listGet(
    new NextRequest('http://localhost/api/portfolio/endorsements/list?slug=alice&status=pending', {
      headers: ownerHeaders,
    })
  );
  assert.equal(aliceList.status, 200);
  const aliceListJson = await aliceList.json();
  assert.equal(aliceListJson.submissions.length, 1);

  const aliceApprove = await actionPost(
    new NextRequest('http://localhost/api/portfolio/endorsements/action', {
      method: 'POST',
      headers: ownerHeaders,
      body: JSON.stringify({ submissionId: submitJson.submissionId, status: 'approved' }),
    })
  );
  assert.equal(aliceApprove.status, 200);

  const subCheck = await getEndorsementRepository().listSubmissionsForOwner('owner-alice', 'alice', 'approved');
  assert.equal(subCheck.length, 1);
});
