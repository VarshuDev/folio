# PRD: Folio Studio V2 - Comprehensive Feature Expansion & Polish

## Overview
A phased enhancement suite for Folio Portfolio Studio introducing 4 major capabilities:
1. **Phase 1: PDF Portfolio & Print Optimizer** — Clean `@media print` styling across all 22 templates with an instant print/PDF export trigger.
2. **Phase 2: Live In-Studio Analytics & Insights Dashboard** — In-app privacy-first analytics viewer showing views, clicks, and top referrers.
3. **Phase 3: Social Share & OpenGraph Preview Card Studio** — Real-time social card preview for LinkedIn, Twitter, and messaging apps with custom metadata.
4. **Phase 4: Click-to-Edit Live Preview & Design Density** — Interactive click-to-edit inspection between preview and builder, plus compact/comfortable density and custom hex palette picker.

---

## User Stories

### Phase 1: PDF Portfolio & Print Optimizer
- **US-001**: Add `@media print` stylesheets to format all 22 templates cleanly for standard A4 and Letter paper, hiding studio chrome, forcing white backgrounds, and preventing awkward page breaks.
- **US-002**: Add a "Save as PDF / Print" action button to the Export modal and Preview bar that triggers browser print formatting.
- **US-003**: Add an optional Executive 1-page condensed print mode toggle for quick resume sheets.

### Phase 2: In-Studio Analytics & Insights Dashboard
- **US-004**: Add analytics summary API endpoint `/api/portfolio/analytics/summary` to return aggregated 7-day/30-day views, top project clicks, and referrers.
- **US-005**: Build `AnalyticsDrawer` component with calm paper UI displaying views, daily bar chart, top project clicks, and referrers.
- **US-006**: Integrate the analytics trigger button and status pill into the Studio header bar for published portfolios.

### Phase 3: Social Share & OpenGraph Preview Card Studio
- **US-007**: Add `social` metadata fields (`socialTitle`, `socialDescription`) to `DesignConfigSchema` with backward compatibility.
- **US-008**: Build `SocialPreviewCard` component rendering live realistic card previews for LinkedIn, Twitter/X, and WhatsApp.
- **US-009**: Integrate the Social Preview panel into the Design stage of `components/builder.tsx`.

### Phase 4: Click-to-Edit Live Preview & Design Density
- **US-010**: Extend `DesignConfigSchema` with `density` ('compact' | 'comfortable') and `customAccentHex`, updating `getCustomizerTheme`.
- **US-011**: Add Density toggle and Custom Hex Color Picker controls in `components/builder.tsx` Step 6.
- **US-012**: Build Click-to-Edit Inspector in `components/builder.tsx` so clicking any preview section jumps to that builder step and focuses the field.

---

## Functional Requirements
- **FR-1**: Print formatting must suppress UI bars, drawer buttons, and dark mode backgrounds to save ink and look professional on paper.
- **FR-2**: All analytical data must remain privacy-safe without tracking IP addresses or using cookies.
- **FR-3**: Social previews must reflect current profile information automatically if custom social fields are left empty.
- **FR-4**: Click-to-edit mode must be toggleable so browsing and interacting with links/case-study drawers remains natural.
- **FR-5**: 100% backward compatibility for existing profile drafts and test suites.
