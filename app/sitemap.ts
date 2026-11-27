import type { MetadataRoute } from 'next';
import { getPublishingRepository } from '@/lib/publishing/repository';

export const dynamic = 'force-dynamic';
export const revalidate = 3600; // revalidate hourly

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://folio.site';
  const repository = getPublishingRepository();
  const publicSlugs = await repository.listPublicSlugs();

  const portfolioEntries: MetadataRoute.Sitemap = publicSlugs.map((item) => ({
    url: `${baseUrl}/p/${item.slug}`,
    lastModified: item.updatedAt ? new Date(item.updatedAt) : new Date(),
    changeFrequency: 'weekly',
    priority: 0.8,
  }));

  return [
    {
      url: baseUrl,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 1.0,
    },
    ...portfolioEntries,
  ];
}
