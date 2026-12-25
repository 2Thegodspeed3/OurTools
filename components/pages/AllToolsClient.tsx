'use client';

import { useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { Search, X } from 'lucide-react';
import type { ToolCategoryId } from '@/types/tool';
import {
  CATEGORIES,
  getCategoryName,
  getToolName,
  getToolsByCategory,
  searchTools,
  TOOLS,
} from '@/lib/tools-registry';
import { useApp } from '@/components/providers/AppProvider';
import { ToolCard } from '@/components/common/ToolCard';
import { EmptyState } from '@/components/common/EmptyState';

type SortMode = 'popular' | 'az' | 'za';

const QUICK_SUGGESTIONS = ['MP3 to MP4', 'HEIC', 'Background', 'PDF', 'Watermark', 'Screenshot', 'JSON', 'QR'];

export function AllToolsClient() {
  const searchParams = useSearchParams();
  const { locale, t } = useApp();

  const initialCat = (searchParams.get('category') as ToolCategoryId | null) ?? 'all';
  const validInitialCat: ToolCategoryId | 'all' = CATEGORIES.some((c) => c.id === initialCat)
    ? (initialCat as ToolCategoryId)
    : 'all';
  const initialSort = (searchParams.get('sort') as SortMode | null) ?? 'popular';

  const [query, setQuery] = useState(searchParams.get('q') ?? '');
  const [selectedCategory, setSelectedCategory] = useState<ToolCategoryId | 'all'>(validInitialCat);
  const [sort, setSort] = useState<SortMode>(
    initialSort === 'az' || initialSort === 'za' ? initialSort : 'popular'
  );

  const filtered = useMemo(() => {
    const list = searchTools(query, selectedCategory);
    if (sort === 'az') {
      return [...list].sort((a, b) => getToolName(a, locale).localeCompare(getToolName(b, locale)));
    }
    if (sort === 'za') {
      return [...list].sort((a, b) => getToolName(b, locale).localeCompare(getToolName(a, locale)));
    }
    return [...list].sort((a, b) => Number(Boolean(b.popular)) - Number(Boolean(a.popular)));
  }, [query, selectedCategory, sort, locale]);

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight text-[#F8FAFC]">{t.sections.allTools}</h1>
        <p className="mt-2 text-sm text-[#94A3B8]">{t.sections.allToolsSub}</p>
      </div>

      {/* Controls */}
      <div className="mb-4 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative w-full min-w-0 flex-1 max-w-md">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#94A3B8]" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t.hero.searchPlaceholder}
            aria-label={t.hero.searchPlaceholder}
            className="ot-input h-10 w-full pl-10 pr-9"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label={t.search.clearSearch}
              className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-[#94A3B8] hover:text-[#F8FAFC]"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="font-mono text-xs text-[#94A3B8] tabular-nums whitespace-nowrap">
            {filtered.length} {t.sections.toolsCount}
          </span>
          <div className="inline-flex items-center gap-1 rounded-lg border border-white/[0.08] bg-[#191A23] p-1">
            {(
              [
                ['popular', t.search.sortPopular],
                ['az', t.search.sortAlphabetical],
                ['za', t.search.sortReverse],
              ] as const
            ).map(([value, label]) => (
              <button
                key={value}
                type="button"
                onClick={() => setSort(value)}
                className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                  sort === value
                    ? 'bg-[#222431] text-[#F8FAFC]'
                    : 'text-[#94A3B8] hover:text-[#F8FAFC]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Quick suggestions */}
      {!query && (
        <div className="mb-5 flex flex-wrap items-center gap-2 text-xs">
          <span className="text-[#64748B]">{locale === 'km' ? 'ពាក្យពេញនិយម៖' : 'Try:'}</span>
          {QUICK_SUGGESTIONS.map((term) => (
            <button
              key={term}
              type="button"
              onClick={() => setQuery(term)}
              className="rounded-md border border-white/[0.06] bg-[#12131A] px-2 py-1 text-[#94A3B8] transition-colors hover:border-[#8B5CF6]/40 hover:text-[#F8FAFC]"
            >
              {term}
            </button>
          ))}
        </div>
      )}

      {/* Category Filter Buttons */}
      <div className="mb-8 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setSelectedCategory('all')}
          className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
            selectedCategory === 'all'
              ? 'border-[#8B5CF6] bg-[#8B5CF6]/15 text-[#F8FAFC]'
              : 'border-white/[0.08] bg-[#191A23] text-[#94A3B8] hover:border-white/20 hover:text-[#F8FAFC]'
          }`}
        >
          <span>{t.search.allCategories}</span>
          <span className="font-mono text-[10px] opacity-70 tabular-nums">{TOOLS.length}</span>
        </button>
        {CATEGORIES.map((category) => (
          <button
            key={category.id}
            type="button"
            onClick={() => setSelectedCategory(category.id)}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
              selectedCategory === category.id
                ? 'border-[#8B5CF6] bg-[#8B5CF6]/15 text-[#F8FAFC]'
                : 'border-white/[0.08] bg-[#191A23] text-[#94A3B8] hover:border-white/20 hover:text-[#F8FAFC]'
            }`}
          >
            <span>{getCategoryName(category, locale)}</span>
            <span className="font-mono text-[10px] opacity-70 tabular-nums">
              {getToolsByCategory(category.id).length}
            </span>
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={Search}
          title={t.search.noResults}
          body={t.search.noResultsHint}
          actionLabel={t.search.clearSearch}
          onAction={() => {
            setQuery('');
            setSelectedCategory('all');
          }}
        />
      ) : (
        <div className="ot-card-grid grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {filtered.map((tool) => (
            <ToolCard key={tool.id} tool={tool} />
          ))}
        </div>
      )}
    </div>
  );
}
