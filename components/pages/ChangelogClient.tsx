'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, History, Sparkles, Wrench, Zap, Bug } from 'lucide-react';
import { CHANGELOG_RELEASES, type ChangelogTag } from '@/lib/changelog';
import { useApp } from '@/components/providers/AppProvider';

type FilterMode = 'all' | ChangelogTag;

const TAG_META: Record<
  ChangelogTag,
  { icon: typeof Sparkles; className: string }
> = {
  new: {
    icon: Sparkles,
    className: 'text-[#A78BFA]',
  },
  improved: {
    icon: Wrench,
    className: 'text-[#E5E7F2]',
  },
  performance: {
    icon: Zap,
    className: 'text-emerald-300',
  },
  fixed: {
    icon: Bug,
    className: 'text-amber-300',
  },
};

export function ChangelogClient() {
  const { locale, t } = useApp();
  const [filter, setFilter] = useState<FilterMode>('all');

  const tagLabel = (tag: ChangelogTag) => t.changelog.tags[tag];

  const releases = useMemo(() => {
    if (filter === 'all') return CHANGELOG_RELEASES;
    return CHANGELOG_RELEASES.map((release) => ({
      ...release,
      items: release.items.filter((item) => item.tag === filter),
    })).filter((release) => release.items.length > 0);
  }, [filter]);

  const filters: Array<{ value: FilterMode; label: string }> = [
    { value: 'all', label: t.changelog.filterAll },
    { value: 'new', label: t.changelog.tags.new },
    { value: 'improved', label: t.changelog.tags.improved },
    { value: 'performance', label: t.changelog.tags.performance },
    { value: 'fixed', label: t.changelog.tags.fixed },
  ];

  return (
    <div className="mx-auto max-w-[920px] px-4 py-12 sm:px-6 lg:px-8">
      <div className="flex items-start gap-4">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[#262230] bg-[#111018] text-[#A78BFA]">
          <History className="h-6 w-6" />
        </div>
        <div>
          <h1 className="ot-metallic-text text-3xl font-bold tracking-tight sm:text-4xl">
            {t.changelog.title}
          </h1>
          <p className="mt-1.5 max-w-2xl text-base leading-relaxed text-[#92909F]">
            {t.changelog.subtitle}
          </p>
        </div>
      </div>

      {/* Filter bar */}
      <div className="mt-8 flex flex-wrap items-center gap-2 border-b border-[#262230] pb-6">
        {filters.map((f) => {
          const active = filter === f.value;
          return (
            <button
              key={f.value}
              type="button"
              onClick={() => setFilter(f.value)}
              aria-pressed={active}
              className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-all whitespace-nowrap ${
                active
                  ? 'border-[#8B5CF6] bg-[#8B5CF6]/18 text-[#F5F5F7] shadow-[0_0_16px_-6px_rgba(139,92,246,0.5)]'
                  : 'border-[#262230] bg-[#111018] text-[#92909F] hover:border-[#373147] hover:text-[#E5E7F2]'
              }`}
            >
              {f.label}
            </button>
          );
        })}
      </div>

      {/* Timeline */}
      <div className="mt-10 space-y-10">
        {releases.map((release, index) => (
          <article
            key={release.version}
            className="relative grid gap-4 md:grid-cols-[170px_1fr] md:gap-8"
          >
            <div className="md:pt-1">
              <div className="flex items-center gap-2.5 md:flex-col md:items-start md:gap-1">
                <span className="font-mono text-sm font-semibold text-[#E5E7F2] tabular-nums">
                  {release.version}
                </span>
                {index === 0 && filter === 'all' && (
                  <span className="text-xs font-medium text-[#A78BFA]">
                    {t.changelog.latest}
                  </span>
                )}
              </div>
              <time className="mt-1 block text-xs text-[#92909F]">
                {locale === 'km' ? release.dateKm : release.dateEn}
              </time>
            </div>

            <div className="ot-card p-6 sm:p-7">
              <h2 className="text-xl font-semibold tracking-tight text-[#F5F5F7]">
                {locale === 'km' ? release.titleKm : release.titleEn}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[#92909F]">
                {locale === 'km' ? release.summaryKm : release.summaryEn}
              </p>

              <ul className="mt-5 space-y-3.5 border-t border-[#262230] pt-5">
                {release.items.map((item, itemIdx) => {
                  const meta = TAG_META[item.tag];
                  const Icon = meta.icon;
                  return (
                    <li key={itemIdx} className="flex items-start gap-3">
                      <span
                        className={`mt-0.5 inline-flex w-[98px] shrink-0 items-center gap-1.5 text-xs font-medium whitespace-nowrap ${meta.className}`}
                      >
                        <Icon className="h-3.5 w-3.5 shrink-0" />
                        <span>{tagLabel(item.tag)}</span>
                      </span>
                      <div className="min-w-0 flex-1 text-sm leading-relaxed text-[#E5E7F2]/85">
                        <p>{locale === 'km' ? item.textKm : item.textEn}</p>
                        {item.href && (
                          <Link
                            href={item.href}
                            className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-[#A78BFA] transition-colors hover:text-[#E5E7F2]"
                          >
                            <span>
                              {locale === 'km' ? item.linkLabelKm ?? item.linkLabelEn : item.linkLabelEn}
                            </span>
                            <ArrowRight className="h-3 w-3" />
                          </Link>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>
          </article>
        ))}
      </div>

      <div className="mt-12 flex flex-wrap gap-3 border-t border-[#262230] pt-8">
        <Link href="/tools" className="ot-btn-primary">
          {t.hero.browseAll}
        </Link>
        <Link href="/about" className="ot-btn-secondary">
          {t.nav.about}
        </Link>
      </div>
    </div>
  );
}
