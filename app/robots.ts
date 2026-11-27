import type { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://folio.site';

  return {
    rules: [
      {
        userAgent: '*',
        allow: ['/', '/p/*'],
        disallow: ['/api/*', '/studio', '/_next/*'],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
