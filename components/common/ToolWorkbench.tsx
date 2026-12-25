'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';
import { ChevronRight, Globe, Heart, HelpCircle, ListOrdered, ShieldCheck } from 'lucide-react';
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
  const instructions = locale === 'km' ? tool.instructionsKm ?? tool.instructionsEn : tool.instructionsEn;
  const faqs = locale === 'km' ? tool.faqsKm ?? tool.faqsEn : tool.faqsEn;
  const privacyNotice =
    locale === 'km'
      ? tool.privacyNoteKm ?? (tool.requiresNetwork ? t.tool.networkNotice : t.tool.localOnlyNotice)
      : tool.privacyNoteEn ?? (tool.requiresNetwork ? t.tool.networkNotice : t.tool.localOnlyNotice);

  useEffect(() => {
    const id = window.setTimeout(() => {
      recordToolVisit(tool.id);
    }, 250);
    return () => window.clearTimeout(id);
  }, [tool.id, recordToolVisit]);

  return (
    <div className="mx-auto max-w-[1160px] px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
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

      <div className="mb-8 flex flex-col gap-4 border-b border-white/[0.08] pb-6 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex min-w-0 items-start gap-3 sm:gap-4">
          <div
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/[0.08] bg-[#191A23] sm:h-12 sm:w-12"
            style={{ color: category.accent }}
          >
            <ToolIcon name={tool.icon} className="h-5 w-5 sm:h-6 sm:w-6" />
          </div>
          <div className="min-w-0 flex-1">
            <h1 className="break-words text-2xl font-bold tracking-tight text-[#F8FAFC] sm:text-3xl">
              {getToolName(tool, locale)}
            </h1>
            <p className="mt-1.5 max-w-2xl break-words text-sm leading-relaxed text-[#94A3B8] sm:text-[15px]">
              {getToolDescription(tool, locale)}
            </p>
            <p className="mt-2.5 flex items-start gap-1.5 text-xs text-[#94A3B8]">
              {tool.requiresNetwork ? (
                <Globe className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-400" />
              ) : (
                <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#38BDF8]" />
              )}
              <span className="min-w-0 break-words">{privacyNotice}</span>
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

      <ErrorBoundary>
        <div className="ot-card min-w-0 overflow-hidden p-4 sm:p-7">{children}</div>
      </ErrorBoundary>

      {(instructions?.length || faqs?.length) && (
        <div className="mt-10 grid gap-6 lg:grid-cols-2">
          {instructions && instructions.length > 0 && (
            <section className="min-w-0 rounded-xl border border-white/[0.08] bg-[#191A23] p-5 sm:p-6">
              <h2 className="mb-3 flex items-center gap-2 text-base font-semibold text-[#F8FAFC]">
                <ListOrdered className="h-4 w-4 shrink-0 text-[#8B5CF6]" />
                <span>{locale === 'km' ? 'របៀបប្រើប្រាស់' : 'How to use'}</span>
              </h2>
              <ol className="space-y-2 break-words text-sm leading-relaxed text-[#CBD5E1] list-decimal list-inside">
                {instructions.map((step, idx) => (
                  <li key={idx}>{step}</li>
                ))}
              </ol>
            </section>
          )}
          {faqs && faqs.length > 0 && (
            <section className="min-w-0 rounded-xl border border-white/[0.08] bg-[#191A23] p-5 sm:p-6">
              <h2 className="mb-3 flex items-center gap-2 text-base font-semibold text-[#F8FAFC]">
                <HelpCircle className="h-4 w-4 shrink-0 text-[#38BDF8]" />
                <span>{locale === 'km' ? 'សំណួរញឹកញាប់ (FAQ)' : 'Frequently asked questions'}</span>
              </h2>
              <div className="space-y-3">
                {faqs.map((faq, idx) => (
                  <details
                    key={idx}
                    className="group rounded-lg border border-white/[0.06] bg-[#12131A] px-3.5 py-2.5"
                  >
                    <summary className="cursor-pointer list-none text-sm font-medium text-[#F8FAFC] flex items-center justify-between gap-2">
                      <span className="min-w-0 break-words">{faq.q}</span>
                      <ChevronRight className="h-4 w-4 shrink-0 text-[#94A3B8] transition-transform group-open:rotate-90" />
                    </summary>
                    <p className="mt-2 text-xs leading-relaxed text-[#94A3B8]">{faq.a}</p>
                  </details>
                ))}
              </div>
            </section>
          )}
        </div>
      )}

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
