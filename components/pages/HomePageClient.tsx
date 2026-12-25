'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Search, X } from 'lucide-react';
import { motion } from 'motion/react';
import {
  CATEGORIES,
  getCategoryName,
  getToolsByCategory,
  searchTools,
  TOOLS,
} from '@/lib/tools-registry';
import { useApp } from '@/components/providers/AppProvider';
import { ToolCard } from '@/components/common/ToolCard';
import { ToolIcon } from '@/components/common/ToolIcon';
import { EmptyState } from '@/components/common/EmptyState';

export function HomePageClient() {
  const { locale, t, setCommandOpen } = useApp();
  const [query, setQuery] = useState('');

  const popularTools = useMemo(() => TOOLS.filter((tool) => tool.popular).slice(0, 8), []);
  const recentlyAdded = useMemo(
    () => TOOLS.filter((tool) => tool.recentlyAdded).reverse().slice(0, 8),
    []
  );
  const filteredAll = useMemo(() => searchTools(query), [query]);

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-white/[0.06]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 -top-24 mx-auto h-[420px] max-w-[960px] bg-[radial-gradient(ellipse_at_center,rgba(139,92,246,0.14)_0%,rgba(139,92,246,0.04)_42%,transparent_72%)]"
        />
        <div className="relative mx-auto max-w-[1280px] px-4 py-16 sm:px-6 md:py-20 lg:px-8 lg:py-24">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="mx-auto max-w-3xl text-center"
          >
            <h1 className="text-balance text-4xl font-bold tracking-tight text-[#F8FAFC] sm:text-5xl lg:text-[54px] lg:leading-[1.08]">
              {t.hero.heading}
            </h1>
            <p className="mx-auto mt-5 max-w-2xl text-balance text-base leading-relaxed text-[#94A3B8] sm:text-lg">
              {t.hero.subtitle}
            </p>

            {/* Instant search */}
            <div className="mx-auto mt-8 max-w-xl">
              <div className="relative flex items-center">
                <Search className="pointer-events-none absolute left-4 h-4.5 w-4.5 text-[#94A3B8]" />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={t.hero.searchPlaceholder}
                  aria-label={t.hero.searchPlaceholder}
                  className="h-12 w-full rounded-xl border border-white/[0.12] bg-[#191A23] pl-11 pr-24 text-sm text-[#F8FAFC] placeholder:text-[#64748B] shadow-lg shadow-black/25 transition-colors focus:border-[#8B5CF6] focus:outline-none focus:ring-2 focus:ring-[#8B5CF6]/25"
                />
                {query ? (
                  <button
                    type="button"
                    onClick={() => setQuery('')}
                    aria-label={t.search.clearSearch}
                    className="absolute right-3 rounded-md p-1.5 text-[#94A3B8] hover:bg-white/5 hover:text-[#F8FAFC]"
                  >
                    <X className="h-4 w-4" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setCommandOpen(true)}
                    className="absolute right-3 rounded-md border border-white/[0.08] bg-[#222431] px-2 py-1 font-mono text-[11px] text-[#94A3B8] hover:text-[#F8FAFC]"
                  >
                    Ctrl+K
                  </button>
                )}
              </div>
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-center gap-3 text-sm">
              <Link href="/tools" className="ot-btn-primary inline-flex items-center gap-2">
                <span>{t.hero.browseAll}</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link href="/categories" className="ot-btn-secondary inline-flex items-center gap-2">
                <span>{t.hero.exploreCategories}</span>
              </Link>
            </div>

            <div className="mt-9 flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 text-xs text-[#94A3B8] sm:gap-x-3">
              <span>{t.hero.statsTools}</span>
              <span aria-hidden="true" className="hidden text-white/20 sm:inline">·</span>
              <span>{t.hero.statsLanguages}</span>
              <span aria-hidden="true" className="hidden text-white/20 sm:inline">·</span>
              <span>{t.hero.statsPrivacy}</span>
              <span aria-hidden="true" className="hidden text-white/20 sm:inline">·</span>
              <span>{t.hero.statsCost}</span>
            </div>
          </motion.div>
        </div>
      </section>

      <div className="mx-auto max-w-[1280px] space-y-16 px-4 py-14 sm:px-6 lg:px-8">
        {/* If user is actively searching inside homepage hero input, show instant matches first */}
        {query.trim() ? (
          <section>
            <div className="mb-6 flex items-baseline justify-between gap-4">
              <h2 className="text-xl font-semibold tracking-tight text-[#F8FAFC]">
                {t.search.quickResults}{' '}
                <span className="ml-1 font-mono text-sm font-normal text-[#94A3B8] tabular-nums">
                  ({filteredAll.length})
                </span>
              </h2>
              <button
                type="button"
                onClick={() => setQuery('')}
                className="text-sm font-medium text-[#38BDF8] hover:underline"
              >
                {t.search.clearSearch}
              </button>
            </div>
            {filteredAll.length === 0 ? (
              <EmptyState
                icon={Search}
                title={t.search.noResults}
                body={t.search.noResultsHint}
                actionLabel={t.search.clearSearch}
                onAction={() => setQuery('')}
              />
            ) : (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {filteredAll.map((tool) => (
                  <ToolCard key={tool.id} tool={tool} />
                ))}
              </div>
            )}
          </section>
        ) : (
          <>
            {/* Popular Tools */}
            <section>
              <div className="mb-6 flex flex-wrap items-end justify-between gap-x-4 gap-y-2">
                <div className="min-w-0">
                  <h2 className="text-2xl font-semibold tracking-tight text-[#F8FAFC]">
                    {t.sections.popular}
                  </h2>
                  <p className="mt-1 text-sm text-[#94A3B8]">{t.sections.popularSub}</p>
                </div>
                <Link
                  href="/tools?sort=popular"
                  className="shrink-0 text-sm font-medium text-[#38BDF8] hover:underline whitespace-nowrap"
                >
                  {t.sections.viewAll}
                </Link>
              </div>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {popularTools.map((tool) => (
                  <ToolCard key={tool.id} tool={tool} />
                ))}
              </div>
            </section>

            {/* Browse Categories */}
            <section>
              <div className="mb-6 flex flex-wrap items-end justify-between gap-x-4 gap-y-2">
                <div className="min-w-0">
                  <h2 className="text-2xl font-semibold tracking-tight text-[#F8FAFC]">
                    {t.sections.categories}
                  </h2>
                  <p className="mt-1 text-sm text-[#94A3B8]">{t.sections.categoriesSub}</p>
                </div>
                <Link
                  href="/categories"
                  className="shrink-0 text-sm font-medium text-[#38BDF8] hover:underline whitespace-nowrap"
                >
                  {t.sections.viewAll}
                </Link>
              </div>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {CATEGORIES.map((category) => {
                  const count = getToolsByCategory(category.id).length;
                  return (
                    <Link
                      key={category.id}
                      href={`/tools?category=${category.id}`}
                      className="group flex flex-col rounded-xl border border-white/[0.08] bg-[#191A23] p-5 transition-colors hover:border-white/[0.16] hover:bg-[#1E202B]"
                    >
                      <div className="mb-3 flex items-center justify-between">
                        <div
                          className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#222431]"
                          style={{ color: category.accent }}
                        >
                          <ToolIcon name={category.icon} className="h-5 w-5" />
                        </div>
                        <span className="font-mono text-xs text-[#94A3B8] tabular-nums">
                          {count} {t.sections.toolsCount}
                        </span>
                      </div>
                      <h3 className="text-[15px] font-semibold text-[#F8FAFC]">
                        {getCategoryName(category, locale)}
                      </h3>
                      <p className="mt-1.5 line-clamp-2 text-[13px] leading-relaxed text-[#94A3B8]">
                        {locale === 'km' ? category.descriptionKm : category.descriptionEn}
                      </p>
                    </Link>
                  );
                })}
              </div>
            </section>

            {/* Recently Added */}
            <section>
              <div className="mb-6 flex items-end justify-between gap-4">
                <div>
                  <h2 className="text-2xl font-semibold tracking-tight text-[#F8FAFC]">
                    {t.sections.recentlyAdded}
                  </h2>
                  <p className="mt-1 text-sm text-[#94A3B8]">{t.sections.recentlyAddedSub}</p>
                </div>
              </div>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {recentlyAdded.map((tool) => (
                  <ToolCard key={tool.id} tool={tool} />
                ))}
              </div>
            </section>

            {/* All Tools */}
            <section>
              <div className="mb-6 flex flex-wrap items-end justify-between gap-x-4 gap-y-2">
                <div className="min-w-0">
                  <h2 className="text-2xl font-semibold tracking-tight text-[#F8FAFC]">
                    {t.sections.allTools}
                  </h2>
                  <p className="mt-1 text-sm text-[#94A3B8]">{t.sections.allToolsSub}</p>
                </div>
                <Link
                  href="/tools"
                  className="shrink-0 text-sm font-medium text-[#38BDF8] hover:underline whitespace-nowrap"
                >
                  {t.hero.browseAll}
                </Link>
              </div>
              <div className="ot-card-grid grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {TOOLS.map((tool) => (
                  <ToolCard key={tool.id} tool={tool} />
                ))}
              </div>
            </section>
          </>
        )}
      </div>
    </div>
  );
}
