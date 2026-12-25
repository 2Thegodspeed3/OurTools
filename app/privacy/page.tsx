'use client';

import { ShieldCheck } from 'lucide-react';
import { useApp } from '@/components/providers/AppProvider';

export default function PrivacyPage() {
  const { t } = useApp();

  return (
    <div className="mx-auto max-w-[860px] px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-3 inline-flex items-center gap-2 text-xs font-medium text-[#A78BFA]">
        <ShieldCheck className="h-4 w-4" />
        <span>{t.privacy.updated}</span>
      </div>
      <h1 className="ot-metallic-text text-3xl font-bold tracking-tight sm:text-4xl">
        {t.privacy.title}
      </h1>
      <p className="mt-3 text-base leading-relaxed text-[#92909F]">{t.privacy.subtitle}</p>

      <div className="mt-10 divide-y divide-[#262230] rounded-xl border border-[#262230] bg-[#111018]">
        {t.privacy.sections.map((section) => (
          <section key={section.heading} className="p-6 sm:p-7">
            <h2 className="text-lg font-semibold text-[#F5F5F7]">{section.heading}</h2>
            <p className="mt-2 text-sm leading-relaxed text-[#E5E7F2]/85">{section.body}</p>
          </section>
        ))}
      </div>
    </div>
  );
}
