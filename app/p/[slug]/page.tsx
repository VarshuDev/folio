import { getPublishingRepository } from '@/lib/publishing/repository';
import { sanitizeDomainInput } from '@/lib/domain-shared';
import { PortfolioRenderer } from '@/components/portfolio-renderer';
import { AnalyticsTracker } from '@/components/analytics-tracker';
import { ContactForm } from '@/components/contact-form';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';

export const revalidate = 60;

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const repository = getPublishingRepository();
  const publication = await repository.getPublicationBySlug(slug);

  if (!publication || !publication.isPublic || (publication as unknown as { mode?: string }).mode === 'advanced') {
    return {
      title: 'Portfolio Not Found — folio',
      robots: { index: false },
    };
  }

  const name = publication.profile.basics.name || 'Portfolio';
  const role = publication.profile.basics.role;
  const about = publication.profile.basics.about;

  const title = publication.design?.socialTitle?.trim() || `${name} — folio`;
  const description =
    publication.design?.socialDescription?.trim() ||
    (role ? `${name} — ${role}` : (about ? (about.length > 160 ? about.slice(0, 157) + '...' : about) : `${name}'s portfolio`));

  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://folio.site';
  const customHost = sanitizeDomainInput(publication.design?.customDomain || '');
  const canonicalUrl = customHost ? `https://${customHost}` : `${baseUrl}/p/${slug}`;

  return {
    title,
    description,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title,
      description,
      type: 'profile',
      url: canonicalUrl,
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
    },
  };
}

export function generatePortfolioJsonLd(publication: NonNullable<Awaited<ReturnType<ReturnType<typeof getPublishingRepository>['getPublicationBySlug']>>>, slug: string) {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://folio.site';
  const customHost = sanitizeDomainInput(publication.design?.customDomain || '');
  const pageUrl = customHost ? `https://${customHost}` : `${baseUrl}/p/${slug}`;
  const basics = publication.profile.basics;
  const links = publication.profile.links;
  const locales = publication.design?.locales?.filter(Boolean);

  const sameAs: string[] = [];
  if (links.github) sameAs.push(links.github.startsWith('http') ? links.github : `https://${links.github}`);
  if (links.linkedin) sameAs.push(links.linkedin.startsWith('http') ? links.linkedin : `https://${links.linkedin}`);
  if (links.other && links.other.length > 0) {
    for (const item of links.other) {
      if (item.url) sameAs.push(item.url.startsWith('http') ? item.url : `https://${item.url}`);
    }
  }

  const person: Record<string, unknown> = {
    '@type': 'Person',
    name: basics.name || 'Portfolio Creator',
    jobTitle: basics.role || undefined,
    description: basics.about || undefined,
    url: pageUrl,
    sameAs: sameAs.length > 0 ? sameAs : undefined,
    knowsLanguage: locales && locales.length > 0 ? locales : undefined,
  };

  if (publication.profile.skills && publication.profile.skills.length > 0) {
    person.knowsAbout = publication.profile.skills;
  }

  if (publication.profile.education?.college) {
    person.alumniOf = {
      '@type': 'EducationalOrganization',
      name: publication.profile.education.college,
    };
  }

  return {
    '@context': 'https://schema.org',
    '@type': 'ProfilePage',
    inLanguage: publication.design?.defaultLocale || locales?.[0] || 'en',
    mainEntity: person,
    dateModified: publication.updatedAt || undefined,
  };
}

export default async function PublishedPortfolioPage({ params }: PageProps) {
  const { slug } = await params;
  const repository = getPublishingRepository();
  const publication = await repository.getPublicationBySlug(slug);

  if (!publication || !publication.isPublic || (publication as unknown as { mode?: string }).mode === 'advanced') {
    notFound();
  }

  const showContactForm = publication.design.visibleSections.contact;
  const jsonLd = generatePortfolioJsonLd(publication, slug);

  return (
    <main className="published-portfolio-view" role="main">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <AnalyticsTracker slug={slug} />
      <PortfolioRenderer profile={publication.profile} design={publication.design} />
      {showContactForm && (
        <div style={{ maxWidth: '780px', margin: '0 auto', padding: '0 20px 60px' }}>
          <ContactForm slug={slug} creatorName={publication.profile.basics.name || 'Creator'} />
        </div>
      )}
    </main>
  );
}
