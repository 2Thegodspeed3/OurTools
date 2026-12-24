import type { Metadata } from 'next';
import { ChangelogClient } from '@/components/pages/ChangelogClient';

export const metadata: Metadata = {
  title: 'Changelog — Toolio',
  description:
    'Release history, new tool additions, performance upgrades, and fixes for Toolio.',
  openGraph: {
    title: 'Changelog — Toolio',
    description:
      'Release history, new tool additions, performance upgrades, and fixes for Toolio.',
    type: 'website',
  },
  twitter: {
    card: 'summary',
    title: 'Changelog — Toolio',
    description:
      'Release history, new tool additions, performance upgrades, and fixes for Toolio.',
  },
};

export default function ChangelogPage() {
  return <ChangelogClient />;
}
