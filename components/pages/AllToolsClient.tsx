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
        <h1 className="ot-metallic-text text-3xl font-bold tracking-tight sm:text-4xl">
          {t.sections.allTools}
        </h1>
        <p className="mt-2 text-sm text-[#92909F]">{t.sections.allToolsSub}</p>
      </div>

      {/* Controls */}
      <div className="mb-4 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative w-full min-w-0 max-w-md flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 z-10 h-4 w-4 -translate-y-1/2 text-[#A78BFA]" />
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
              className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-[#92909F] transition-colors hover:text-[#F5F5F7]"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="font-mono text-xs text-[#92909F] tabular-nums whitespace-nowrap">
            {filtered.length} {t.sections.toolsCount}
          </span>
          <div className="inline-flex items-center gap-1 rounded-lg border border-[#262230] bg-[#111018] p-1">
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
                    ? 'bg-[#171522] text-[#F5F5F7] ring-1 ring-[#8B5CF6]/35'
                    : 'text-[#92909F] hover:text-[#E5E7F2]'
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
          <span className="text-[#6F6C7D]">{locale === 'km' ? 'ពាក្យពេញនិយម៖' : 'Try:'}</span>
          {QUICK_SUGGESTIONS.map((term) => (
            <button
              key={term}
              type="button"
              onClick={() => setQuery(term)}
              className="rounded-md border border-[#262230] bg-[#0B0A10] px-2.5 py-1 text-[#92909F] transition-colors hover:border-[#8B5CF6]/45 hover:text-[#E5E7F2]"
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
          className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-all whitespace-nowrap ${
            selectedCategory === 'all'
              ? 'border-[#8B5CF6] bg-[#8B5CF6]/18 text-[#F5F5F7] shadow-[0_0_16px_-6px_rgba(139,92,246,0.55)]'
              : 'border-[#262230] bg-[#111018] text-[#92909F] hover:border-[#373147] hover:text-[#E5E7F2]'
          }`}
        >
          <span>{t.search.allCategories}</span>
          <span className="font-mono text-[10px] opacity-75 tabular-nums">{TOOLS.length}</span>
        </button>
        {CATEGORIES.map((category) => (
          <button
            key={category.id}
            type="button"
            onClick={() => setSelectedCategory(category.id)}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-all whitespace-nowrap ${
              selectedCategory === category.id
                ? 'border-[#8B5CF6] bg-[#8B5CF6]/18 text-[#F5F5F7] shadow-[0_0_16px_-6px_rgba(139,92,246,0.55)]'
                : 'border-[#262230] bg-[#111018] text-[#92909F] hover:border-[#373147] hover:text-[#E5E7F2]'
            }`}
          >
            <span>{getCategoryName(category, locale)}</span>
            <span className="font-mono text-[10px] opacity-75 tabular-nums">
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
