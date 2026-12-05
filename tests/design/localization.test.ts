import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DesignConfigSchema,
  ProfileDocumentSchema,
  SUPPORTED_LOCALES,
  getLocalizedSectionLabel,
  resolveLocalizedProfile,
  createEmptyProfile,
  createDefaultDesign,
} from '@/lib/profile-schema';

test('DesignConfigSchema: supports locales and defaultLocale with backward compatibility', () => {
  // 1. Existing design without localization fields parses cleanly
  const defaultDesign = createDefaultDesign();
  const parsed = DesignConfigSchema.safeParse(defaultDesign);
  assert.equal(parsed.success, true);
  if (parsed.success) {
    assert.equal(parsed.data.locales, undefined);
    assert.equal(parsed.data.defaultLocale, undefined);
  }

  // 2. Multi-language design config
  const localizedDesign = DesignConfigSchema.safeParse({
    ...defaultDesign,
    locales: ['en', 'es', 'de'],
    defaultLocale: 'en',
  });
  assert.equal(localizedDesign.success, true);
  if (localizedDesign.success) {
    assert.deepEqual(localizedDesign.data.locales, ['en', 'es', 'de']);
    assert.equal(localizedDesign.data.defaultLocale, 'en');
  }

  // 3. More than 10 locales rejected
  const tooManyLocales = DesignConfigSchema.safeParse({
    ...defaultDesign,
    locales: ['l1', 'l2', 'l3', 'l4', 'l5', 'l6', 'l7', 'l8', 'l9', 'l10', 'l11'],
  });
  assert.equal(tooManyLocales.success, false);
});

test('ProfileDocumentSchema: supports translations map with backward compatibility', () => {
  const baseProfile = createEmptyProfile();
  baseProfile.basics.name = 'Alex Rivera';
  baseProfile.basics.role = 'Frontend Architect';
  baseProfile.basics.about = 'Building minimalist web systems.';
  baseProfile.projects = [
    {
      id: 'proj-1',
      title: 'Folio Engine',
      description: 'Zero-PII portfolio builder',
      tools: 'Next.js, TypeScript',
      link: 'https://folio.site',
    },
  ];

  // 1. Legacy profile without translations parses cleanly
  const legacyParsed = ProfileDocumentSchema.safeParse(baseProfile);
  assert.equal(legacyParsed.success, true);
  if (legacyParsed.success) {
    assert.equal(legacyParsed.data.translations, undefined);
  }

  // 2. Profile with Spanish translation
  const localizedProfile = ProfileDocumentSchema.safeParse({
    ...baseProfile,
    translations: {
      es: {
        role: 'Arquitecto Frontend',
        about: 'Construyendo sistemas web minimalistas.',
        projects: {
          'proj-1': {
            title: 'Motor Folio',
            description: 'Creador de portafolios sin PII',
          },
        },
      },
    },
  });
  assert.equal(localizedProfile.success, true);
  if (localizedProfile.success) {
    assert.equal(localizedProfile.data.translations?.es?.role, 'Arquitecto Frontend');
  }
});

test('resolveLocalizedProfile: correctly swaps localized text with safe fallback', () => {
  const baseProfile = createEmptyProfile();
  baseProfile.basics.name = 'Priya Sharma';
  baseProfile.basics.role = 'Systems Engineer';
  baseProfile.basics.about = 'Obsessed with high-performance compilers.';
  baseProfile.projects = [
    {
      id: 'p1',
      title: 'Bytecode Compiler',
      description: 'Fast JIT runtime for WASM',
      tools: 'Rust, LLVM',
      link: '',
    },
    {
      id: 'p2',
      title: 'Untranslated Project',
      description: 'English description stays',
      tools: 'Go',
      link: '',
    },
  ];
  baseProfile.translations = {
    es: {
      role: 'Ingeniera de Sistemas',
      about: 'Obsesionada con compiladores de alto rendimiento.',
      projects: {
        p1: {
          title: 'Compilador de Bytecode',
          description: 'Tiempo de ejecución JIT rápido para WASM',
        },
      },
    },
  };

  // 1. Default/English returns original text
  const enResolved = resolveLocalizedProfile(baseProfile, 'en');
  assert.equal(enResolved.basics.role, 'Systems Engineer');
  assert.equal(enResolved.projects[0].title, 'Bytecode Compiler');

  // 2. Spanish swaps translated fields
  const esResolved = resolveLocalizedProfile(baseProfile, 'es');
  assert.equal(esResolved.basics.role, 'Ingeniera de Sistemas');
  assert.equal(esResolved.basics.about, 'Obsesionada con compiladores de alto rendimiento.');
  assert.equal(esResolved.projects[0].title, 'Compilador de Bytecode');
  assert.equal(esResolved.projects[0].description, 'Tiempo de ejecución JIT rápido para WASM');

  // 3. Project without translation preserves base values
  assert.equal(esResolved.projects[1].title, 'Untranslated Project');
  assert.equal(esResolved.projects[1].description, 'English description stays');

  // 4. Missing/undefined locale returns base profile untouched
  const fallbackResolved = resolveLocalizedProfile(baseProfile, 'fr');
  assert.equal(fallbackResolved.basics.role, 'Systems Engineer');
});

test('resolveLocalizedProfile and getLocalizedSectionLabel handle educationNote, highlights, and section headings', () => {
  const baseProfile = createEmptyProfile();
  baseProfile.education.note = 'Dean’s List Honors';
  baseProfile.highlights = ['Won HackMIT 2025', 'Published open-source CLI'];
  baseProfile.translations = {
    fr: {
      educationNote: 'Mention Très Bien',
      highlights: ['Lauréat HackMIT 2025', ''],
    },
  };

  const frResolved = resolveLocalizedProfile(baseProfile, 'fr');
  assert.equal(frResolved.education.note, 'Mention Très Bien');
  assert.equal(frResolved.highlights[0], 'Lauréat HackMIT 2025');
  assert.equal(frResolved.highlights[1], 'Published open-source CLI'); // empty string keeps base item

  assert.equal(getLocalizedSectionLabel('projects', 'es'), 'Proyectos');
  assert.equal(getLocalizedSectionLabel('skills', 'fr'), 'Compétences');
  assert.equal(getLocalizedSectionLabel('about', 'unknown-locale'), 'About');
});

test('SUPPORTED_LOCALES: includes expected locale entries', () => {
  const codes = SUPPORTED_LOCALES.map((l) => l.code);
  assert.ok(codes.includes('en'));
  assert.ok(codes.includes('es'));
  assert.ok(codes.includes('fr'));
  assert.ok(codes.includes('de'));
  assert.ok(codes.includes('ja'));
  assert.ok(codes.includes('zh'));
  assert.ok(codes.includes('hi'));
  assert.ok(codes.includes('kn'));
});
