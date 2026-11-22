import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

function resolveInspectorStep(elementText: string, classList: string, tagName: string): number {
  const text = elementText.toLowerCase();
  const classes = classList.toLowerCase();
  const tag = tagName.toLowerCase();

  if (classes.includes('skill') || text.includes('skills') || text.includes('technologies')) {
    return 2; // Skills
  }
  if (classes.includes('project') || text.includes('project') || text.includes('case study') || text.includes('builds')) {
    return 3; // Projects
  }
  if (classes.includes('edu') || text.includes('education') || text.includes('degree') || text.includes('university') || text.includes('school')) {
    return 1; // Education
  }
  if (classes.includes('link') || classes.includes('contact') || text.includes('reach out') || text.includes('recommend') || tag === 'footer') {
    return 4; // Highlights & links
  }
  if (classes.includes('hero') || classes.includes('about') || classes.includes('bio') || tag === 'header') {
    return 0; // About you
  }
  return 0;
}

test('Click-to-Edit Inspector: maps DOM elements to corresponding builder steps', () => {
  // 1. Projects card
  assert.equal(resolveInspectorStep('Featured Project: Distributed KV Store', 'project-card', 'article'), 3);

  // 2. Skills list
  assert.equal(resolveInspectorStep('TypeScript, Go, React, Distributed Systems', 'skills-section', 'section'), 2);

  // 3. Education block
  assert.equal(resolveInspectorStep('B.S. in Computer Science', 'education-item', 'div'), 1);

  // 4. Contact or social links
  assert.equal(resolveInspectorStep('Get in touch • GitHub • LinkedIn', 'contact-links', 'footer'), 4);

  // 5. Header / About Bio
  assert.equal(resolveInspectorStep('Hi, I am Alex', 'hero-header', 'header'), 0);
});

test('Inspector Styles: verifies globals.css includes .inspector-mode--active definitions', () => {
  const cssPath = path.resolve(process.cwd(), 'app/globals.css');
  const css = fs.readFileSync(cssPath, 'utf8');

  assert.equal(css.includes('.inspector-mode--active'), true, 'globals.css should define .inspector-mode--active');
  assert.equal(css.includes('cursor: crosshair'), true, 'inspector should display crosshair cursor');
  assert.equal(css.includes('outline: 2px dashed #2b593f'), true, 'inspector hover should outline with dashed green border');
});
