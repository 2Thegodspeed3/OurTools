'use client';

import Link from 'next/link';
import { Compass } from 'lucide-react';
import { useApp } from '@/components/providers/AppProvider';

export default function NotFound() {
  const { t } = useApp();

  return (
    <div className="mx-auto flex max-w-lg flex-col items-center justify-center px-4 py-28 text-center">
      <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl border border-[#262230] bg-[#111018] text-[#A78BFA] shadow-[0_0_32px_-12px_rgba(139,92,246,0.45)]">
        <Compass className="h-7 w-7" />
      </div>
      <p className="font-mono text-xs font-medium text-[#A78BFA] tabular-nums">404</p>
      <h1 className="ot-metallic-text mt-2 text-3xl font-bold tracking-tight">{t.notFound.title}</h1>
      <p className="mt-3 text-sm leading-relaxed text-[#92909F]">{t.notFound.subtitle}</p>
      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <Link href="/" className="ot-btn-primary">
          {t.notFound.backHome}
        </Link>
        <Link href="/tools" className="ot-btn-secondary">
          {t.notFound.browseTools}
        </Link>
      </div>
    </div>
  );
}
