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
