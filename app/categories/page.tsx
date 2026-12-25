import type { Metadata } from 'next';
import { CategoriesPageClient } from '@/components/pages/CategoriesPageClient';
import { JsonLd } from '@/components/common/JsonLd';
import {
  buildBreadcrumbJsonLd,
  buildCollectionPageJsonLd,
  createPageMetadata,
} from '@/lib/seo';

const TITLE = 'Tool Categories — 11 Collections & 102 Tools | Toolio';
const DESCRIPTION =
  'Browse Toolio tools by category: PDF, Image, Audio, Video, Media Downloader, Text, Developer, Calculators, Design, Social Media, and Cambodia utilities.';

export const metadata: Metadata = createPageMetadata({
  title: TITLE,
  description: DESCRIPTION,
  path: '/categories',
  keywords: [
    'online tool categories',
    'PDF tools',
    'image tools',
    'video tools',
    'audio tools',
    'developer utilities',
    'Cambodia tools',
  ],
});

export default function CategoriesPage() {
  return (
    <>
      <JsonLd
        data={buildCollectionPageJsonLd({
          name: 'Toolio Categories',
          description: DESCRIPTION,
          path: '/categories',
        })}
      />
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: 'Home', path: '/' },
          { name: 'Categories', path: '/categories' },
        ])}
      />
      <CategoriesPageClient />
    </>
  );
}
