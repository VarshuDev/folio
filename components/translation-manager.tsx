'use client';

import React, { useState } from 'react';
import {
  SUPPORTED_LOCALES,
  type DesignConfig,
  type ProfileDocument,
  type ProfileTranslation,
} from '@/lib/profile-schema';

interface TranslationManagerProps {
  profile: ProfileDocument;
  design: DesignConfig;
  onProfileChange: React.Dispatch<React.SetStateAction<ProfileDocument>>;
  onDesignChange: React.Dispatch<React.SetStateAction<DesignConfig>>;
  onToast: (msg: string) => void;
}

export function TranslationManager({
  profile,
  design,
  onProfileChange,
  onDesignChange,
  onToast,
}: TranslationManagerProps) {
  const activeLocales = design.locales && design.locales.length > 0 ? design.locales : ['en'];
  const [editingLocale, setEditingLocale] = useState<string>(
    activeLocales.find((l) => l !== 'en') || activeLocales[0] || 'en'
  );
  const [selectedToAdd, setSelectedToAdd] = useState<string>('');

  const currentTranslations = profile.translations || {};
  const editingTrans: ProfileTranslation = currentTranslations[editingLocale] || {
    role: '',
    about: '',
    learning: '',
    projects: {},
  };

  const handleAddLocale = () => {
    if (!selectedToAdd) return;
    if (activeLocales.includes(selectedToAdd)) {
      onToast('That language is already added.');
      return;
    }

    const nextLocales = [...activeLocales, selectedToAdd];
    onDesignChange((current) => ({
      ...current,
      locales: nextLocales,
      defaultLocale: current.defaultLocale || 'en',
    }));

    onProfileChange((current) => ({
      ...current,
      translations: {
        ...(current.translations || {}),
        [selectedToAdd]: {
          role: '',
          about: '',
          learning: '',
          projects: {},
        },
      },
    }));

    setEditingLocale(selectedToAdd);
    setSelectedToAdd('');
    const addedInfo = SUPPORTED_LOCALES.find((l) => l.code === selectedToAdd);
    onToast(`Added ${addedInfo?.name || selectedToAdd}. You can now provide translations below.`);
  };

  const handleRemoveLocale = (code: string) => {
    if (code === 'en') {
      onToast('English is the default language.');
      return;
    }

    const nextLocales = activeLocales.filter((l) => l !== code);
    onDesignChange((current) => ({
      ...current,
      locales: nextLocales,
    }));

    onProfileChange((current) => {
      const nextTrans = { ...(current.translations || {}) };
      delete nextTrans[code];
      return { ...current, translations: nextTrans };
    });

    setEditingLocale('en');
    onToast(`Removed translation language.`);
  };

  const updateTranslationField = (key: 'role' | 'about' | 'learning', value: string) => {
    onProfileChange((current) => ({
      ...current,
      translations: {
        ...(current.translations || {}),
        [editingLocale]: {
          ...(current.translations?.[editingLocale] || {}),
          [key]: value,
        },
      },
    }));
  };

  const updateProjectTranslation = (
    projectId: string,
    field: 'title' | 'description',
    value: string
  ) => {
    onProfileChange((current) => {
      const localeTrans = current.translations?.[editingLocale] || {};
      const projTrans = localeTrans.projects || {};
      const currentProj = projTrans[projectId] || {};

      return {
        ...current,
        translations: {
          ...(current.translations || {}),
          [editingLocale]: {
            ...localeTrans,
            projects: {
              ...projTrans,
              [projectId]: {
                ...currentProj,
                [field]: value,
              },
            },
          },
        },
      };
    });
  };

  const availableToAdd = SUPPORTED_LOCALES.filter((l) => !activeLocales.includes(l.code));

  return (
    <div
      className="translation-manager"
      style={{
        marginTop: '1.25rem',
        marginBottom: '1.25rem',
        padding: '1.25rem',
        borderRadius: '8px',
        backgroundColor: '#faf8f2',
        border: '1px solid #e2ded4',
      }}
    >
      <div className="picker-heading" style={{ marginBottom: '0.85rem' }}>
        <div>
          <span className="eyebrow">LOCALIZATION</span>
          <strong>Multi-Language Portfolio (i18n)</strong>
        </div>
        <span>Provide secondary language translations</span>
      </div>

      <p style={{ margin: '0 0 1rem', fontSize: '0.82rem', color: '#687268', lineHeight: 1.5 }}>
        Enable visitors worldwide to browse your portfolio in their native language. Visitors can switch languages instantly with the interactive header toggle.
      </p>

      {/* Active languages badges */}
      <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', alignItems: 'center', marginBottom: '1rem' }}>
        {activeLocales.map((code) => {
          const info = SUPPORTED_LOCALES.find((l) => l.code === code);
          const isSelected = editingLocale === code;
          return (
            <div
              key={code}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.4rem',
                padding: '0.35rem 0.7rem',
                borderRadius: '6px',
                border: isSelected ? '2px solid #1f5f3e' : '1px solid #d0ccc0',
                backgroundColor: isSelected ? '#edf4f0' : '#ffffff',
                cursor: 'pointer',
              }}
              onClick={() => setEditingLocale(code)}
            >
              <strong style={{ fontSize: '0.82rem', color: isSelected ? '#1b4a32' : '#2d332f' }}>
                {info?.name || code.toUpperCase()} ({info?.nativeName || code})
              </strong>
              {code !== 'en' && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleRemoveLocale(code);
                  }}
                  style={{
                    border: 'none',
                    background: 'transparent',
                    color: '#953422',
                    cursor: 'pointer',
                    fontWeight: 'bold',
                    fontSize: '0.85rem',
                    padding: '0 2px',
                  }}
                  title={`Remove ${info?.name}`}
                  aria-label={`Remove ${info?.name}`}
                >
                  &times;
                </button>
              )}
            </div>
          );
        })}

        {/* Add language selector */}
        {availableToAdd.length > 0 && (
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
            <select
              value={selectedToAdd}
              onChange={(e) => setSelectedToAdd(e.target.value)}
              style={{
                padding: '0.35rem 0.5rem',
                borderRadius: '6px',
                border: '1px solid #cfcbbe',
                backgroundColor: '#fff',
                fontSize: '0.8rem',
              }}
              aria-label="Select language to add"
            >
              <option value="">+ Add language...</option>
              {availableToAdd.map((lang) => (
                <option key={lang.code} value={lang.code}>
                  {lang.name} — {lang.nativeName}
                </option>
              ))}
            </select>
            {selectedToAdd && (
              <button
                type="button"
                onClick={handleAddLocale}
                style={{
                  padding: '0.35rem 0.7rem',
                  borderRadius: '6px',
                  border: 'none',
                  backgroundColor: '#1f5f3e',
                  color: '#fff',
                  fontSize: '0.8rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                Add
              </button>
            )}
          </div>
        )}
      </div>

      {/* Editor for non-default editing locale */}
      {editingLocale !== 'en' && (
        <div
          style={{
            backgroundColor: '#ffffff',
            borderRadius: '6px',
            border: '1px solid #dcd7ca',
            padding: '1rem',
            marginTop: '0.5rem',
          }}
        >
          <div style={{ marginBottom: '0.75rem', fontWeight: 600, fontSize: '0.88rem', color: '#1a2920' }}>
            Editing {SUPPORTED_LOCALES.find((l) => l.code === editingLocale)?.name} Translation
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
            <div>
              <label
                htmlFor={`trans-role-${editingLocale}`}
                style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, marginBottom: '0.25rem' }}
              >
                Translated Role / Title
              </label>
              <input
                id={`trans-role-${editingLocale}`}
                type="text"
                maxLength={180}
                value={editingTrans.role || ''}
                placeholder={profile.basics.role || 'e.g. Desarrollador de Software'}
                onChange={(e) => updateTranslationField('role', e.target.value)}
                style={{ width: '100%', padding: '0.5rem 0.7rem', borderRadius: '4px', border: '1px solid #d4cfc3' }}
              />
            </div>

            <div>
              <label
                htmlFor={`trans-about-${editingLocale}`}
                style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, marginBottom: '0.25rem' }}
              >
                Translated Bio / About
              </label>
              <textarea
                id={`trans-about-${editingLocale}`}
                rows={3}
                maxLength={3000}
                value={editingTrans.about || ''}
                placeholder={profile.basics.about || 'Translated bio...'}
                onChange={(e) => updateTranslationField('about', e.target.value)}
                style={{ width: '100%', padding: '0.5rem 0.7rem', borderRadius: '4px', border: '1px solid #d4cfc3', resize: 'vertical' }}
              />
            </div>

            {/* Project translations */}
            {profile.projects.length > 0 && (
              <div style={{ marginTop: '0.5rem' }}>
                <div style={{ fontSize: '0.82rem', fontWeight: 600, color: '#35433b', marginBottom: '0.4rem' }}>
                  Project Translations ({profile.projects.length})
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                  {profile.projects.map((proj, pIdx) => {
                    const projTrans = editingTrans.projects?.[proj.id] || {};
                    return (
                      <div
                        key={proj.id}
                        style={{
                          padding: '0.65rem 0.75rem',
                          borderRadius: '6px',
                          border: '1px dashed #d5d0c2',
                          backgroundColor: '#faf8f4',
                        }}
                      >
                        <div style={{ fontSize: '0.78rem', fontWeight: 600, color: '#56645b', marginBottom: '0.35rem' }}>
                          Project {pIdx + 1}: {proj.title || 'Untitled'}
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '0.4rem' }}>
                          <input
                            type="text"
                            maxLength={120}
                            value={projTrans.title || ''}
                            placeholder={proj.title ? `Translated title for "${proj.title}"` : 'Translated title'}
                            onChange={(e) => updateProjectTranslation(proj.id, 'title', e.target.value)}
                            style={{ width: '100%', padding: '0.4rem 0.6rem', borderRadius: '4px', border: '1px solid #d8d3c7', fontSize: '0.82rem' }}
                          />
                          <textarea
                            rows={2}
                            maxLength={3000}
                            value={projTrans.description || ''}
                            placeholder="Translated project description..."
                            onChange={(e) => updateProjectTranslation(proj.id, 'description', e.target.value)}
                            style={{ width: '100%', padding: '0.4rem 0.6rem', borderRadius: '4px', border: '1px solid #d8d3c7', fontSize: '0.82rem', resize: 'vertical' }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
