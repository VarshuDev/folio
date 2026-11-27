import dns from 'node:dns/promises';

export interface DomainDnsCheckResult {
  domain: string;
  status: 'valid' | 'pending' | 'missing' | 'invalid_domain';
  configuredType: 'CNAME' | 'A' | null;
  foundRecords: string[];
  expectedRecord: string;
  message: string;
  checkedAt: string;
}

export const CANONICAL_CNAME_TARGET = 'cname.folio.site';
export const CANONICAL_A_TARGET = '76.76.21.21';

export function sanitizeDomainInput(raw: string): string | null {
  if (!raw) return null;
  let clean = raw.trim().toLowerCase();
  clean = clean.replace(/^(https?:\/\/)/, '');
  clean = clean.replace(/\/.*$/, '');
  clean = clean.replace(/:[0-9]+$/, '');

  // Domain syntax regex
  const domainPattern = /^[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?(\.[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?)+$/;
  return domainPattern.test(clean) ? clean : null;
}

export async function verifyDomainDns(
  rawDomain: string,
  resolver?: {
    resolveCname?: (domain: string) => Promise<string[]>;
    resolve4?: (domain: string) => Promise<string[]>;
  }
): Promise<DomainDnsCheckResult> {
  const domain = sanitizeDomainInput(rawDomain);
  const checkedAt = new Date().toISOString();

  if (!domain) {
    return {
      domain: rawDomain,
      status: 'invalid_domain',
      configuredType: null,
      foundRecords: [],
      expectedRecord: CANONICAL_CNAME_TARGET,
      message: 'Invalid domain name format. Please enter a valid host like portfolio.yourdomain.com',
      checkedAt,
    };
  }

  const cnameResolver = resolver?.resolveCname || dns.resolveCname;
  const aResolver = resolver?.resolve4 || dns.resolve4;

  const foundRecords: string[] = [];

  // 1. Try CNAME check
  try {
    const cnames = await cnameResolver(domain);
    if (cnames && cnames.length > 0) {
      foundRecords.push(...cnames);
      const isMatch = cnames.some(
        (target) => target.toLowerCase().replace(/\.$/, '') === CANONICAL_CNAME_TARGET
      );
      if (isMatch) {
        return {
          domain,
          status: 'valid',
          configuredType: 'CNAME',
          foundRecords,
          expectedRecord: CANONICAL_CNAME_TARGET,
          message: `CNAME record correctly points to ${CANONICAL_CNAME_TARGET}`,
          checkedAt,
        };
      }
    }
  } catch {
    // CNAME not found or error, continue to A record check
  }

  // 2. Try A record check
  try {
    const ips = await aResolver(domain);
    if (ips && ips.length > 0) {
      foundRecords.push(...ips);
      const isMatch = ips.includes(CANONICAL_A_TARGET);
      if (isMatch) {
        return {
          domain,
          status: 'valid',
          configuredType: 'A',
          foundRecords,
          expectedRecord: CANONICAL_A_TARGET,
          message: `A record correctly points to ${CANONICAL_A_TARGET}`,
          checkedAt,
        };
      }
    }
  } catch {
    // A record not found or error
  }

  if (foundRecords.length > 0) {
    return {
      domain,
      status: 'pending',
      configuredType: null,
      foundRecords,
      expectedRecord: CANONICAL_CNAME_TARGET,
      message: `Found DNS records (${foundRecords.join(', ')}), but they do not point to ${CANONICAL_CNAME_TARGET} or ${CANONICAL_A_TARGET}`,
      checkedAt,
    };
  }

  return {
    domain,
    status: 'missing',
    configuredType: null,
    foundRecords: [],
    expectedRecord: CANONICAL_CNAME_TARGET,
    message: `No DNS records detected for ${domain}. Please add a CNAME record pointing to ${CANONICAL_CNAME_TARGET}`,
    checkedAt,
  };
}
