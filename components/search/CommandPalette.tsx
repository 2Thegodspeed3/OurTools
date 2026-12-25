'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowRight, Clock, Search, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import {
  getCategoryName,
  getToolDescription,
  getToolName,
  searchTools,
  TOOLS,
} from '@/lib/tools-registry';
import { useApp } from '@/components/providers/AppProvider';
import { ToolIcon } from '@/components/common/ToolIcon';
import { preloadTool } from '@/components/tools/ToolLoader';

export function CommandPalette() {
  const router = useRouter();
  const {
    commandOpen,
    setCommandOpen,
    locale,
    t,
    searchHistory,
    addSearchTerm,
    clearSearchHistoryOnly,
  } = useApp();
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const results = useMemo(() => {
    const matched = searchTools(query);
    return query.trim() ? matched.slice(0, 12) : TOOLS.filter((tool) => tool.popular).slice(0, 8);
  }, [query]);

  const closePalette = () => {
    setCommandOpen(false);
    setQuery('');
    setActiveIndex(0);
  };

  useEffect(() => {
    if (commandOpen) {
      const id = window.setTimeout(() => {
        inputRef.current?.focus();
      }, 20);
      return () => window.clearTimeout(id);
    }
  }, [commandOpen]);

  const openTool = (slug: string, saveQuery = true) => {
    if (saveQuery && query.trim().length >= 2) {
      addSearchTerm(query.trim());
    }
    closePalette();
    router.push(`/tools/${slug}`);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      closePalette();
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) => (results.length > 0 ? (prev + 1) % results.length : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) =>
        results.length > 0 ? (prev - 1 + results.length) % results.length : 0
      );
    } else if (e.key === 'Enter' && results[activeIndex]) {
      e.preventDefault();
      openTool(results[activeIndex].slug);
    }
  };

  return (
    <AnimatePresence>
      {commandOpen && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={t.search.placeholder}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.15 }}
          onClick={closePalette}
          className="fixed inset-0 z-[90] flex items-start justify-center bg-black/75 px-4 pt-[12vh] backdrop-blur-md"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.97, y: -8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: -8 }}
            transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            onKeyDown={handleKeyDown}
            className="w-full max-w-xl overflow-hidden rounded-2xl border border-[#262230] bg-[#111018]/95 shadow-[0_30px_90px_-20px_rgba(0,0,0,0.9),0_0_40px_-18px_rgba(139,92,246,0.35)] backdrop-blur-xl"
          >
            <div className="flex items-center gap-3 border-b border-[#262230] px-4 py-3.5">
              <Search className="h-4.5 w-4.5 shrink-0 text-[#A78BFA]" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setActiveIndex(0);
                }}
                placeholder={t.search.placeholder}
                className="w-full bg-transparent text-sm text-[#F5F5F7] placeholder:text-[#6F6C7D] focus:outline-none"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label={t.search.clearSearch}
                  className="rounded p-1 text-[#92909F] hover:text-[#F5F5F7]"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
              <button
                type="button"
                onClick={closePalette}
                aria-label="Close search"
                className="rounded border border-[#262230] bg-[#0B0A10] px-1.5 py-0.5 font-mono text-[11px] text-[#92909F] transition-colors hover:border-[#373147] hover:text-[#F5F5F7]"
              >
                Esc
              </button>
            </div>

            {!query.trim() && searchHistory.length > 0 && (
              <div className="border-b border-[#262230] px-4 py-2.5">
                <div className="mb-1.5 flex items-center justify-between text-xs text-[#92909F]">
                  <span>{t.search.recentSearches}</span>
                  <button
                    type="button"
                    onClick={clearSearchHistoryOnly}
                    className="transition-colors hover:text-[#F5F5F7]"
                  >
                    {t.search.clearHistory}
                  </button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {searchHistory.slice(0, 6).map((term) => (
                    <button
                      key={term}
                      type="button"
                      onClick={() => setQuery(term)}
                      className="inline-flex items-center gap-1 rounded-md border border-[#262230] bg-[#0B0A10] px-2.5 py-1 text-xs text-[#E5E7F2] transition-colors hover:border-[#8B5CF6]/45 hover:bg-[#171522]"
                    >
                      <Clock className="h-3 w-3 text-[#6F6C7D]" />
                      {term}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="max-h-[52vh] overflow-y-auto p-2">
              {results.length === 0 ? (
                <div className="px-4 py-10 text-center">
                  <p className="text-sm font-medium text-[#F5F5F7]">{t.search.noResults}</p>
                  <p className="mt-1 text-xs text-[#92909F]">{t.search.noResultsHint}</p>
                </div>
              ) : (
                <ul role="listbox" className="space-y-0.5">
                  {results.map((tool, index) => {
                    const active = index === activeIndex;
                    return (
                      <li key={tool.id} role="option" aria-selected={active}>
                        <button
                          type="button"
                          onMouseEnter={() => {
                            setActiveIndex(index);
                            preloadTool(tool.id);
                            router.prefetch(`/tools/${tool.slug}`);
                          }}
                          onFocus={() => {
                            preloadTool(tool.id);
                            router.prefetch(`/tools/${tool.slug}`);
                          }}
                          onClick={() => openTool(tool.slug)}
                          className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left transition-colors ${
                            active
                              ? 'bg-[#171522] text-[#F5F5F7] ring-1 ring-[#8B5CF6]/30'
                              : 'text-[#E5E7F2] hover:bg-[#161420]'
                          }`}
                        >
                          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-[#262230] bg-[#0B0A10] text-[#A78BFA]">
                            <ToolIcon name={tool.icon} className="h-4 w-4" />
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="flex items-center gap-2 text-sm font-medium">
                              <span className="truncate">{getToolName(tool, locale)}</span>
                              <span className="shrink-0 text-xs font-normal text-[#6F6C7D]">
                                {getCategoryName(tool.category, locale)}
                              </span>
                            </span>
                            <span className="block truncate text-xs text-[#92909F]">
                              {getToolDescription(tool, locale)}
                            </span>
                          </span>
                          {active && <ArrowRight className="h-4 w-4 shrink-0 text-[#A78BFA]" />}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

            <div className="border-t border-[#262230] bg-[#0B0A10]/60 px-4 py-2 text-xs text-[#6F6C7D]">
              {t.search.pressEnter}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
