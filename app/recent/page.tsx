import type { Metadata } from 'next';
import { RecentPageClient } from '@/components/pages/RecentPageClient';
import { createPageMetadata } from '@/lib/seo';

export const metadata: Metadata = createPageMetadata({
  title: 'Recent Tools & History — OSJA',
  description: 'Your locally saved recently used tools and processing history on OSJA.',
  path: '/recent',
  noIndex: true,
});

export default function RecentPage() {
  return <RecentPageClient />;
}
