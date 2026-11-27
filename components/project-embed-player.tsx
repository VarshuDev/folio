'use client';

import React, { useState } from 'react';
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

interface ProjectEmbedPlayerProps {
  embedUrl?: string;
  embedType?: EmbedType;
  title?: string;
  aspectRatio?: string;
  className?: string;
  style?: React.CSSProperties;
}

export function ProjectEmbedPlayer({
  embedUrl,
  embedType,
  title = 'Project demo',
  aspectRatio,
  className = '',
  style,
}: ProjectEmbedPlayerProps) {
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);

  if (!embedUrl) return null;

  const detected = detectEmbedProvider(embedUrl);
  const activeType = embedType || detected?.type || 'generic';
  const finalSrc = detected?.embedUrl || embedUrl;

  const defaultAspectRatio =
    activeType === 'youtube' || activeType === 'vimeo' || activeType === 'loom'
      ? '16 / 9'
      : '4 / 3';

  const ratio = aspectRatio || defaultAspectRatio;

  if (hasError) {
    return (
      <div
        className={`project-embed-error ${className}`}
        style={{
          width: '100%',
          aspectRatio: ratio,
          borderRadius: '8px',
          border: '1px solid #e5e3db',
          backgroundColor: '#faf9f5',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '1rem',
          textAlign: 'center',
          color: '#656b60',
          fontSize: '0.85rem',
          ...style,
        }}
      >
        <span>Unable to load interactive embed.</span>
        <a
          href={embedUrl}
          target="_blank"
          rel="noopener noreferrer"
          style={{ marginTop: '0.5rem', color: '#1f5f3e', textDecoration: 'underline' }}
        >
          Open preview in new tab &rarr;
        </a>
      </div>
    );
  }

  return (
    <div
      className={`project-embed-container ${className}`}
      style={{
        position: 'relative',
        width: '100%',
        aspectRatio: ratio,
        borderRadius: '8px',
        overflow: 'hidden',
        border: '1px solid rgba(0, 0, 0, 0.08)',
        backgroundColor: '#111413',
        boxShadow: '0 2px 8px rgba(0, 0, 0, 0.04)',
        ...style,
      }}
    >
      {isLoading && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: 'rgba(247, 246, 240, 0.85)',
            color: '#62685d',
            fontSize: '0.8rem',
            zIndex: 1,
            pointerEvents: 'none',
          }}
        >
          <span>Loading {activeType} interactive embed...</span>
        </div>
      )}
      <iframe
        src={finalSrc}
        title={`${title} - interactive preview`}
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
        sandbox="allow-scripts allow-same-origin allow-presentation allow-forms allow-popups"
        allowFullScreen
        loading="lazy"
        onLoad={() => setIsLoading(false)}
        onError={() => {
          setIsLoading(false);
          setHasError(true);
        }}
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          border: 'none',
        }}
      />
    </div>
  );
}
