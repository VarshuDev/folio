'use client';

import React, { useState } from 'react';
import type { EmbedType } from '@/lib/profile-schema';
import { safeExternalUrl } from '@/lib/profile-schema';
import { detectEmbedProvider, type EmbedDetectionResult } from '@/lib/projects/embeds';

export { detectEmbedProvider, type EmbedDetectionResult };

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
  const safeFallbackHref = safeExternalUrl(embedUrl);
  const activeType = embedType || detected?.type || 'generic';
  const finalSrc = detected?.embedUrl || safeFallbackHref;

  if (!finalSrc) return null;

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
        {safeFallbackHref && (
          <a
            href={safeFallbackHref}
            target="_blank"
            rel="noopener noreferrer"
            style={{ marginTop: '0.5rem', color: '#1f5f3e', textDecoration: 'underline' }}
          >
            Open preview in new tab &rarr;
          </a>
        )}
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
