import { Suspense } from 'react';
import { AllToolsClient } from '@/components/pages/AllToolsClient';

export default function AllToolsPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-[1280px] px-4 py-10 sm:px-6 lg:px-8">
          <div className="h-9 w-48 animate-pulse rounded-lg bg-[#191A23]" />
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="h-44 animate-pulse rounded-xl bg-[#191A23]" />
            ))}
          </div>
        </div>
      }
    >
      <AllToolsClient />
    </Suspense>
  );
}
