import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

test('Print Styles: verifies @media print and executive summary CSS rules', () => {
  const cssPath = path.resolve(process.cwd(), 'app/globals.css');
  const cssContent = fs.readFileSync(cssPath, 'utf-8');

  // 1. Media print block exists
  assert.equal(cssContent.includes('@media print'), true);

  // 2. Studio chrome is suppressed
  assert.equal(cssContent.includes('.studio-bar'), true);
  assert.equal(cssContent.includes('.studio-pane--edit'), true);
  assert.equal(cssContent.includes('display: none !important'), true);

  // 3. Page break avoidance is configured
  assert.equal(cssContent.includes('break-inside: avoid !important'), true);
  assert.equal(cssContent.includes('page-break-inside: avoid !important'), true);

  // 4. Executive 1-page summary mode exists
  assert.equal(cssContent.includes('print-mode--summary'), true);
  assert.equal(cssContent.includes('font-size: 8.5pt !important'), true);
});
