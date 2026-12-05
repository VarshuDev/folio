import test from 'node:test';
import assert from 'node:assert/strict';
import { NextRequest } from 'next/server';
import { sanitizeDomainInput, verifyDomainDns, CANONICAL_CNAME_TARGET, CANONICAL_A_TARGET } from '../../lib/domain-verifier';
import { DesignConfigSchema, createDefaultDesign } from '../../lib/profile-schema';
import { GET as domainVerifyGet } from '../../app/api/portfolio/domain/verify/route';

test('sanitizeDomainInput: cleans protocols, paths, ports, and trailing slashes', () => {
  assert.equal(sanitizeDomainInput('https://alex.design/'), 'alex.design');
  assert.equal(sanitizeDomainInput('http://sub.domain.com:8080/path'), 'sub.domain.com');
  assert.equal(sanitizeDomainInput('PORTFOLIO.SITE'), 'portfolio.site');
  assert.equal(sanitizeDomainInput(''), null);
  assert.equal(sanitizeDomainInput('invalid..domain'), null);
});

test('verifyDomainDns: correctly identifies valid CNAME records', async () => {
  const mockResolver = {
    resolveCname: async () => [CANONICAL_CNAME_TARGET],
    resolve4: async () => [],
  };

  const result = await verifyDomainDns('portfolio.alex.com', mockResolver);
  assert.equal(result.status, 'valid');
  assert.equal(result.configuredType, 'CNAME');
  assert.ok(result.foundRecords.includes(CANONICAL_CNAME_TARGET));
});

test('verifyDomainDns: correctly identifies valid A records', async () => {
  const mockResolver = {
    resolveCname: async () => { throw new Error('ENODATA'); },
    resolve4: async () => [CANONICAL_A_TARGET],
  };

  const result = await verifyDomainDns('alex.com', mockResolver);
  assert.equal(result.status, 'valid');
  assert.equal(result.configuredType, 'A');
  assert.ok(result.foundRecords.includes(CANONICAL_A_TARGET));
});

test('verifyDomainDns: detects missing and misconfigured records', async () => {
  const emptyResolver = {
    resolveCname: async () => { throw new Error('ENOTFOUND'); },
    resolve4: async () => { throw new Error('ENOTFOUND'); },
  };
  const missingResult = await verifyDomainDns('empty.example.com', emptyResolver);
  assert.equal(missingResult.status, 'missing');

  const wrongResolver = {
    resolveCname: async () => ['wrong-server.com'],
    resolve4: async () => ['1.2.3.4'],
  };
  const wrongResult = await verifyDomainDns('wrong.example.com', wrongResolver);
  assert.equal(wrongResult.status, 'pending');
  assert.ok(wrongResult.foundRecords.includes('wrong-server.com'));
});

test('DesignConfigSchema: supports customDomain with backward compatibility', () => {
  const base = createDefaultDesign();
  const parsedBase = DesignConfigSchema.safeParse(base);
  assert.equal(parsedBase.success, true);

  const withDomain = DesignConfigSchema.safeParse({
    ...base,
    customDomain: 'portfolio.alex.dev',
  });
  assert.equal(withDomain.success, true);
  if (withDomain.success) {
    assert.equal(withDomain.data.customDomain, 'portfolio.alex.dev');
  }
});

test('GET /api/portfolio/domain/verify enforces authentication and validates domain input', async () => {
  const unauthRes = await domainVerifyGet(
    new NextRequest('http://localhost/api/portfolio/domain/verify?domain=portfolio.alex.dev')
  );
  assert.equal(unauthRes.status, 401);

  const authBadDomainRes = await domainVerifyGet(
    new NextRequest('http://localhost/api/portfolio/domain/verify?domain=bad..host', {
      headers: {
        Authorization: 'Bearer test-user-1',
        'x-folio-test-user-id': 'user-1',
      },
    })
  );
  assert.equal(authBadDomainRes.status, 400);
});
