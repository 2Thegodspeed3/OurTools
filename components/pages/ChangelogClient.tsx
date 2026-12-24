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
    className: 'border-[#8B5CF6]/35 bg-[#8B5CF6]/12 text-[#C4B5FD]',
  },
  improved: {
    icon: Wrench,
    className: 'border-[#38BDF8]/35 bg-[#38BDF8]/12 text-[#7DD3FC]',
  },
  performance: {
    icon: Zap,
    className: 'border-emerald-400/35 bg-emerald-400/12 text-emerald-300',
  },
  fixed: {
    icon: Bug,
    className: 'border-amber-400/35 bg-amber-400/12 text-amber-300',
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
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-white/[0.08] bg-[#191A23] text-[#8B5CF6]">
          <History className="h-6 w-6" />
        </div>
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-[#F8FAFC] sm:text-4xl">
            {t.changelog.title}
          </h1>
          <p className="mt-1.5 max-w-2xl text-base leading-relaxed text-[#94A3B8]">
            {t.changelog.subtitle}
          </p>
        </div>
      </div>

      {/* Filter bar */}
      <div className="mt-8 flex flex-wrap items-center gap-2 border-b border-white/[0.08] pb-6">
        {filters.map((f) => {
          const active = filter === f.value;
          return (
            <button
              key={f.value}
              type="button"
              onClick={() => setFilter(f.value)}
              aria-pressed={active}
              className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                active
                  ? 'border-[#8B5CF6] bg-[#8B5CF6]/15 text-[#F8FAFC]'
                  : 'border-white/[0.08] bg-[#191A23] text-[#94A3B8] hover:border-white/20 hover:text-[#F8FAFC]'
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
                <span className="font-mono text-sm font-semibold text-[#F8FAFC] tabular-nums">
                  {release.version}
                </span>
                {index === 0 && filter === 'all' && (
                  <span className="rounded-md border border-[#8B5CF6]/35 bg-[#8B5CF6]/15 px-2 py-0.5 text-[11px] font-medium text-[#C4B5FD]">
                    {t.changelog.latest}
                  </span>
                )}
              </div>
              <time className="mt-1 block text-xs text-[#94A3B8]">
                {locale === 'km' ? release.dateKm : release.dateEn}
              </time>
            </div>

            <div className="ot-card p-6 sm:p-7">
              <h2 className="text-xl font-semibold tracking-tight text-[#F8FAFC]">
                {locale === 'km' ? release.titleKm : release.titleEn}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[#94A3B8]">
                {locale === 'km' ? release.summaryKm : release.summaryEn}
              </p>

              <ul className="mt-5 space-y-3.5 border-t border-white/[0.06] pt-5">
                {release.items.map((item, itemIdx) => {
                  const meta = TAG_META[item.tag];
                  const Icon = meta.icon;
                  return (
                    <li key={itemIdx} className="flex items-start gap-3">
                      <span
                        className={`mt-0.5 inline-flex shrink-0 items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-medium whitespace-nowrap ${meta.className}`}
                      >
                        <Icon className="h-3 w-3" />
                        <span>{tagLabel(item.tag)}</span>
                      </span>
                      <div className="min-w-0 flex-1 text-sm leading-relaxed text-[#CBD5E1]">
                        <p>{locale === 'km' ? item.textKm : item.textEn}</p>
                        {item.href && (
                          <Link
                            href={item.href}
                            className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-[#38BDF8] hover:underline"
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

      <div className="mt-12 flex flex-wrap gap-3 border-t border-white/[0.08] pt-8">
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
