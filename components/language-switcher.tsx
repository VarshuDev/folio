'use client';

import React from 'react';
import { SUPPORTED_LOCALES } from '@/lib/profile-schema';

interface LanguageSwitcherProps {
  locales: string[];
  activeLocale: string;
  onLocaleChange: (locale: string) => void;
  className?: string;
  style?: React.CSSProperties;
}

export function LanguageSwitcher({
  locales,
  activeLocale,
  onLocaleChange,
  className = '',
  style,
}: LanguageSwitcherProps) {
  if (!locales || locales.length <= 1) {
    return null;
  }

  const getLocaleLabel = (code: string) => {
    const found = SUPPORTED_LOCALES.find((l) => l.code === code);
    return found ? found.nativeName : code.toUpperCase();
  };

  return (
    <div
      className={`language-switcher ${className}`}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '0.35rem',
        padding: '3px 6px',
        backgroundColor: 'rgba(255, 255, 255, 0.85)',
        backdropFilter: 'blur(8px)',
        border: '1px solid rgba(0, 0, 0, 0.1)',
        borderRadius: '20px',
        boxShadow: '0 1px 4px rgba(0, 0, 0, 0.04)',
        fontSize: '0.78rem',
        ...style,
      }}
      role="region"
      aria-label="Language selection"
    >
      <span
        style={{
          fontSize: '0.75rem',
          color: '#656b62',
          paddingLeft: '4px',
          fontWeight: 500,
        }}
        aria-hidden="true"
      >
        🌐
      </span>
      <select
        value={activeLocale}
        onChange={(e) => onLocaleChange(e.target.value)}
        aria-label="Select language"
        style={{
          border: 'none',
          backgroundColor: 'transparent',
          color: '#1a1f1b',
          fontWeight: 600,
          fontSize: '0.78rem',
          cursor: 'pointer',
          outline: 'none',
          padding: '2px 4px',
        }}
      >
        {locales.map((code) => (
          <option key={code} value={code}>
            {getLocaleLabel(code)}
          </option>
        ))}
      </select>
    </div>
  );
}
