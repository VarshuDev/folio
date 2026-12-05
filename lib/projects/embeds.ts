import type { EmbedType } from '@/lib/profile-schema';
import { safeExternalUrl } from '@/lib/profile-schema';

export interface EmbedDetectionResult {
  type: EmbedType;
  embedUrl: string;
}

export function detectEmbedProvider(rawUrl: string | undefined | null): EmbedDetectionResult | null {
  const sanitized = safeExternalUrl(rawUrl);
  if (!sanitized) return null;

  try {
    const urlObj = new URL(sanitized);
    const host = urlObj.hostname.toLowerCase();
    const pathname = urlObj.pathname;

    // 1. YouTube
    if (host.includes('youtube.com') || host.includes('youtu.be')) {
      let videoId = '';
      if (host.includes('youtu.be')) {
        videoId = pathname.slice(1).split('/')[0];
      } else if (pathname.includes('/watch')) {
        videoId = urlObj.searchParams.get('v') || '';
      } else if (pathname.includes('/embed/')) {
        videoId = pathname.split('/embed/')[1]?.split('/')[0] || '';
      } else if (pathname.includes('/shorts/')) {
        videoId = pathname.split('/shorts/')[1]?.split('/')[0] || '';
      }

      if (videoId) {
        return {
          type: 'youtube',
          embedUrl: `https://www.youtube-nocookie.com/embed/${encodeURIComponent(videoId)}`,
        };
      }
    }

    // 2. Vimeo
    if (host.includes('vimeo.com')) {
      const match = pathname.match(/\/(?:video\/)?(\d+)/);
      if (match && match[1]) {
        return {
          type: 'vimeo',
          embedUrl: `https://player.vimeo.com/video/${encodeURIComponent(match[1])}`,
        };
      }
    }

    // 3. Loom
    if (host.includes('loom.com')) {
      const match = pathname.match(/\/(?:share|embed)\/([a-zA-Z0-9]+)/);
      if (match && match[1]) {
        return {
          type: 'loom',
          embedUrl: `https://www.loom.com/embed/${encodeURIComponent(match[1])}`,
        };
      }
    }

    // 4. Figma
    if (host.includes('figma.com')) {
      if (
        pathname.startsWith('/proto/') ||
        pathname.startsWith('/file/') ||
        pathname.startsWith('/design/') ||
        pathname.startsWith('/embed')
      ) {
        return {
          type: 'figma',
          embedUrl: `https://www.figma.com/embed?embed_host=folio&url=${encodeURIComponent(sanitized)}`,
        };
      }
    }

    // 5. CodeSandbox
    if (host.includes('codesandbox.io')) {
      const match = pathname.match(/\/(?:s|p\/sandbox|embed)\/([a-zA-Z0-9_-]+)/);
      if (match && match[1]) {
        return {
          type: 'codesandbox',
          embedUrl: `https://codesandbox.io/embed/${encodeURIComponent(match[1])}?fontsize=14&hidenavigation=1&theme=dark`,
        };
      }
    }

    // 6. Generic embed if already an https URL with a valid domain
    if (urlObj.protocol === 'https:' && (host.includes('.') || host === 'localhost')) {
      return {
        type: 'generic',
        embedUrl: sanitized,
      };
    }
  } catch {
    return null;
  }

  return null;
}
