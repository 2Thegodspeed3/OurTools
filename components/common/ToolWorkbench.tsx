'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';
import { CheckCircle2, ChevronRight, Globe, Heart, HelpCircle, ListOrdered, ShieldCheck, Sparkles } from 'lucide-react';
import type { ToolDefinition } from '@/types/tool';
import {
  CATEGORY_BY_ID,
  getCategoryName,
  getRelatedTools,
  getToolDescription,
  getToolName,
} from '@/lib/tools-registry';
import { buildToolSeoGuide } from '@/lib/seo';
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
  const seoGuide = buildToolSeoGuide(tool);
  const instructions = locale === 'km' ? seoGuide.stepsKm : seoGuide.stepsEn;
  const overview = locale === 'km' ? seoGuide.overviewKm : seoGuide.overviewEn;
  const highlights = locale === 'km' ? seoGuide.highlightsKm : seoGuide.highlightsEn;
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
    <div className="relative">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-56 bg-[radial-gradient(ellipse_60%_100%_at_50%_0%,rgba(139,92,246,0.1)_0%,transparent_72%)]"
      />
      <div className="relative mx-auto max-w-[1160px] px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
        <nav aria-label="Breadcrumb" className="mb-6 flex flex-wrap items-center gap-1.5 text-xs text-[#92909F]">
          <Link href="/" className="transition-colors hover:text-[#F5F5F7]">
            {t.tool.home}
          </Link>
          <ChevronRight className="h-3.5 w-3.5 text-[#373147]" />
          <Link
            href={`/tools?category=${category.id}`}
            className="transition-colors hover:text-[#F5F5F7]"
          >
            {getCategoryName(category, locale)}
          </Link>
          <ChevronRight className="h-3.5 w-3.5 text-[#373147]" />
          <span className="font-medium text-[#E5E7F2]">{getToolName(tool, locale)}</span>
        </nav>

        <div className="mb-8 flex flex-col gap-4 border-b border-[#262230] pb-6 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex min-w-0 items-start gap-3.5 sm:gap-4">
            <div
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#262230] bg-[#111018] shadow-[inset_0_1px_0_rgba(229,231,242,0.05)] sm:h-12 sm:w-12"
              style={{ color: category.accent }}
            >
              <ToolIcon name={tool.icon} className="h-5 w-5 sm:h-6 sm:w-6" />
            </div>
            <div className="min-w-0 flex-1">
              <h1 className="ot-metallic-text break-words text-2xl font-bold tracking-tight sm:text-3xl">
                {getToolName(tool, locale)}
              </h1>
              <p className="mt-1.5 max-w-2xl break-words text-sm leading-relaxed text-[#92909F] sm:text-[15px]">
                {getToolDescription(tool, locale)}
              </p>
              <p className="mt-2.5 flex items-start gap-1.5 text-xs text-[#92909F]">
                {tool.requiresNetwork ? (
                  <Globe className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-400" />
                ) : (
                  <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#A78BFA]" />
                )}
                <span className="min-w-0 break-words">{privacyNotice}</span>
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => toggleFavorite(tool.id)}
            aria-pressed={fav}
            className={`inline-flex shrink-0 items-center gap-2 rounded-lg border px-3.5 py-2 text-xs font-semibold transition-all whitespace-nowrap ${
              fav
                ? 'border-rose-400/35 bg-rose-400/12 text-rose-300 hover:bg-rose-400/18'
                : 'border-[#262230] bg-[#111018] text-[#E5E7F2] hover:border-[#8B5CF6]/45 hover:bg-[#171522]'
            }`}
          >
            <Heart className="h-4 w-4" fill={fav ? 'currentColor' : 'none'} />
            <span>{fav ? t.tool.removeFavorite : t.tool.addFavorite}</span>
          </button>
        </div>

        <ErrorBoundary>
          <div className="ot-card min-w-0 overflow-hidden p-4 sm:p-7">{children}</div>
        </ErrorBoundary>

        <div className="mt-10 grid gap-6 lg:grid-cols-2">
          <section className="ot-card min-w-0 p-5 sm:p-6">
            <h2 className="mb-3 flex items-center gap-2 text-base font-semibold text-[#F5F5F7]">
              <ListOrdered className="h-4 w-4 shrink-0 text-[#8B5CF6]" />
              <span>{locale === 'km' ? 'របៀបប្រើប្រាស់' : 'How to use'}</span>
            </h2>
            <ol className="list-inside list-decimal space-y-2 break-words text-sm leading-relaxed text-[#E5E7F2]/85">
              {instructions.map((step, idx) => (
                <li key={idx}>{step}</li>
              ))}
            </ol>
          </section>

          <section className="ot-card min-w-0 p-5 sm:p-6">
            <h2 className="mb-3 flex items-center gap-2 text-base font-semibold text-[#F5F5F7]">
              <Sparkles className="h-4 w-4 shrink-0 text-[#A78BFA]" />
              <span>
                {locale === 'km'
                  ? `អំពី ${getToolName(tool, locale)}`
                  : `About ${tool.nameEn}`}
              </span>
            </h2>
            <p className="break-words text-sm leading-relaxed text-[#92909F]">{overview}</p>
            <ul className="mt-4 space-y-1.5">
              {highlights.map((item, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-2 text-xs leading-relaxed text-[#E5E7F2]/85"
                >
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#A78BFA]" />
                  <span className="min-w-0 break-words">{item}</span>
                </li>
              ))}
            </ul>
          </section>
        </div>

        {faqs && faqs.length > 0 && (
          <section className="ot-card mt-6 min-w-0 p-5 sm:p-6">
            <h2 className="mb-3 flex items-center gap-2 text-base font-semibold text-[#F5F5F7]">
              <HelpCircle className="h-4 w-4 shrink-0 text-[#A78BFA]" />
              <span>{locale === 'km' ? 'សំណួរញឹកញាប់ (FAQ)' : 'Frequently asked questions'}</span>
            </h2>
            <div className="space-y-2.5">
              {faqs.map((faq, idx) => (
                <details
                  key={idx}
                  className="group rounded-lg border border-[#262230] bg-[#0B0A10] px-3.5 py-2.5 transition-colors hover:border-[#373147]"
                >
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-2 text-sm font-medium text-[#F5F5F7]">
                    <span className="min-w-0 break-words">{faq.q}</span>
                    <ChevronRight className="h-4 w-4 shrink-0 text-[#92909F] transition-transform group-open:rotate-90 group-open:text-[#A78BFA]" />
                  </summary>
                  <p className="mt-2 text-xs leading-relaxed text-[#92909F]">{faq.a}</p>
                </details>
              ))}
            </div>
          </section>
        )}

        {related.length > 0 && (
          <section className="mt-14">
            <h2 className="mb-5 text-lg font-semibold tracking-tight text-[#F5F5F7]">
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
    </div>
  );
}
