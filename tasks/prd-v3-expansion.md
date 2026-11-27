# Folio V3 — Expansion PRD

## Executive Summary
Folio V3 extends the Portfolio Studio platform across four strategic pillars:
1. **Custom Domains, SEO & Structured Data Engine** (Sitemaps, robots.txt, Schema.org JSON-LD, and DNS diagnostics).
2. **Rich Project Media & Interactive Embeds** (YouTube, Vimeo, Loom, Figma prototype, and CodeSandbox embeds inside project cards and case study drawers).
3. **Testimonial & Endorsement Collection Portal** (Expiring invite tokens, public submission flow, and in-studio approval inbox).
4. **Multi-Language Portfolio Localization (i18n)** (Multi-locale schema, live language switcher, and in-studio translation editor).

## 12 Right-Sized User Stories

### Phase 1: Custom Domains, SEO & Structured Data Engine
- **US-001**: Add dynamic `app/sitemap.ts` and `app/robots.ts` routes for published portfolios and studio pages.
- **US-002**: Inject Schema.org JSON-LD structured data (`Person`, `ProfilePage`, `ItemList`) in `app/p/[slug]/page.tsx`.
- **US-003**: Build Custom Domain DNS diagnostics helper in Studio with verification API.

### Phase 2: Rich Project Media & Interactive Embeds
- **US-004**: Extend `ProjectSchema` with `embedUrl` and `embedType`.
- **US-005**: Build `components/project-embed-player.tsx` with responsive iframe sanitization & provider detection.
- **US-006**: Mount Project Embed input in Studio Project editor and render player in cards and case studies.

### Phase 3: Testimonial & Endorsement Collection Portal
- **US-007**: Build Endorsement invitation token generation API & repository (`/api/portfolio/endorsements/invite`).
- **US-008**: Build public Endorsement Submission page (`app/endorse/[token]/page.tsx`) with validation.
- **US-009**: Build In-Studio Endorsement Review inbox in Step 5 with One-Click Approve into portfolio.

### Phase 4: Multi-Language Portfolio Localization (i18n)
- **US-010**: Extend `ProfileDocumentSchema` and `DesignConfigSchema` with localization support.
- **US-011**: Build client-side Language Switcher widget in portfolio header.
- **US-012**: Build In-Studio Localization Manager in Step 6.
