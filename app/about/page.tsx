'use client';

import Link from 'next/link';
import { Globe, ShieldCheck, Zap, HeartHandshake } from 'lucide-react';
import { useApp } from '@/components/providers/AppProvider';

export default function AboutPage() {
  const { t } = useApp();

  const principles = [
    { icon: HeartHandshake, title: t.about.p1Title, body: t.about.p1Body },
    { icon: ShieldCheck, title: t.about.p2Title, body: t.about.p2Body },
    { icon: Globe, title: t.about.p3Title, body: t.about.p3Body },
    { icon: Zap, title: t.about.p4Title, body: t.about.p4Body },
  ];

  return (
    <div className="mx-auto max-w-[920px] px-4 py-12 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold tracking-tight text-[#F8FAFC] sm:text-4xl">
        {t.about.title}
      </h1>
      <p className="mt-3 text-base leading-relaxed text-[#94A3B8]">{t.about.subtitle}</p>

      <section className="ot-card mt-10 p-6 sm:p-8">
        <h2 className="text-xl font-semibold text-[#F8FAFC]">{t.about.missionTitle}</h2>
        <p className="mt-3 text-[15px] leading-relaxed text-[#CBD5E1]">{t.about.missionBody}</p>
      </section>

      <section className="mt-12">
        <h2 className="mb-5 text-xl font-semibold text-[#F8FAFC]">{t.about.principlesTitle}</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          {principles.map(({ icon: Icon, title, body }) => (
            <div key={title} className="ot-card p-6">
              <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg bg-[#222431] text-[#8B5CF6]">
                <Icon className="h-5 w-5" />
              </div>
              <h3 className="text-base font-semibold text-[#F8FAFC]">{title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-[#94A3B8]">{body}</p>
            </div>
          ))}
        </div>
      </section>

      <div className="mt-10 flex flex-wrap gap-3">
        <Link href="/tools" className="ot-btn-primary">
          {t.hero.browseAll}
        </Link>
        <Link href="/privacy" className="ot-btn-secondary">
          {t.nav.privacy}
        </Link>
      </div>
    </div>
  );
}
