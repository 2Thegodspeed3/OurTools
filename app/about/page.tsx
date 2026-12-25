'use client';

import Link from 'next/link';
import { ExternalLink, Globe, HeartHandshake, ShieldCheck, Zap } from 'lucide-react';
import { useApp } from '@/components/providers/AppProvider';
import { BrandLogo } from '@/components/common/BrandLogo';

const CREATOR_FACEBOOK_URL = 'https://www.facebook.com/share/1FNTASFSpL/?mibextid=wwXIfr';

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
      <div className="flex items-center gap-4">
        <BrandLogo size={60} glow priority />
        <div>
          <h1 className="ot-metallic-text text-3xl font-bold tracking-tight sm:text-4xl">
            {t.about.title}
          </h1>
          <p className="mt-1 text-base leading-relaxed text-[#92909F]">{t.about.subtitle}</p>
        </div>
      </div>

      <section className="ot-card mt-10 p-6 sm:p-8">
        <h2 className="text-xl font-semibold text-[#F5F5F7]">{t.about.missionTitle}</h2>
        <p className="mt-3 text-[15px] leading-relaxed text-[#E5E7F2]/85">{t.about.missionBody}</p>
      </section>

      <section className="ot-card mt-6 p-6 sm:p-8">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-4">
            <BrandLogo size={48} />
            <div>
              <h2 className="text-xl font-semibold text-[#F5F5F7]">{t.about.creatorTitle}</h2>
              <p className="mt-1.5 max-w-xl text-sm leading-relaxed text-[#92909F]">
                {t.about.creatorBio}
              </p>
            </div>
          </div>
          <a
            href={CREATOR_FACEBOOK_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="ot-btn-primary inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap"
          >
            <span>{t.about.contactFacebook}</span>
            <ExternalLink className="h-4 w-4" />
          </a>
        </div>
      </section>

      <section className="mt-12">
        <h2 className="mb-5 text-xl font-semibold text-[#F5F5F7]">{t.about.principlesTitle}</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          {principles.map(({ icon: Icon, title, body }) => (
            <div key={title} className="ot-card p-6">
              <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg border border-[#262230] bg-[#0B0A10] text-[#A78BFA]">
                <Icon className="h-5 w-5" />
              </div>
              <h3 className="text-base font-semibold text-[#F5F5F7]">{title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-[#92909F]">{body}</p>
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
