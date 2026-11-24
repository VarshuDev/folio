import test from 'node:test';
import assert from 'node:assert/strict';
import { DesignConfigSchema, createDefaultDesign } from '@/lib/profile-schema';
import { getCustomizerTheme, ACCENT_PRESETS, FONT_PRESETS, normalizeHexColor } from '@/lib/theme-customizer';

test('DesignConfigSchema: validates customizer fields with full backward compatibility', () => {
  // 1. Default legacy design config parses cleanly
  const defaultDesign = { ...createDefaultDesign(), templateId: 'editorial' as const };
  const parsedDefault = DesignConfigSchema.safeParse(defaultDesign);
  assert.equal(parsedDefault.success, true);
  if (parsedDefault.success) {
    assert.equal(parsedDefault.data.colorMode, undefined);
    assert.equal(parsedDefault.data.accentTone, undefined);
    assert.equal(parsedDefault.data.fontPairing, undefined);
  }

  // 2. Customized design config
  const customConfig = DesignConfigSchema.safeParse({
    ...defaultDesign,
    colorMode: 'dark',
    accentTone: 'terracotta',
    fontPairing: 'modern-sans',
  });
  assert.equal(customConfig.success, true);
  if (customConfig.success) {
    assert.equal(customConfig.data.colorMode, 'dark');
    assert.equal(customConfig.data.accentTone, 'terracotta');
    assert.equal(customConfig.data.fontPairing, 'modern-sans');
  }

  // 3. Invalid accent tone fails validation
  const invalidTone = DesignConfigSchema.safeParse({
    ...defaultDesign,
    accentTone: 'neon-pink-invalid',
  });
  assert.equal(invalidTone.success, false);

  // 4. Social share metadata parses cleanly
  const socialParsed = DesignConfigSchema.safeParse({
    ...defaultDesign,
    socialTitle: 'Varshan | Senior Systems Engineer',
    socialDescription: 'Building high-performance distributed systems and developer tooling.',
  });
  assert.equal(socialParsed.success, true);
  if (socialParsed.success) {
    assert.equal(socialParsed.data.socialTitle, 'Varshan | Senior Systems Engineer');
    assert.equal(socialParsed.data.socialDescription, 'Building high-performance distributed systems and developer tooling.');
  }

  // 5. Social title exceeding 120 chars fails
  const tooLongTitle = DesignConfigSchema.safeParse({
    ...defaultDesign,
    socialTitle: 'A'.repeat(121),
  });
  assert.equal(tooLongTitle.success, false);

  // 6. Social description exceeding 240 chars fails
  const tooLongDesc = DesignConfigSchema.safeParse({
    ...defaultDesign,
    socialDescription: 'D'.repeat(241),
  });
  assert.equal(tooLongDesc.success, false);

  // 7. Density and custom accent hex validation
  const densityParsed = DesignConfigSchema.safeParse({
    ...defaultDesign,
    density: 'compact',
    customAccentHex: '#ff4500',
  });
  assert.equal(densityParsed.success, true);
  if (densityParsed.success) {
    assert.equal(densityParsed.data.density, 'compact');
    assert.equal(densityParsed.data.customAccentHex, '#ff4500');
  }
});

test('getCustomizerTheme: maps design options to CSS classes and CSS custom variables', () => {
  const baseDesign = { ...createDefaultDesign(), templateId: 'minimal' as const };

  // 1. Default settings produce clean theme
  const defaultTheme = getCustomizerTheme(baseDesign);
  assert.equal(defaultTheme.className.includes('theme-mode--dark'), false);
  assert.equal(defaultTheme.className.includes('theme-density--comfortable'), true);

  // 2. Dark mode sets dark class and color variables
  const darkTheme = getCustomizerTheme({
    ...baseDesign,
    colorMode: 'dark',
  });
  assert.equal(darkTheme.className.includes('theme-mode--dark'), true);
  assert.equal((darkTheme.style as Record<string, string>)['--theme-bg'], '#141715');
  assert.equal((darkTheme.style as Record<string, string>)['--theme-text'], '#f4f6f4');

  // 3. Accent tone injection
  const accentTheme = getCustomizerTheme({
    ...baseDesign,
    accentTone: 'ocean',
  });
  assert.equal((accentTheme.style as Record<string, string>)['--theme-accent'], ACCENT_PRESETS.ocean.primary);

  // 4. Custom Accent Hex override takes precedence
  const customHexTheme = getCustomizerTheme({
    ...baseDesign,
    accentTone: 'ocean',
    customAccentHex: '#9933cc',
  });
  assert.equal((customHexTheme.style as Record<string, string>)['--theme-accent'], '#9933cc');

  // 5. Compact density mode applies compact class and variables
  const compactTheme = getCustomizerTheme({
    ...baseDesign,
    density: 'compact',
  });
  assert.equal(compactTheme.className.includes('theme-density--compact'), true);
  assert.equal((compactTheme.style as Record<string, string>)['--theme-density-spacing'], '0.75rem');

  // 6. Typography pairing injection
  const typographyTheme = getCustomizerTheme({
    ...baseDesign,
    fontPairing: 'technical-mono',
  });
  assert.equal((typographyTheme.style as Record<string, string>)['--theme-font-heading'].includes('monospace'), true);
});

test('normalizeHexColor: correctly standardizes 3-digit, 6-digit, and leading # variations', () => {
  // 1. 3-digit hex is expanded to 6-digit hex
  assert.equal(normalizeHexColor('#f00'), '#ff0000');
  assert.equal(normalizeHexColor('#abc'), '#aabbcc');

  // 2. 6-digit hex is lowercased and preserved
  assert.equal(normalizeHexColor('#FF4500'), '#ff4500');

  // 3. Hex without # gets leading # prepended
  assert.equal(normalizeHexColor('355d48'), '#355d48');
  assert.equal(normalizeHexColor('fff'), '#ffffff');

  // 4. Empty or null returns null
  assert.equal(normalizeHexColor(''), null);
  assert.equal(normalizeHexColor(null), null);
  assert.equal(normalizeHexColor(undefined), null);
});
