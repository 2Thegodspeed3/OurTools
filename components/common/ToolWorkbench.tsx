'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';
import { ChevronRight, Heart, ShieldCheck } from 'lucide-react';
import type { ToolDefinition } from '@/types/tool';
import {
  CATEGORY_BY_ID,
  getCategoryName,
  getRelatedTools,
  getToolDescription,
  getToolName,
} from '@/lib/tools-registry';
import { useApp } from '@/components/providers/AppProvider';
import { ToolIcon } from './ToolIcon';
import { ToolCard } from './ToolCard';
import { ErrorBoundary } from './ErrorBoundary';

interface ToolWorkbenchProps {
  tool: ToolDefinition;
  children: React.ReactNode;
}

export function ToolWorkbench({ tool, children }: ToolWorkbenchProps) {
  const { locale, t, isFavorite, toggleFavorite, recordToolVisit } = useApp();
  const fav = isFavorite(tool.id);
  const category = CATEGORY_BY_ID[tool.category];
  const related = getRelatedTools(tool);

  useEffect(() => {
    recordToolVisit(tool.id);
  }, [tool.id, recordToolVisit]);

  return (
    <div className="mx-auto max-w-[1160px] px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="mb-6 flex flex-wrap items-center gap-1.5 text-xs text-[#94A3B8]">
        <Link href="/" className="hover:text-[#F8FAFC] transition-colors">
          {t.tool.home}
        </Link>
        <ChevronRight className="h-3.5 w-3.5 text-white/25" />
        <Link
          href={`/tools?category=${category.id}`}
          className="hover:text-[#F8FAFC] transition-colors"
        >
          {getCategoryName(category, locale)}
        </Link>
        <ChevronRight className="h-3.5 w-3.5 text-white/25" />
        <span className="text-[#F8FAFC] font-medium">{getToolName(tool, locale)}</span>
      </nav>

      {/* Header */}
      <div className="mb-8 flex flex-col gap-4 border-b border-white/[0.08] pb-6 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-start gap-4">
          <div
            className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-white/[0.08] bg-[#191A23]"
            style={{ color: category.accent }}
          >
            <ToolIcon name={tool.icon} className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-[#F8FAFC] sm:text-3xl">
              {getToolName(tool, locale)}
            </h1>
            <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-[#94A3B8] sm:text-[15px]">
              {getToolDescription(tool, locale)}
            </p>
            <p className="mt-2.5 inline-flex items-center gap-1.5 text-xs text-[#94A3B8]">
              <ShieldCheck className="h-3.5 w-3.5 text-[#38BDF8]" />
              <span>{t.tool.localOnlyNotice}</span>
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => toggleFavorite(tool.id)}
          aria-pressed={fav}
          className={`inline-flex shrink-0 items-center gap-2 rounded-lg border px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
            fav
              ? 'border-rose-400/30 bg-rose-400/10 text-rose-300 hover:bg-rose-400/15'
              : 'border-white/[0.1] bg-[#191A23] text-[#CBD5E1] hover:border-white/20 hover:text-[#F8FAFC]'
          }`}
        >
          <Heart className="h-4 w-4" fill={fav ? 'currentColor' : 'none'} />
          <span>{fav ? t.tool.removeFavorite : t.tool.addFavorite}</span>
        </button>
      </div>

      {/* Main working area */}
      <ErrorBoundary>
        <div className="ot-card p-5 sm:p-7">{children}</div>
      </ErrorBoundary>

      {/* Related tools */}
      {related.length > 0 && (
        <section className="mt-14">
          <h2 className="mb-5 text-lg font-semibold tracking-tight text-[#F8FAFC]">
            {t.sections.relatedTools}
          </h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((item) => (
              <ToolCard key={item.id} tool={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
