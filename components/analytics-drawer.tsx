'use client';

import { useEffect, useRef } from 'react';
import { Icon } from '@/components/icon';
import { AnalyticsDashboard } from '@/components/analytics-dashboard';

export interface AnalyticsDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  slug?: string | null;
  isPublished?: boolean;
}

export function AnalyticsDrawer({
  isOpen,
  onClose,
  slug,
  isPublished = false,
}: AnalyticsDrawerProps) {
  const drawerRef = useRef<HTMLDivElement>(null);

  // Close on Escape key press
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <>
      <div
        className="analytics-drawer-overlay"
        onClick={onClose}
        aria-hidden="true"
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(20, 24, 21, 0.45)',
          backdropFilter: 'blur(3px)',
          zIndex: 1000,
          animation: 'fadeIn 0.2s ease-out forwards',
        }}
      />
      <div
        ref={drawerRef}
        role="dialog"
        aria-modal="true"
        aria-label="Portfolio Analytics"
        className="analytics-drawer"
        style={{
          position: 'fixed',
          top: 0,
          right: 0,
          bottom: 0,
          width: 'min(520px, 100vw)',
          backgroundColor: '#fffefa',
          boxShadow: '-8px 0 32px rgba(20, 24, 21, 0.16)',
          zIndex: 1001,
          display: 'flex',
          flexDirection: 'column',
          overflowY: 'auto',
          animation: 'slideInRight 0.28s cubic-bezier(0.16, 1, 0.3, 1) forwards',
        }}
      >
        <header
          style={{
            padding: '1.25rem 1.5rem',
            borderBottom: '1px solid #e7e5dc',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            position: 'sticky',
            top: 0,
            background: '#fffefa',
            zIndex: 10,
          }}
        >
          <div>
            <span className="eyebrow" style={{ fontSize: '0.68rem', letterSpacing: '0.08em' }}>VISITOR INTELLIGENCE</span>
            <h2 style={{ margin: '0.2rem 0 0', fontSize: '1.15rem', color: '#252d29', fontWeight: 700 }}>
              Portfolio Analytics
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close analytics drawer"
            style={{
              background: 'transparent',
              border: 'none',
              borderRadius: '6px',
              padding: '6px',
              cursor: 'pointer',
              color: '#69736d',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            ✕
          </button>
        </header>

        <div style={{ padding: '1.5rem', flex: 1 }}>
          <AnalyticsDashboard slug={slug} isPublished={isPublished} />
        </div>
      </div>
    </>
  );
}
