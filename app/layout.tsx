import type { Metadata, Viewport } from 'next';
import { JetBrains_Mono, Noto_Sans_Khmer, Plus_Jakarta_Sans } from 'next/font/google';
import './globals.css';
import { AppShell } from '@/components/layout/AppShell';
import { Analytics } from '@vercel/analytics/next';

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-jakarta',
  display: 'swap',
});

const jetbrains = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-jetbrains',
  display: 'swap',
});

const khmer = Noto_Sans_Khmer({
  subsets: ['khmer'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-khmer',
  display: 'swap',
});

export const viewport: Viewport = {
  themeColor: '#101116',
  width: 'device-width',
  initialScale: 1,
};

export const metadata: Metadata = {
  title: 'Toolio — Everything you need. One place.',
  description:
    '60 free, privacy-first online tools in English and Khmer for PDFs, images, text, developers, calculators, design, social media, and Cambodia utilities.',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: 'Toolio',
  },
  icons: {
    icon: [
      { url: '/pwa-192x192.png', sizes: '192x192', type: 'image/png' },
      { url: '/pwa-512x512.png', sizes: '512x512', type: 'image/png' },
    ],
    shortcut: '/pwa-192x192.png',
    apple: '/apple-touch-icon.png',
  },
  openGraph: {
    title: 'Toolio — Everything you need. One place.',
    description:
      '60 free, privacy-first online tools in English and Khmer for PDFs, images, text, developers, calculators, design, social media, and Cambodia utilities.',
    type: 'website',
    images: ['/assets/aistudio/ourtools-avatar-256_c706e171.png'],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Toolio — Everything you need. One place.',
    description:
      '60 free, privacy-first online tools in English and Khmer for PDFs, images, text, developers, calculators, design, social media, and Cambodia utilities.',
    images: ['/assets/aistudio/ourtools-avatar-256_c706e171.png'],
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${jakarta.variable} ${jetbrains.variable} ${khmer.variable}`}
      suppressHydrationWarning
    >
      <body suppressHydrationWarning>
        <AppShell>{children}</AppShell>
        <Analytics />
      </body>
    </html>
  );
}
