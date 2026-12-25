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
import { BrandLogo } from '@/components/common/BrandLogo';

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
      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-[#262230] bg-[#050507]">
        {/* Ambient electric purple + silver overhead illumination */}
        <div
          aria-hidden="true"
          className="ot-ambient-hero pointer-events-none absolute inset-0"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-[#8B5CF6]/40 to-transparent"
        />

        <div className="relative mx-auto max-w-[1280px] px-4 py-14 sm:px-6 md:py-20 lg:px-8 lg:py-24">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            className="mx-auto max-w-3xl text-center"
          >
            {/* Circular metallic T emblem centerpiece */}
            <div className="mb-7 flex justify-center">
              <div className="relative flex items-center justify-center rounded-full p-2.5 ring-1 ring-[#E5E7F2]/10">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -inset-6 rounded-full bg-[radial-gradient(circle,rgba(139,92,246,0.28)_0%,rgba(139,92,246,0.06)_48%,transparent_72%)]"
                />
                <BrandLogo size={88} glow priority />
              </div>
            </div>

            <h1 className="ot-metallic-text text-balance text-4xl font-bold tracking-tight sm:text-5xl lg:text-[58px] lg:leading-[1.08]">
              {t.hero.heading}
            </h1>
            <p className="mx-auto mt-5 max-w-2xl text-balance text-base leading-relaxed text-[#92909F] sm:text-lg">
              {t.hero.subtitle}
            </p>

            {/* Instant Search */}
            <div className="mx-auto mt-8 max-w-xl">
              <div className="relative flex items-center">
                <Search className="pointer-events-none absolute left-4 z-10 h-4.5 w-4.5 text-[#A78BFA]" />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={t.hero.searchPlaceholder}
                  aria-label={t.hero.searchPlaceholder}
                  className="h-12 w-full rounded-xl border border-[#262230] bg-[#0B0A10]/90 pl-11 pr-24 text-sm text-[#F5F5F7] placeholder:text-[#6F6C7D] shadow-[0_8px_32px_-16px_rgba(0,0,0,0.85),inset_0_1px_0_rgba(229,231,242,0.04)] backdrop-blur-md transition-all duration-150 hover:border-[#373147] focus:border-[#8B5CF6] focus:outline-none focus:ring-2 focus:ring-[#8B5CF6]/25"
                />
                {query ? (
                  <button
                    type="button"
                    onClick={() => setQuery('')}
                    aria-label={t.search.clearSearch}
                    className="absolute right-3 z-10 rounded-md p-1.5 text-[#92909F] transition-colors hover:bg-[#171522] hover:text-[#F5F5F7]"
                  >
                    <X className="h-4 w-4" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setCommandOpen(true)}
                    className="absolute right-3 z-10 rounded-md border border-[#262230] bg-[#111018] px-2 py-1 font-mono text-[11px] text-[#92909F] transition-colors hover:border-[#8B5CF6]/45 hover:text-[#E5E7F2]"
                  >
                    Ctrl+K
                  </button>
                )}
              </div>
            </div>

            <div className="mt-7 flex flex-wrap items-center justify-center gap-3 text-sm">
              <Link href="/tools" className="ot-btn-primary inline-flex items-center gap-2">
                <span>{t.hero.browseAll}</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link href="/categories" className="ot-btn-secondary inline-flex items-center gap-2">
                <span>{t.hero.exploreCategories}</span>
              </Link>
            </div>

            <div className="mt-10 flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 text-xs text-[#92909F] sm:gap-x-3">
              <span>{t.hero.statsTools}</span>
              <span aria-hidden="true" className="hidden text-[#373147] sm:inline">·</span>
              <span>{t.hero.statsLanguages}</span>
              <span aria-hidden="true" className="hidden text-[#373147] sm:inline">·</span>
              <span>{t.hero.statsPrivacy}</span>
              <span aria-hidden="true" className="hidden text-[#373147] sm:inline">·</span>
              <span>{t.hero.statsCost}</span>
            </div>
          </motion.div>
        </div>
      </section>

      <div className="mx-auto max-w-[1280px] space-y-20 px-4 py-16 sm:px-6 lg:px-8">
        {/* Live Hero Search Results */}
        {query.trim() ? (
          <section>
            <div className="mb-6 flex items-baseline justify-between gap-4">
              <h2 className="text-xl font-semibold tracking-tight text-[#F5F5F7]">
                {t.search.quickResults}{' '}
                <span className="ml-1 font-mono text-sm font-normal text-[#92909F] tabular-nums">
                  ({filteredAll.length})
                </span>
              </h2>
              <button
                type="button"
                onClick={() => setQuery('')}
                className="text-sm font-medium text-[#A78BFA] transition-colors hover:text-[#E5E7F2]"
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
                  <h2 className="text-2xl font-semibold tracking-tight text-[#F5F5F7]">
                    {t.sections.popular}
                  </h2>
                  <p className="mt-1 text-sm text-[#92909F]">{t.sections.popularSub}</p>
                </div>
                <Link
                  href="/tools?sort=popular"
                  className="shrink-0 text-sm font-medium text-[#A78BFA] transition-colors hover:text-[#E5E7F2] whitespace-nowrap"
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
                  <h2 className="text-2xl font-semibold tracking-tight text-[#F5F5F7]">
                    {t.sections.categories}
                  </h2>
                  <p className="mt-1 text-sm text-[#92909F]">{t.sections.categoriesSub}</p>
                </div>
                <Link
                  href="/categories"
                  className="shrink-0 text-sm font-medium text-[#A78BFA] transition-colors hover:text-[#E5E7F2] whitespace-nowrap"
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
                      className="ot-card-interactive group flex flex-col p-5"
                    >
                      <div className="mb-3.5 flex items-center justify-between">
                        <div
                          className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#262230] bg-[#0B0A10] transition-colors group-hover:border-[#8B5CF6]/40"
                          style={{ color: category.accent }}
                        >
                          <ToolIcon name={category.icon} className="h-5 w-5" />
                        </div>
                        <span className="font-mono text-xs text-[#92909F] tabular-nums">
                          {count} {t.sections.toolsCount}
                        </span>
                      </div>
                      <h3 className="text-[15px] font-semibold text-[#F5F5F7] transition-colors group-hover:text-white">
                        {getCategoryName(category, locale)}
                      </h3>
                      <p className="mt-1.5 line-clamp-2 text-[13px] leading-relaxed text-[#92909F]">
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
                  <h2 className="text-2xl font-semibold tracking-tight text-[#F5F5F7]">
                    {t.sections.recentlyAdded}
                  </h2>
                  <p className="mt-1 text-sm text-[#92909F]">{t.sections.recentlyAddedSub}</p>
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
                  <h2 className="text-2xl font-semibold tracking-tight text-[#F5F5F7]">
                    {t.sections.allTools}
                  </h2>
                  <p className="mt-1 text-sm text-[#92909F]">{t.sections.allToolsSub}</p>
                </div>
                <Link
                  href="/tools"
                  className="shrink-0 text-sm font-medium text-[#A78BFA] transition-colors hover:text-[#E5E7F2] whitespace-nowrap"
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
