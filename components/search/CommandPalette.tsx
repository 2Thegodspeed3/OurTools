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
          className="fixed inset-0 z-[90] flex items-start justify-center bg-black/70 px-4 pt-[12vh] backdrop-blur-sm"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.97, y: -8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: -8 }}
            transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            onKeyDown={handleKeyDown}
            className="w-full max-w-xl overflow-hidden rounded-2xl border border-white/12 bg-[#191A23] shadow-2xl shadow-black/60"
          >
            <div className="flex items-center gap-3 border-b border-white/[0.08] px-4 py-3.5">
              <Search className="h-4.5 w-4.5 shrink-0 text-[#94A3B8]" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setActiveIndex(0);
                }}
                placeholder={t.search.placeholder}
                className="w-full bg-transparent text-sm text-[#F8FAFC] placeholder:text-[#64748B] focus:outline-none"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label={t.search.clearSearch}
                  className="rounded p-1 text-[#94A3B8] hover:text-[#F8FAFC]"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
              <button
                type="button"
                onClick={closePalette}
                aria-label="Close search"
                className="rounded px-1.5 py-0.5 text-xs text-[#94A3B8] hover:bg-white/5 hover:text-[#F8FAFC]"
              >
                Esc
              </button>
            </div>

            {!query.trim() && searchHistory.length > 0 && (
              <div className="border-b border-white/[0.06] px-4 py-2.5">
                <div className="mb-1.5 flex items-center justify-between text-xs text-[#94A3B8]">
                  <span>{t.search.recentSearches}</span>
                  <button
                    type="button"
                    onClick={clearSearchHistoryOnly}
                    className="hover:text-[#F8FAFC]"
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
                      className="inline-flex items-center gap-1 rounded-md bg-[#222431] px-2.5 py-1 text-xs text-[#CBD5E1] transition-colors hover:bg-[#2C2F40]"
                    >
                      <Clock className="h-3 w-3 text-[#64748B]" />
                      {term}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="max-h-[52vh] overflow-y-auto p-2">
              {results.length === 0 ? (
                <div className="px-4 py-10 text-center">
                  <p className="text-sm font-medium text-[#F8FAFC]">{t.search.noResults}</p>
                  <p className="mt-1 text-xs text-[#94A3B8]">{t.search.noResultsHint}</p>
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
                            active ? 'bg-[#222431] text-[#F8FAFC]' : 'text-[#CBD5E1] hover:bg-white/5'
                          }`}
                        >
                          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-[#12131A] text-[#8B5CF6]">
                            <ToolIcon name={tool.icon} className="h-4 w-4" />
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="flex items-center gap-2 text-sm font-medium">
                              <span className="truncate">{getToolName(tool, locale)}</span>
                              <span className="shrink-0 text-xs font-normal text-[#64748B]">
                                {getCategoryName(tool.category, locale)}
                              </span>
                            </span>
                            <span className="block truncate text-xs text-[#94A3B8]">
                              {getToolDescription(tool, locale)}
                            </span>
                          </span>
                          {active && <ArrowRight className="h-4 w-4 shrink-0 text-[#38BDF8]" />}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

            <div className="border-t border-white/[0.06] px-4 py-2 text-xs text-[#64748B]">
              {t.search.pressEnter}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
