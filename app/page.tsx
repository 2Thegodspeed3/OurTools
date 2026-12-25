import type { Metadata } from 'next';
import { HomePageClient } from '@/components/pages/HomePageClient';
import { JsonLd } from '@/components/common/JsonLd';
import {
  buildHomeSoftwareAppJsonLd,
  createPageMetadata,
} from '@/lib/seo';

export const metadata: Metadata = createPageMetadata({
  title: 'Toolio — 102 Free Online Tools in English & Khmer',
  description:
    'Free, privacy-first online tools for PDFs, images, audio, video, text, developers, calculators, design, social media, and Cambodia utilities.',
  path: '/',
  keywords: [
    'Toolio',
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
