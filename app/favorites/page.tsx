import type { Metadata } from 'next';
import { FavoritesPageClient } from '@/components/pages/FavoritesPageClient';
import { createPageMetadata } from '@/lib/seo';

export const metadata: Metadata = createPageMetadata({
  title: 'Favorite Tools — Toolio',
  description: 'Your locally saved favorite tools on Toolio.',
  path: '/favorites',
  noIndex: true,
});

export default function FavoritesPage() {
  return <FavoritesPageClient />;
}
