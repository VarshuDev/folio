import test from 'node:test';
import assert from 'node:assert/strict';
import { ProjectSchema, createDefaultDesign, createEmptyProfile } from '@/lib/profile-schema';
import { detectEmbedProvider } from '@/lib/projects/embeds';
import { resolveProjectImageAlt } from '@/components/project-image';
import { validatePublishableDraft } from '@/lib/publishing/validation';

test('ProjectSchema: supports optional embedUrl and embedType with backward compatibility', () => {
  // 1. Existing project without embed fields parses cleanly
  const legacy = ProjectSchema.safeParse({
    id: 'proj-legacy',
    title: 'Minimal Portfolio',
    description: 'Built with Next.js and TypeScript',
    tools: 'React, Next.js',
    link: 'https://github.com/example/portfolio',
  });
  assert.equal(legacy.success, true);
  if (legacy.success) {
    assert.equal(legacy.data.embedUrl, undefined);
    assert.equal(legacy.data.embedType, undefined);
  }

  // 2. Project with valid YouTube embed
  const withYoutube = ProjectSchema.safeParse({
    id: 'proj-yt',
    title: 'SaaS Walkthrough',
    description: 'Product demo video',
    tools: 'Next.js, Tailwind',
    link: 'https://demo.example.com',
    embedUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    embedType: 'youtube',
  });
  assert.equal(withYoutube.success, true);
  if (withYoutube.success) {
    assert.equal(withYoutube.data.embedType, 'youtube');
    assert.equal(withYoutube.data.embedUrl, 'https://www.youtube.com/watch?v=dQw4w9WgXcQ');
  }

  // 3. Project with Figma embed
  const withFigma = ProjectSchema.safeParse({
    id: 'proj-figma',
    title: 'Mobile Banking Design System',
    description: 'Interactive UI prototype',
    tools: 'Figma, Design Tokens',
    link: 'https://figma.com',
    embedUrl: 'https://www.figma.com/proto/abcd1234/Mobile-App?node-id=1-2',
    embedType: 'figma',
  });
  assert.equal(withFigma.success, true);

  // 4. Invalid embedType fails validation
  const invalidType = ProjectSchema.safeParse({
    id: 'proj-bad',
    title: 'Bad Embed',
    description: 'Invalid provider',
    tools: 'Web',
    link: '',
    embedType: 'tiktok' as unknown as 'youtube',
  });
  assert.equal(invalidType.success, false);

  // 5. Overlong embedUrl fails validation
  const overlongUrl = ProjectSchema.safeParse({
    id: 'proj-long',
    title: 'Too Long',
    description: 'Testing length validation',
    tools: 'Web',
    link: '',
    embedUrl: `https://example.com/${'x'.repeat(1001)}`,
  });
  assert.equal(overlongUrl.success, false);
});

test('detectEmbedProvider: correctly detects provider and generates embed src', () => {
  // YouTube standard watch
  const ytWatch = detectEmbedProvider('https://www.youtube.com/watch?v=dQw4w9WgXcQ');
  assert.equal(ytWatch?.type, 'youtube');
  assert.equal(ytWatch?.embedUrl, 'https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ');

  // YouTube short link
  const ytShort = detectEmbedProvider('https://youtu.be/dQw4w9WgXcQ');
  assert.equal(ytShort?.type, 'youtube');
  assert.equal(ytShort?.embedUrl, 'https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ');

  // YouTube Shorts
  const ytShorts = detectEmbedProvider('https://www.youtube.com/shorts/dQw4w9WgXcQ');
  assert.equal(ytShorts?.type, 'youtube');
  assert.equal(ytShorts?.embedUrl, 'https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ');

  // Vimeo
  const vimeo = detectEmbedProvider('https://vimeo.com/76979871');
  assert.equal(vimeo?.type, 'vimeo');
  assert.equal(vimeo?.embedUrl, 'https://player.vimeo.com/video/76979871');

  // Loom
  const loom = detectEmbedProvider('https://www.loom.com/share/e5a840e6db694cae81f727c9446d32dc');
  assert.equal(loom?.type, 'loom');
  assert.equal(loom?.embedUrl, 'https://www.loom.com/embed/e5a840e6db694cae81f727c9446d32dc');

  // Figma Prototype
  const figma = detectEmbedProvider('https://www.figma.com/proto/AbCdEfGh/Design-System?node-id=10%3A20');
  assert.equal(figma?.type, 'figma');
  assert.ok(figma?.embedUrl.startsWith('https://www.figma.com/embed?embed_host=folio&url='));

  // CodeSandbox
  const csb = detectEmbedProvider('https://codesandbox.io/s/react-new-demo-12345');
  assert.equal(csb?.type, 'codesandbox');
  assert.equal(csb?.embedUrl, 'https://codesandbox.io/embed/react-new-demo-12345?fontsize=14&hidenavigation=1&theme=dark');

  // Generic HTTPS
  const generic = detectEmbedProvider('https://my-custom-interactive-demo.vercel.app');
  assert.equal(generic?.type, 'generic');
  assert.ok(generic?.embedUrl.includes('my-custom-interactive-demo.vercel.app'));

  // Empty / Null / Invalid
  assert.equal(detectEmbedProvider(''), null);
  assert.equal(detectEmbedProvider(null), null);
  assert.equal(detectEmbedProvider('not-a-valid-url'), null);
});

test('resolveProjectImageAlt: prioritizes custom imageAlt over title fallback', () => {
  assert.equal(
    resolveProjectImageAlt({ imageAlt: 'Architecture flowchart', title: 'Log Engine' }),
    'Architecture flowchart'
  );
  assert.equal(
    resolveProjectImageAlt({ imageAlt: '   ', title: 'Log Engine' }),
    'Log Engine screenshot'
  );
  assert.equal(
    resolveProjectImageAlt({ imageAlt: undefined, title: '' }),
    'Project screenshot'
  );
});

test('validatePublishableDraft: rejects unsafe embedUrl, imageUrl, and recommendation links', () => {
  const baseProfile = createEmptyProfile();
  baseProfile.basics.name = 'Taylor Kim';
  const design = createDefaultDesign();

  // 1. Unsafe embedUrl blocked
  const badEmbedProfile = {
    ...baseProfile,
    projects: [
      {
        id: 'p1',
        title: 'Demo',
        description: 'Demo project',
        tools: 'React',
        link: '',
        embedUrl: 'javascript:alert(1)',
      },
    ],
  };
  const badEmbedResult = validatePublishableDraft(badEmbedProfile, design, 'taylor-kim');
  assert.equal(badEmbedResult.ok, false);
  if (!badEmbedResult.ok) assert.equal(badEmbedResult.code, 'invalid_links');

  // 2. Unsafe imageUrl blocked (while allowing safe root-relative /image.png)
  const badImgProfile = {
    ...baseProfile,
    projects: [
      {
        id: 'p1',
        title: 'Demo',
        description: 'Demo project',
        tools: 'React',
        link: '',
        imageUrl: 'data:text/html,<script>alert(1)</script>',
      },
    ],
  };
  const badImgResult = validatePublishableDraft(badImgProfile, design, 'taylor-kim');
  assert.equal(badImgResult.ok, false);

  const safeRelativeImgProfile = {
    ...baseProfile,
    projects: [
      {
        id: 'p1',
        title: 'Demo',
        description: 'Demo project',
        tools: 'React',
        link: '',
        imageUrl: '/screenshots/demo.png',
      },
    ],
  };
  assert.equal(validatePublishableDraft(safeRelativeImgProfile, design, 'taylor-kim').ok, true);

  // 3. Unsafe recommendation link blocked
  const badRecProfile = {
    ...baseProfile,
    recommendations: [
      {
        id: 'r1',
        author: 'Mentor',
        role: 'Lead',
        company: 'Acme',
        text: 'Great engineer to work with across every sprint.',
        link: 'javascript:void(0)',
      },
    ],
  };
  assert.equal(validatePublishableDraft(badRecProfile, design, 'taylor-kim').ok, false);
});
