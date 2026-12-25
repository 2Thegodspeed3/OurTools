import type { Metadata } from 'next';
import { Suspense } from 'react';
import { AllToolsClient } from '@/components/pages/AllToolsClient';
import { JsonLd } from '@/components/common/JsonLd';
import {
  buildBreadcrumbJsonLd,
  buildCollectionPageJsonLd,
  createPageMetadata,
} from '@/lib/seo';

const TITLE = 'All 102 Free Online Tools — Search & Filter | Toolio';
const DESCRIPTION =
  'Search, filter, and sort all 102 free browser-based tools on Toolio covering PDFs, images, audio, video, text, developer code, calculators, and Cambodia utilities.';

export const metadata: Metadata = createPageMetadata({
  title: TITLE,
  description: DESCRIPTION,
  path: '/tools',
  keywords: [
    'all online tools',
    'free web utilities',
    'PDF converter',
    'image editor online',
    'FFmpeg browser tools',
    'Toolio catalog',
  ],
});

export default function AllToolsPage() {
  return (
    <>
      <JsonLd
        data={buildCollectionPageJsonLd({
          name: 'All Toolio Tools',
          description: DESCRIPTION,
          path: '/tools',
        })}
      />
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: 'Home', path: '/' },
          { name: 'All Tools', path: '/tools' },
        ])}
      />
      <Suspense
        fallback={
          <div className="mx-auto max-w-[1280px] px-4 py-10 sm:px-6 lg:px-8">
            <div className="ot-skeleton h-9 w-48 rounded-lg" />
            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="ot-skeleton h-44 rounded-xl border border-[#262230]" />
              ))}
            </div>
          </div>
        }
      >
        <AllToolsClient />
      </Suspense>
    </>
  );
}
