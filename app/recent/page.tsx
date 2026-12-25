import type { Metadata } from 'next';
import { RecentPageClient } from '@/components/pages/RecentPageClient';
import { createPageMetadata } from '@/lib/seo';

export const metadata: Metadata = createPageMetadata({
  title: 'Recent Tools & History — Toolio',
  description: 'Your locally saved recently used tools and processing history on Toolio.',
  path: '/recent',
  noIndex: true,
});

export default function RecentPage() {
  return <RecentPageClient />;
}
