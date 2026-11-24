import { useState } from 'react';
import { Icon } from '@/components/icon';
import { CorePortfolio, CORE_TEMPLATE_IDS } from '@/components/core-portfolio';
import { PortfolioRenderer } from '@/components/portfolio-renderer';
import type { DesignConfig, ProfileDocument } from '@/lib/profile-schema';

export function PortfolioPreview({
  profile,
  design,
  viewport,
  onViewportChange,
  onNavigateStep,
}: {
  profile: ProfileDocument;
  design: DesignConfig;
  viewport: 'desktop' | 'mobile';
  onViewportChange: (viewport: 'desktop' | 'mobile') => void;
  onNavigateStep?: (step: number) => void;
}) {
  const [inspectorActive, setInspectorActive] = useState(false);

  const slug = profile.basics.name
    ? profile.basics.name.toLowerCase().replace(/[^a-z0-9]+/g, '')
    : 'yourname';
  const isCore = CORE_TEMPLATE_IDS.includes(design.templateId);

  const handlePreviewClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!inspectorActive) return;

    e.preventDefault();
    e.stopPropagation();

    if (!onNavigateStep) return;

    const target = e.target as HTMLElement;
    const sectionEl = target.closest(
      'section, article, header, footer, [data-section], [class*="-hero"], [class*="-about"], [class*="-skills"], [class*="-project"], [class*="-education"], [class*="-contact"], [class*="-link"]'
    );

    if (sectionEl) {
      const text = (sectionEl.textContent || '').toLowerCase();
      const rawClasses =
        typeof sectionEl.className === 'string'
          ? sectionEl.className
          : sectionEl.className && typeof (sectionEl.className as { baseVal?: string }).baseVal === 'string'
            ? (sectionEl.className as { baseVal: string }).baseVal
            : '';
      const classList = rawClasses.toLowerCase();
      const tagName = sectionEl.tagName.toLowerCase();

      let targetStep = 0; // Default: About you
      if (classList.includes('skill') || text.includes('skills') || text.includes('technologies')) {
        targetStep = 2; // Skills
      } else if (classList.includes('project') || text.includes('project') || text.includes('case study') || text.includes('builds')) {
        targetStep = 3; // Projects
      } else if (classList.includes('edu') || text.includes('education') || text.includes('degree') || text.includes('university') || text.includes('school')) {
        targetStep = 1; // Education
      } else if (classList.includes('link') || classList.includes('contact') || text.includes('reach out') || text.includes('recommend') || tagName === 'footer') {
        targetStep = 4; // Highlights & links
      } else if (classList.includes('hero') || classList.includes('about') || classList.includes('bio') || tagName === 'header') {
        targetStep = 0; // About you
      }

      onNavigateStep(targetStep);
    }
  };

  const handlePrintSummary = () => {
    document.body.classList.add('print-mode--summary');
    const cleanup = () => {
      document.body.classList.remove('print-mode--summary');
      window.removeEventListener('afterprint', cleanup);
    };
    window.addEventListener('afterprint', cleanup);
    window.print();
    setTimeout(cleanup, 4000);
  };

  return (
    <aside className="preview-column" aria-label="Live portfolio preview">
      <div className="preview-toolbar">
        <div className="preview-label">
          <span className="preview-live-dot" /> LIVE PREVIEW
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <button
            type="button"
            className={`preview-inspector-btn ${inspectorActive ? 'active' : ''}`}
            title={inspectorActive ? 'Exit Click-to-Edit Inspector' : 'Enable Click-to-Edit Inspector (Click any section to edit)'}
            aria-pressed={inspectorActive}
            onClick={() => setInspectorActive(!inspectorActive)}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '4px',
              padding: '4px 8px',
              border: inspectorActive ? '1px solid #2b593f' : '1px solid #d6d9cf',
              borderRadius: '6px',
              background: inspectorActive ? '#edf4f0' : '#fff',
              color: inspectorActive ? '#1e4632' : '#414c44',
              fontSize: '11px',
              fontWeight: inspectorActive ? 700 : 500,
              cursor: 'pointer',
              transition: 'all 0.15s ease',
            }}
          >
            <Icon name="pencil" size={12} />
            <span>{inspectorActive ? 'Inspecting' : 'Inspect'}</span>
          </button>
          <div style={{ display: 'inline-flex', alignItems: 'center', background: '#fff', border: '1px solid #d6d9cf', borderRadius: '6px', overflow: 'hidden' }}>
            <button
              type="button"
              className="preview-print-btn"
              title="Print Full Portfolio or Save as PDF"
              aria-label="Print Full Portfolio or Save as PDF"
              onClick={() => {
                document.body.classList.remove('print-mode--summary');
                window.print();
              }}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px',
                padding: '4px 7px',
                border: 'none',
                background: 'transparent',
                fontSize: '11px',
                fontWeight: 600,
                color: '#414c44',
                cursor: 'pointer',
              }}
            >
              <span aria-hidden="true">🖨️</span>
              <span>Print</span>
            </button>
            <button
              type="button"
              title="Print Executive 1-Page Summary Sheet"
              aria-label="Print Executive 1-Page Summary Sheet"
              onClick={handlePrintSummary}
              style={{
                borderLeft: '1px solid #e2ded4',
                borderTop: 'none',
                borderRight: 'none',
                borderBottom: 'none',
                padding: '4px 6px',
                background: '#faf9f5',
                fontSize: '10px',
                fontWeight: 500,
                color: '#68776e',
                cursor: 'pointer',
              }}
            >
              1-Page
            </button>
          </div>
          <div className="viewport-switch" role="group" aria-label="Portfolio preview size">
          <button
            className={viewport === 'desktop' ? 'active' : ''}
            aria-pressed={viewport === 'desktop'}
            aria-label="Desktop preview"
            type="button"
            onClick={() => onViewportChange('desktop')}
          >
            <Icon name="monitor" size={16} />
          </button>
          <button
            className={viewport === 'mobile' ? 'active' : ''}
            aria-pressed={viewport === 'mobile'}
            aria-label="Mobile preview"
            type="button"
            onClick={() => onViewportChange('mobile')}
          >
            <Icon name="phone" size={16} />
          </button>
          </div>
        </div>
      </div>
      <div className={`preview-frame ${viewport === 'mobile' ? 'is-mobile' : ''}`}>
        <div className="preview-browserbar">
          <div className="preview-browser-dots" aria-hidden="true">
            <span className="dot dot-red" />
            <span className="dot dot-yellow" />
            <span className="dot dot-green" />
          </div>
          <div className="preview-browser-url">
            <Icon name="lock" size={11} />
            <span>{slug}.folio.site</span>
          </div>
          <div className="preview-browser-spacer" aria-hidden="true" />
        </div>
        {inspectorActive && (
          <div
            className="preview-inspector-banner"
            style={{
              background: '#edf4f0',
              color: '#1e4632',
              borderBottom: '1px solid #cce2d6',
              padding: '5px 12px',
              fontSize: '11px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              fontWeight: 500,
            }}
          >
            <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#2b593f' }} />
              <span><strong>Inspector active:</strong> Click any section to jump directly to its editor</span>
            </span>
            <button
              type="button"
              onClick={() => setInspectorActive(false)}
              style={{
                background: 'transparent',
                border: 'none',
                fontSize: '11px',
                fontWeight: 600,
                color: '#1e4632',
                cursor: 'pointer',
                textDecoration: 'underline',
              }}
            >
              Done
            </button>
          </div>
        )}
        <div
          className={`preview-content ${inspectorActive ? 'inspector-mode--active' : ''}`}
          onClickCapture={handlePreviewClick}
        >
          {isCore ? (
            <CorePortfolio profile={profile} design={design} />
          ) : (
            <PortfolioRenderer profile={profile} design={design} />
          )}
        </div>
      </div>
      <div className="preview-tip">
        <span aria-hidden="true">◉</span> This is how your site will look on the web.
      </div>
    </aside>
  );
}
