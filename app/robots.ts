import type { MetadataRoute } from 'next';
import { NON_INDEXABLE_ROUTES, getSiteUrl } from '@/lib/seo';

export default function robots(): MetadataRoute.Robots {
  const baseUrl = getSiteUrl();
  return {
    rules: [
      {
        userAgent: '*',
        allow: ['/', '/_next/static/', '/assets/'],
        disallow: ['/api/', ...NON_INDEXABLE_ROUTES],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
    host: baseUrl,
  };
}
