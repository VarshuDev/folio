import test from 'node:test';
import assert from 'node:assert/strict';
import { sanitizeDomainInput, verifyDomainDns, CANONICAL_CNAME_TARGET, CANONICAL_A_TARGET } from '../../lib/domain-verifier';

test('sanitizeDomainInput: cleans protocols, paths, ports, and trailing slashes', () => {
  assert.equal(sanitizeDomainInput('https://alex.design/'), 'alex.design');
  assert.equal(sanitizeDomainInput('http://sub.domain.com:8080/path'), 'sub.domain.com');
  assert.equal(sanitizeDomainInput('PORTFOLIO.SITE'), 'portfolio.site');
  assert.equal(sanitizeDomainInput(''), null);
  assert.equal(sanitizeDomainInput('invalid..domain'), null);
});

test('verifyDomainDns: correctly identifies valid CNAME records', async () => {
  const mockResolver = {
    resolveCname: async (d: string) => [CANONICAL_CNAME_TARGET],
    resolve4: async (d: string) => [],
  };

  const result = await verifyDomainDns('portfolio.alex.com', mockResolver);
  assert.equal(result.status, 'valid');
  assert.equal(result.configuredType, 'CNAME');
  assert.ok(result.foundRecords.includes(CANONICAL_CNAME_TARGET));
});

test('verifyDomainDns: correctly identifies valid A records', async () => {
  const mockResolver = {
    resolveCname: async (d: string) => { throw new Error('ENODATA'); },
    resolve4: async (d: string) => [CANONICAL_A_TARGET],
  };

  const result = await verifyDomainDns('alex.com', mockResolver);
  assert.equal(result.status, 'valid');
  assert.equal(result.configuredType, 'A');
  assert.ok(result.foundRecords.includes(CANONICAL_A_TARGET));
});

test('verifyDomainDns: detects missing and misconfigured records', async () => {
  // 1. Missing records
  const emptyResolver = {
    resolveCname: async () => { throw new Error('ENOTFOUND'); },
    resolve4: async () => { throw new Error('ENOTFOUND'); },
  };
  const missingResult = await verifyDomainDns('empty.example.com', emptyResolver);
  assert.equal(missingResult.status, 'missing');

  // 2. Misconfigured records pointing to different target
  const wrongResolver = {
    resolveCname: async () => ['wrong-server.com'],
    resolve4: async () => ['1.2.3.4'],
  };
  const wrongResult = await verifyDomainDns('wrong.example.com', wrongResolver);
  assert.equal(wrongResult.status, 'pending');
  assert.ok(wrongResult.foundRecords.includes('wrong-server.com'));
});
