import type { Metadata } from 'next';
import { SettingsPageClient } from '@/components/pages/SettingsPageClient';
import { createPageMetadata } from '@/lib/seo';

export const metadata: Metadata = createPageMetadata({
  title: 'Settings & Preferences — Toolio',
  description: 'Manage language, exchange rate defaults, and local storage preferences on Toolio.',
  path: '/settings',
  noIndex: true,
});

export default function SettingsPage() {
  return <SettingsPageClient />;
}
