import type { Metadata } from 'next';
import { FavoritesPageClient } from '@/components/pages/FavoritesPageClient';
import { createPageMetadata } from '@/lib/seo';

export const metadata: Metadata = createPageMetadata({
  title: 'Favorite Tools — OSJA',
  description: 'Your locally saved favorite tools on OSJA.',
  path: '/favorites',
  noIndex: true,
});

export default function FavoritesPage() {
  return <FavoritesPageClient />;
}
