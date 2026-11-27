import test from 'node:test';
import assert from 'node:assert/strict';
import sitemap from '../../app/sitemap';
import robots from '../../app/robots';
import { getPublishingRepository } from '../../lib/publishing/repository';
import { createEmptyProfile, createDefaultDesign } from '../../lib/profile-schema';

test('app/robots: generates correct robots.txt directives and sitemap URL', () => {
  const robotsConfig = robots();
  assert.ok(robotsConfig.rules);
  assert.ok(robotsConfig.sitemap?.includes('/sitemap.xml'));

  const rules = Array.isArray(robotsConfig.rules) ? robotsConfig.rules[0] : robotsConfig.rules;
  assert.equal(rules.userAgent, '*');
  assert.ok((rules.allow as string[]).includes('/p/*'));
  assert.ok((rules.disallow as string[]).includes('/studio'));
  assert.ok((rules.disallow as string[]).includes('/api/*'));
});

test('app/sitemap: lists base site URL and dynamically includes published portfolios', async () => {
  const repository = getPublishingRepository();
  const profile = createEmptyProfile();
  profile.basics.name = 'Elena Rostova';
  const design = createDefaultDesign();

  // Publish a test portfolio
  await repository.publishPortfolio('owner-sitemap-test', 'elena-rostova', profile, design);

  const entries = await sitemap();
  assert.ok(Array.isArray(entries));
  assert.ok(entries.length >= 2, 'Should contain home page plus published portfolio');

  const homeEntry = entries.find((e) => !e.url.includes('/p/'));
  assert.ok(homeEntry);
  assert.equal(homeEntry.priority, 1.0);

  const portfolioEntry = entries.find((e) => e.url.endsWith('/p/elena-rostova'));
  assert.ok(portfolioEntry, 'Published portfolio should appear in sitemap');
  assert.equal(portfolioEntry.priority, 0.8);
  assert.equal(portfolioEntry.changeFrequency, 'weekly');
});
