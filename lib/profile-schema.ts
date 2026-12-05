import { z } from 'zod';

export const TEMPLATE_IDS = [
  'minimal', 'editorial', 'project',
  'retro', 'pinboard', 'arcade', 'after-hours',
  'swiss', 'newsprint', 'brutalist', 'botanical', 'gallery', 'terminal',
  'blueprint', 'bauhaus', 'y2k', 'pastel', 'academic', 'zine', 'documentary',
  'community', 'case-study',
] as const;

export const SectionKeySchema = z.enum([
  'about',
  'education',
  'skills',
  'projects',
  'highlights',
  'contact',
]);

export const ProjectGithubStatsSchema = z.object({
  stars: z.number().int().nonnegative().default(0),
  forks: z.number().int().nonnegative().default(0),
  language: z.string().max(60).default(''),
  updatedAt: z.string().max(80).default(''),
  openIssues: z.number().int().nonnegative().optional(),
});

export const ProjectCaseStudySchema = z.object({
  problem: z.string().max(3000).default(''),
  solution: z.string().max(3000).default(''),
  architecture: z.string().max(3000).default(''),
  takeaways: z.array(z.string().max(500)).max(10).default([]),
  metrics: z.string().max(500).default(''),
  liveDemoUrl: z.string().max(500).default(''),
});

export const EMBED_TYPES = ['youtube', 'vimeo', 'loom', 'figma', 'codesandbox', 'generic'] as const;
export type EmbedType = (typeof EMBED_TYPES)[number];

export const ProjectSchema = z.object({
  id: z.string().min(1).max(80),
  title: z.string().max(120),
  description: z.string().max(3000),
  tools: z.string().max(240),
  link: z.string().max(500),
  imageUrl: z.string().max(1000).optional(),
  imageAlt: z.string().max(240).optional(),
  githubUrl: z.string().max(500).optional(),
  githubStats: ProjectGithubStatsSchema.optional(),
  caseStudy: ProjectCaseStudySchema.optional(),
  embedUrl: z.string().max(1000).optional(),
  embedType: z.enum(EMBED_TYPES).optional(),
});

export const RecommendationSchema = z.object({
  id: z.string().min(1).max(80),
  author: z.string().max(120),
  role: z.string().max(180),
  company: z.string().max(120).default(''),
  text: z.string().max(3000),
  link: z.string().max(500).default(''),
});

export const ProjectTranslationSchema = z.object({
  title: z.string().max(120).optional(),
  description: z.string().max(3000).optional(),
});

export const ProfileTranslationSchema = z.object({
  role: z.string().max(180).optional(),
  about: z.string().max(3000).optional(),
  learning: z.string().max(2000).optional(),
  educationNote: z.string().max(1500).optional(),
  highlights: z.array(z.string().max(2000)).max(40).optional(),
  projects: z.record(z.string(), ProjectTranslationSchema).optional(),
});

export const ProfileDocumentSchema = z.object({
  schemaVersion: z.literal(1),
  basics: z.object({
    name: z.string().max(120),
    role: z.string().max(180),
    about: z.string().max(3000),
    location: z.string().max(120),
    originalNotes: z.string().max(3000).default(''),
  }),
  education: z.object({
    college: z.string().max(180),
    degree: z.string().max(120),
    branch: z.string().max(120),
    gradYear: z.string().max(12),
    note: z.string().max(1500),
  }),
  skills: z.array(z.string().min(1).max(80)).max(50),
  interests: z.array(z.string().min(1).max(100)).max(50),
  projects: z.array(ProjectSchema).max(30),
  highlights: z.array(z.string().min(1).max(2000)).max(40),
  activities: z.array(z.string().min(1).max(2000)).max(40).default([]),
  recommendations: z.array(RecommendationSchema).max(20).default([]),
  learning: z.string().max(2000),
  links: z.object({
    email: z.string().max(254),
    github: z.string().max(500),
    linkedin: z.string().max(500),
    other: z.array(z.object({
      label: z.string().max(60),
      url: z.string().max(500),
    })).max(12).default([]),
  }),
  translations: z.record(z.string().max(10), ProfileTranslationSchema).optional(),
});

export const COLOR_MODES = ['light', 'dark', 'system'] as const;
export const ACCENT_TONES = ['default', 'evergreen', 'terracotta', 'ocean', 'lavender', 'slate', 'amber'] as const;
export const FONT_PAIRINGS = ['default', 'editorial-serif', 'modern-sans', 'technical-mono'] as const;
export const DENSITY_MODES = ['comfortable', 'compact'] as const;

export type ColorMode = (typeof COLOR_MODES)[number];
export type AccentTone = (typeof ACCENT_TONES)[number];
export type FontPairing = (typeof FONT_PAIRINGS)[number];
export type DensityMode = (typeof DENSITY_MODES)[number];

export const DesignConfigSchema = z.object({
  templateId: z.enum(TEMPLATE_IDS),
  templateVersion: z.literal(1),
  visibleSections: z.record(SectionKeySchema, z.boolean()),
  sectionOrder: z.array(SectionKeySchema).length(6),
  colorMode: z.enum(COLOR_MODES).optional(),
  accentTone: z.enum(ACCENT_TONES).optional(),
  fontPairing: z.enum(FONT_PAIRINGS).optional(),
  density: z.enum(DENSITY_MODES).optional(),
  customAccentHex: z.string().max(30).optional(),
  socialTitle: z.string().max(120).optional(),
  socialDescription: z.string().max(240).optional(),
  customDomain: z.string().max(253).optional(),
  locales: z.array(z.string().max(10)).max(10).optional(),
  defaultLocale: z.string().max(10).optional(),
});

import { PortfolioConfigSchema, type PortfolioConfig } from './portfolio-mode';
export * from './portfolio-mode';

export const DraftBundleSchema = z.object({
  profile: ProfileDocumentSchema,
  design: DesignConfigSchema,
  portfolioConfig: PortfolioConfigSchema.optional(),
  updatedAt: z.string().datetime({ offset: true }),
});

export type TemplateId = (typeof TEMPLATE_IDS)[number];
export type SectionKey = z.infer<typeof SectionKeySchema>;
export type Project = z.infer<typeof ProjectSchema>;
export type ProjectGithubStats = z.infer<typeof ProjectGithubStatsSchema>;
export type ProjectCaseStudy = z.infer<typeof ProjectCaseStudySchema>;
export type Recommendation = z.infer<typeof RecommendationSchema>;
export type ProjectTranslation = z.infer<typeof ProjectTranslationSchema>;
export type ProfileTranslation = z.infer<typeof ProfileTranslationSchema>;
export type ProfileDocument = z.infer<typeof ProfileDocumentSchema>;
export type DesignConfig = z.infer<typeof DesignConfigSchema>;
export type DraftBundle = z.infer<typeof DraftBundleSchema>;

export const SUPPORTED_LOCALES: ReadonlyArray<{ code: string; name: string; nativeName: string }> = [
  { code: 'en', name: 'English', nativeName: 'English' },
  { code: 'es', name: 'Spanish', nativeName: 'Español' },
  { code: 'fr', name: 'French', nativeName: 'Français' },
  { code: 'de', name: 'German', nativeName: 'Deutsch' },
  { code: 'ja', name: 'Japanese', nativeName: '日本語' },
  { code: 'zh', name: 'Chinese', nativeName: '中文' },
  { code: 'hi', name: 'Hindi', nativeName: 'हिन्दी' },
  { code: 'kn', name: 'Kannada', nativeName: 'ಕನ್ನಡ' },
  { code: 'pt', name: 'Portuguese', nativeName: 'Português' },
  { code: 'it', name: 'Italian', nativeName: 'Italiano' },
];

export const LOCALIZED_SECTION_LABELS: Readonly<Record<string, Readonly<Record<SectionKey, string>>>> = {
  en: { about: 'About', education: 'Education', skills: 'Skills', projects: 'Projects', highlights: 'Highlights', contact: 'Contact' },
  es: { about: 'Sobre mí', education: 'Educación', skills: 'Habilidades', projects: 'Proyectos', highlights: 'Logros', contact: 'Contacto' },
  fr: { about: 'À propos', education: 'Formation', skills: 'Compétences', projects: 'Projets', highlights: 'Distinctions', contact: 'Contact' },
  de: { about: 'Über mich', education: 'Ausbildung', skills: 'Fähigkeiten', projects: 'Projekte', highlights: 'Erfolge', contact: 'Kontakt' },
  ja: { about: '自己紹介', education: '学歴', skills: 'スキル', projects: 'プロジェクト', highlights: '実績', contact: '連絡先' },
  zh: { about: '关于我', education: '教育背景', skills: '技能', projects: '项目', highlights: '亮点', contact: '联系' },
  hi: { about: 'परिचय', education: 'शिक्षा', skills: 'कौशल', projects: 'प्रोजेक्ट्स', highlights: 'उपलब्धियां', contact: 'संपर्क' },
  kn: { about: 'ಪರಿಚಯ', education: 'ಶಿಕ್ಷಣ', skills: 'ಕೌಶಲ್ಯಗಳು', projects: 'ಯೋಜನೆಗಳು', highlights: 'ಸಾಧನೆಗಳು', contact: 'ಸಂಪರ್ಕ' },
  pt: { about: 'Sobre', education: 'Educação', skills: 'Habilidades', projects: 'Projetos', highlights: 'Destaques', contact: 'Contato' },
  it: { about: 'Chi sono', education: 'Formazione', skills: 'Competenze', projects: 'Progetti', highlights: 'Risultati', contact: 'Contatti' },
};

export function getLocalizedSectionLabel(key: SectionKey, locale?: string | null): string {
  const normalized = (locale || 'en').toLowerCase().split('-')[0];
  return LOCALIZED_SECTION_LABELS[normalized]?.[key] || LOCALIZED_SECTION_LABELS.en[key];
}

export function resolveLocalizedProfile(
  profile: ProfileDocument,
  locale?: string | null
): ProfileDocument {
  if (!locale || !profile.translations || !profile.translations[locale]) {
    return profile;
  }
  const t = profile.translations[locale];
  const translatedHighlights = t.highlights
    ? profile.highlights.map((baseItem, idx) => {
        const localized = t.highlights?.[idx]?.trim();
        return localized ? localized : baseItem;
      })
    : profile.highlights;

  return {
    ...profile,
    basics: {
      ...profile.basics,
      role: t.role?.trim() || profile.basics.role,
      about: t.about?.trim() || profile.basics.about,
    },
    education: {
      ...profile.education,
      note: t.educationNote?.trim() || profile.education.note,
    },
    highlights: translatedHighlights,
    learning: t.learning?.trim() || profile.learning,
    projects: profile.projects.map((proj) => {
      const projTrans = t.projects?.[proj.id];
      if (!projTrans) return proj;
      return {
        ...proj,
        title: projTrans.title?.trim() || proj.title,
        description: projTrans.description?.trim() || proj.description,
      };
    }),
  };
}

export function safeExternalUrl(raw: string | undefined | null): string | null {
  if (!raw) return null;
  const value = raw.trim();
  if (!value) return null;
  try {
    const url = new URL(/^https?:\/\//i.test(value) ? value : `https://${value}`);
    return url.protocol === 'http:' || url.protocol === 'https:' ? url.href : null;
  } catch {
    return null;
  }
}

export const SECTION_LABELS: ReadonlyArray<{ key: SectionKey; label: string }> = [
  { key: 'about', label: 'About' },
  { key: 'education', label: 'Education' },
  { key: 'skills', label: 'Skills' },
  { key: 'projects', label: 'Projects' },
  { key: 'highlights', label: 'Highlights' },
  { key: 'contact', label: 'Contact' },
];

export function createEmptyProfile(): ProfileDocument {
  return {
    schemaVersion: 1,
    basics: { name: '', role: '', about: '', location: '', originalNotes: '' },
    education: { college: '', degree: '', branch: '', gradYear: '', note: '' },
    skills: [],
    interests: [],
    projects: [],
    highlights: [],
    activities: [],
    recommendations: [],
    learning: '',
    links: { email: '', github: '', linkedin: '', other: [] },
  };
}

export function createDefaultDesign(): DesignConfig {
  return {
    templateId: 'minimal',
    templateVersion: 1,
    visibleSections: {
      about: true,
      education: true,
      skills: true,
      projects: true,
      highlights: true,
      contact: true,
    },
    sectionOrder: ['about', 'education', 'skills', 'projects', 'highlights', 'contact'],
  };
}
