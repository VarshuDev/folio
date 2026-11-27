import test from 'node:test';
import assert from 'node:assert/strict';
import { generatePortfolioJsonLd } from '../../app/p/[slug]/page';
import { createEmptyProfile, createDefaultDesign } from '../../lib/profile-schema';
import type { PublishedPortfolio } from '../../lib/publishing/types';

test('generatePortfolioJsonLd: constructs compliant Schema.org ProfilePage & Person metadata', () => {
  const profile = createEmptyProfile();
  profile.basics.name = 'Marcus Vance';
  profile.basics.role = 'Distributed Systems Engineer';
  profile.basics.about = 'Architecting low-latency messaging platforms and resilient clouds.';
  profile.skills = ['Go', 'Rust', 'Kubernetes', 'Raft'];
  profile.links.github = 'https://github.com/marcusvance';
  profile.links.linkedin = 'https://linkedin.com/in/marcusvance';
  profile.education.college = 'MIT';

  const design = createDefaultDesign();
  const mockPublication: PublishedPortfolio = {
    id: 'pub-test-123',
    profileId: 'prof-test-123',
    ownerId: 'owner-test-123',
    slug: 'marcus-vance',
    profile,
    design,
    version: 1,
    status: 'published',
    isPublic: true,
    publishedAt: '2026-11-27T10:00:00Z',
    updatedAt: '2026-11-27T10:00:00Z',
  };

  const jsonLd = generatePortfolioJsonLd(mockPublication, 'marcus-vance');

  // Verify Schema.org root
  assert.equal(jsonLd['@context'], 'https://schema.org');
  assert.equal(jsonLd['@type'], 'ProfilePage');
  assert.equal(jsonLd.dateModified, '2026-11-27T10:00:00Z');

  // Verify Person entity
  const person = jsonLd.mainEntity as Record<string, unknown>;
  assert.ok(person);
  assert.equal(person['@type'], 'Person');
  assert.equal(person.name, 'Marcus Vance');
  assert.equal(person.jobTitle, 'Distributed Systems Engineer');
  assert.equal(person.description, 'Architecting low-latency messaging platforms and resilient clouds.');
  assert.ok((person.url as string).endsWith('/p/marcus-vance'));

  // Social links & skills
  const sameAs = person.sameAs as string[];
  assert.ok(sameAs.includes('https://github.com/marcusvance'));
  assert.ok(sameAs.includes('https://linkedin.com/in/marcusvance'));
  assert.deepEqual(person.knowsAbout, ['Go', 'Rust', 'Kubernetes', 'Raft']);

  // AlumniOf
  const alumni = person.alumniOf as Record<string, string>;
  assert.equal(alumni?.['@type'], 'EducationalOrganization');
  assert.equal(alumni?.name, 'MIT');
});
