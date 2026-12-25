import type { Metadata } from 'next';
import { PrivacyPageClient } from '@/components/pages/PrivacyPageClient';
import { JsonLd } from '@/components/common/JsonLd';
import { buildBreadcrumbJsonLd, createPageMetadata } from '@/lib/seo';

export const metadata: Metadata = createPageMetadata({
  title: 'Privacy Policy — How Toolio Protects Your Data',
  description:
    'Read how Toolio handles your files and preferences. Most tools process locally in your browser with no file uploads, accounts, or tracking cookies.',
  path: '/privacy',
  keywords: ['Toolio privacy policy', 'local browser processing', 'no upload tools'],
});

export default function PrivacyPage() {
  return (
    <>
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: 'Home', path: '/' },
          { name: 'Privacy Policy', path: '/privacy' },
        ])}
      />
      <PrivacyPageClient />
    </>
  );
}
