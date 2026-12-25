import type { Metadata } from 'next';
import { AboutPageClient } from '@/components/pages/AboutPageClient';
import { JsonLd } from '@/components/common/JsonLd';
import {
  SITE_NAME,
  absoluteUrl,
  buildBreadcrumbJsonLd,
  createPageMetadata,
} from '@/lib/seo';

export const metadata: Metadata = createPageMetadata({
  title: 'About Toolio — Free Privacy-First Online Tools',
  description:
    'Learn why Toolio was built: 102 free, fast, privacy-first browser tools in English and Khmer with no account or paywall required.',
  path: '/about',
  keywords: ['about Toolio', 'privacy-first online tools', 'free Khmer tools'],
});

export default function AboutPage() {
  const aboutSchema = {
    '@context': 'https://schema.org',
    '@type': 'AboutPage',
    name: `About ${SITE_NAME}`,
    url: absoluteUrl('/about'),
    description:
      'Mission, principles, and contact information for the Toolio free browser-based utility suite.',
    inLanguage: ['en', 'km'],
  };

  return (
    <>
      <JsonLd data={aboutSchema} />
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: 'Home', path: '/' },
          { name: 'About', path: '/about' },
        ])}
      />
      <AboutPageClient />
    </>
  );
}
