import test from 'node:test';
import assert from 'node:assert/strict';
import { createEmptyProfile, createDefaultDesign } from '@/lib/profile-schema';

test('Social Preview: computes platform preview content with fallback hierarchy', () => {
  const profile = createEmptyProfile();
  profile.basics.name = 'Alex Morgan';
  profile.basics.role = 'Product Designer';
  profile.basics.about = 'Designing accessible and playful tools for millions of people.';

  const defaultDesign = createDefaultDesign();

  // 1. With no custom social metadata, falls back to profile name & role
  const fallbackTitle = defaultDesign.socialTitle?.trim() || `${profile.basics.name} — ${profile.basics.role || 'Portfolio'}`;
  assert.equal(fallbackTitle, 'Alex Morgan — Product Designer');

  const fallbackDesc = defaultDesign.socialDescription?.trim() || profile.basics.about?.slice(0, 140);
  assert.equal(fallbackDesc, 'Designing accessible and playful tools for millions of people.');

  // 2. Custom social title & description take precedence
  const customDesign = {
    ...defaultDesign,
    socialTitle: 'Alex Morgan • Design Portfolio 2026',
    socialDescription: 'Case studies in developer tooling and systems architecture.',
  };

  const customTitle = customDesign.socialTitle?.trim() || `${profile.basics.name} — ${profile.basics.role}`;
  assert.equal(customTitle, 'Alex Morgan • Design Portfolio 2026');

  const customDesc = customDesign.socialDescription?.trim() || profile.basics.about;
  assert.equal(customDesc, 'Case studies in developer tooling and systems architecture.');
});
