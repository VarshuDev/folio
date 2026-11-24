'use client';

import { useState } from 'react';
import type { DesignConfig, ProfileDocument } from '@/lib/profile-schema';
import { ACCENT_PRESETS, normalizeHexColor } from '@/lib/theme-customizer';

export type SocialPlatform = 'linkedin' | 'twitter' | 'whatsapp';

interface SocialPreviewCardProps {
  design: DesignConfig;
  profile: ProfileDocument;
  slug?: string | null;
  className?: string;
}

export function SocialPreviewCard({
  design,
  profile,
  slug,
  className = '',
}: SocialPreviewCardProps) {
  const [platform, setPlatform] = useState<SocialPlatform>('linkedin');

  // Compute effective titles and descriptions with clean fallbacks
  const displayTitle =
    design.socialTitle?.trim() ||
    (profile.basics.name
      ? `${profile.basics.name} — ${profile.basics.role || 'Portfolio'}`
      : 'Folio Portfolio');

  const displayDescription =
    design.socialDescription?.trim() ||
    profile.basics.about?.slice(0, 140) ||
    'Selected work, experience, and projects curated on Folio.';

  const displayDomain = slug ? `${slug}.folio.site` : 'yourname.folio.site';

  // Effective accent color
  const rawAccent =
    design.customAccentHex ||
    (design.accentTone && design.accentTone !== 'default'
      ? ACCENT_PRESETS[design.accentTone]?.primary
      : '#2b593f') ||
    '#2b593f';

  const accentColor = normalizeHexColor(rawAccent) || '#2b593f';

  const isDarkMode = design.colorMode === 'dark';

  return (
    <div className={`social-preview-container flex flex-col gap-3 ${className}`}>
      {/* Platform Switcher Tabs */}
      <div
        role="tablist"
        aria-label="Social Share Platforms"
        className="flex items-center gap-1.5 p-1 bg-stone-100 dark:bg-stone-800/80 rounded-xl w-fit border border-stone-200/80 dark:border-stone-700/80"
      >
        <button
          type="button"
          role="tab"
          aria-selected={platform === 'linkedin'}
          onClick={() => setPlatform('linkedin')}
          className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg transition-all ${
            platform === 'linkedin'
              ? 'bg-white dark:bg-stone-700 text-stone-900 dark:text-stone-100 shadow-xs'
              : 'text-stone-500 hover:text-stone-800 dark:hover:text-stone-200'
          }`}
        >
          <span className="w-2 h-2 rounded-full bg-[#0a66c2]" aria-hidden="true" />
          LinkedIn
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={platform === 'twitter'}
          onClick={() => setPlatform('twitter')}
          className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg transition-all ${
            platform === 'twitter'
              ? 'bg-white dark:bg-stone-700 text-stone-900 dark:text-stone-100 shadow-xs'
              : 'text-stone-500 hover:text-stone-800 dark:hover:text-stone-200'
          }`}
        >
          <span className="w-2 h-2 rounded-full bg-stone-900 dark:bg-stone-100" aria-hidden="true" />
          X / Twitter
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={platform === 'whatsapp'}
          onClick={() => setPlatform('whatsapp')}
          className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg transition-all ${
            platform === 'whatsapp'
              ? 'bg-white dark:bg-stone-700 text-stone-900 dark:text-stone-100 shadow-xs'
              : 'text-stone-500 hover:text-stone-800 dark:hover:text-stone-200'
          }`}
        >
          <span className="w-2 h-2 rounded-full bg-[#25d366]" aria-hidden="true" />
          WhatsApp
        </button>
      </div>

      {/* Preview Card Display */}
      <div className="social-preview-wrapper p-3 sm:p-4 bg-stone-50/60 dark:bg-stone-900/40 rounded-2xl border border-stone-200/60 dark:border-stone-800/60">
        {platform === 'linkedin' && (
          <div className="linkedin-preview-card max-w-md mx-auto bg-white dark:bg-[#1b1f23] rounded-lg border border-stone-300 dark:border-stone-700 overflow-hidden shadow-xs">
            {/* Visual Banner Preview */}
            <div
              className="social-og-banner relative p-6 aspect-[1.91/1] flex flex-col justify-between overflow-hidden"
              style={{
                backgroundColor: isDarkMode ? '#141715' : '#fcfbf9',
                color: isDarkMode ? '#f4f6f4' : '#1c1917',
                borderBottom: '1px solid rgba(0,0,0,0.06)',
              }}
            >
              {/* Background gradient decorative accent */}
              <div
                className="absolute top-0 right-0 w-44 h-44 rounded-full blur-2xl opacity-20 pointer-events-none"
                style={{ backgroundColor: accentColor }}
              />

              <div className="flex items-center justify-between z-10">
                <span
                  className="text-[11px] font-semibold tracking-wider uppercase px-2 py-0.5 rounded-md border"
                  style={{
                    borderColor: `${accentColor}40`,
                    color: accentColor,
                    backgroundColor: `${accentColor}10`,
                  }}
                >
                  Portfolio
                </span>
                <span className="text-[11px] font-mono opacity-50 tracking-tight">folio.site</span>
              </div>

              <div className="z-10 mt-auto">
                <div
                  className="w-8 h-1 rounded-full mb-2"
                  style={{ backgroundColor: accentColor }}
                />
                <h4 className="text-lg font-bold leading-tight tracking-tight line-clamp-1">
                  {profile.basics.name || 'Your Name'}
                </h4>
                <p className="text-xs opacity-75 line-clamp-1 mt-0.5">
                  {profile.basics.role || 'Creative & Builder'}
                </p>
                {profile.skills?.length > 0 && (
                  <div className="flex flex-wrap gap-1 mt-2">
                    {profile.skills.slice(0, 3).map((sk) => (
                      <span
                        key={sk}
                        className="text-[9px] px-1.5 py-0.5 rounded bg-black/5 dark:bg-white/10 opacity-80"
                      >
                        {sk}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* LinkedIn Card Meta */}
            <div className="p-3 bg-[#f3f2ef] dark:bg-[#1e2328] border-t border-stone-200 dark:border-stone-700/60">
              <span className="block text-[11px] text-stone-500 dark:text-stone-400 uppercase tracking-wider truncate font-medium">
                {displayDomain}
              </span>
              <p className="text-sm font-semibold text-stone-900 dark:text-stone-100 line-clamp-2 mt-0.5 leading-snug">
                {displayTitle}
              </p>
              <p className="text-xs text-stone-500 dark:text-stone-400 truncate mt-1">
                View portfolio • 1 min read
              </p>
            </div>
          </div>
        )}

        {platform === 'twitter' && (
          <div className="twitter-preview-card max-w-md mx-auto bg-white dark:bg-black rounded-2xl border border-stone-200 dark:border-stone-800 overflow-hidden shadow-xs">
            {/* Visual Banner Preview */}
            <div
              className="social-og-banner relative p-6 aspect-[1.91/1] flex flex-col justify-between overflow-hidden"
              style={{
                backgroundColor: isDarkMode ? '#16181c' : '#f7f9f9',
                color: isDarkMode ? '#e7e9ea' : '#0f1419',
              }}
            >
              <div
                className="absolute -top-10 -right-10 w-48 h-48 rounded-full blur-3xl opacity-25 pointer-events-none"
                style={{ backgroundColor: accentColor }}
              />

              <div className="flex items-center justify-between z-10">
                <div className="flex items-center gap-2">
                  <div
                    className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold text-white shadow-xs"
                    style={{ backgroundColor: accentColor }}
                  >
                    {(profile.basics.name?.[0] || 'F').toUpperCase()}
                  </div>
                  <span className="text-xs font-semibold">{profile.basics.name || 'Your Name'}</span>
                </div>
                <span className="text-[11px] font-mono opacity-50">folio.site</span>
              </div>

              <div className="z-10 mt-auto">
                <h4 className="text-base font-bold leading-tight tracking-tight line-clamp-1">
                  {profile.basics.role || 'Portfolio & Projects'}
                </h4>
                <p className="text-xs opacity-70 line-clamp-2 mt-1">
                  {displayDescription}
                </p>
              </div>
            </div>

            {/* Twitter Card Meta */}
            <div className="p-3 bg-stone-50 dark:bg-[#16181c] border-t border-stone-200 dark:border-stone-800">
              <span className="flex items-center gap-1 text-[11px] text-stone-500 dark:text-stone-400 truncate font-mono">
                <span className="opacity-70">🔗</span> {displayDomain}
              </span>
              <p className="text-sm font-semibold text-stone-900 dark:text-stone-100 line-clamp-1 mt-0.5">
                {displayTitle}
              </p>
              <p className="text-xs text-stone-600 dark:text-stone-400 line-clamp-2 mt-0.5 leading-relaxed">
                {displayDescription}
              </p>
            </div>
          </div>
        )}

        {platform === 'whatsapp' && (
          <div className="whatsapp-preview-card max-w-sm mx-auto bg-[#eef7f0] dark:bg-[#12241b] p-2.5 rounded-2xl border border-emerald-200 dark:border-emerald-900/60 shadow-xs">
            {/* Embedded Bubble Card */}
            <div className="bg-white dark:bg-[#1f2c24] rounded-xl overflow-hidden border border-emerald-100 dark:border-emerald-800/40">
              {/* Banner Graphic */}
              <div
                className="p-4 aspect-[2.1/1] flex flex-col justify-between"
                style={{
                  backgroundColor: isDarkMode ? '#151e18' : '#f9fbf9',
                  color: isDarkMode ? '#e2e8e4' : '#1b2d21',
                  borderBottom: '1px solid rgba(0,0,0,0.06)',
                }}
              >
                <div className="flex items-center justify-between">
                  <span
                    className="text-[10px] font-bold tracking-wider uppercase px-1.5 py-0.5 rounded"
                    style={{
                      color: accentColor,
                      backgroundColor: `${accentColor}18`,
                    }}
                  >
                    Folio
                  </span>
                  <span className="text-[10px] opacity-60 font-mono">{displayDomain}</span>
                </div>
                <div>
                  <h5 className="text-sm font-bold truncate">{profile.basics.name || 'Your Name'}</h5>
                  <p className="text-[11px] opacity-75 truncate">{profile.basics.role || 'Portfolio'}</p>
                </div>
              </div>

              {/* Message Meta Info */}
              <div className="p-2.5 bg-stone-50/80 dark:bg-[#1a261f]">
                <p className="text-xs font-semibold text-stone-900 dark:text-stone-100 line-clamp-1">
                  {displayTitle}
                </p>
                <p className="text-[11px] text-stone-600 dark:text-stone-400 line-clamp-2 mt-0.5">
                  {displayDescription}
                </p>
                <span className="block text-[10px] text-emerald-700 dark:text-emerald-400 mt-1 truncate font-mono">
                  https://{displayDomain}
                </span>
              </div>
            </div>

            {/* Bubble timestamp */}
            <div className="flex items-center justify-end gap-1 mt-1.5 pr-1 text-[10px] text-emerald-800/70 dark:text-emerald-400/70 font-mono">
              <span>Just now</span>
              <span className="text-emerald-600 dark:text-emerald-400">✓✓</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
