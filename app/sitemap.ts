import type { MetadataRoute } from 'next';
import { TOOLS } from '@/lib/tools-registry';
import {
  INDEXABLE_STATIC_ROUTES,
  LATEST_RELEASE_DATE,
  absoluteUrl,
} from '@/lib/seo';

const MAX_SITEMAP_URLS = 50000;

export default function sitemap(): MetadataRoute.Sitemap {
  const seen = new Set<string>();
  const entries: MetadataRoute.Sitemap = [];

  for (const route of INDEXABLE_STATIC_ROUTES) {
    const url = absoluteUrl(route.path || '/');
    if (seen.has(url)) continue;
    seen.add(url);
    entries.push({
      url,
      lastModified: LATEST_RELEASE_DATE,
      changeFrequency: route.changeFrequency,
      priority: route.priority,
    });
  }

  for (const tool of TOOLS) {
    if (!tool.slug) continue;
    const url = absoluteUrl(`/tools/${tool.slug}`);
    if (seen.has(url)) continue;
    seen.add(url);
    entries.push({
      url,
      lastModified: LATEST_RELEASE_DATE,
      changeFrequency: 'monthly',
      priority: tool.popular ? 0.9 : 0.7,
    });
    if (entries.length >= MAX_SITEMAP_URLS) break;
  }

  return entries;
}
