import type { Metadata } from 'next';
import { ChangelogClient } from '@/components/pages/ChangelogClient';
import { JsonLd } from '@/components/common/JsonLd';
import { buildBreadcrumbJsonLd, createPageMetadata } from '@/lib/seo';

export const metadata: Metadata = createPageMetadata({
  title: 'Changelog — Updates & Release Notes | OSJA',
  description:
    'Release history, new tool additions, performance improvements, and bug fixes for the OSJA free online tools platform.',
  path: '/changelog',
  keywords: ['OSJA changelog', 'OSJA release notes', 'OSJA updates'],
});

export default function ChangelogPage() {
  return (
    <>
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: 'Home', path: '/' },
          { name: 'Changelog', path: '/changelog' },
        ])}
      />
      <ChangelogClient />
    </>
  );
}
