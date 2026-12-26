import type { Metadata } from 'next';
import { HomePageClient } from '@/components/pages/HomePageClient';
import { JsonLd } from '@/components/common/JsonLd';
import {
  buildHomeSoftwareAppJsonLd,
  createPageMetadata,
} from '@/lib/seo';

export const metadata: Metadata = createPageMetadata({
  title: 'OSJA — Everything you need. One place.',
  description:
    'Discover a growing collection of useful digital tools designed to make everyday tasks simpler, faster, and more accessible in English and Khmer.',
  path: '/',
  keywords: [
    'OSJA',
    'free online tools',
    '102 online tools',
    'PDF merger',
    'image compressor',
    'MP3 to MP4',
    'Khmer online tools',
    'privacy-first web tools',
  ],
});

export default function HomePage() {
  return (
    <>
      <JsonLd data={buildHomeSoftwareAppJsonLd()} />
      <HomePageClient />
    </>
  );
}
