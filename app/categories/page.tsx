'use client';

import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { CATEGORIES, getCategoryName, getToolsByCategory } from '@/lib/tools-registry';
import { useApp } from '@/components/providers/AppProvider';
import { ToolCard } from '@/components/common/ToolCard';
import { ToolIcon } from '@/components/common/ToolIcon';

export default function CategoriesPage() {
  const { locale, t } = useApp();

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-10">
        <h1 className="text-3xl font-bold tracking-tight text-[#F8FAFC]">{t.sections.categories}</h1>
        <p className="mt-2 text-sm text-[#94A3B8]">{t.sections.categoriesSub}</p>
      </div>

      <div className="space-y-14">
        {CATEGORIES.map((category) => {
          const items = getToolsByCategory(category.id);
          return (
            <section key={category.id} id={category.id}>
              <div className="mb-5 flex flex-wrap items-center justify-between gap-4 border-b border-white/[0.08] pb-4">
                <div className="flex items-center gap-3">
                  <div
                    className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#191A23] border border-white/[0.08]"
                    style={{ color: category.accent }}
                  >
                    <ToolIcon name={category.icon} className="h-5 w-5" />
                  </div>
                  <div>
                    <h2 className="text-xl font-semibold text-[#F8FAFC]">
                      {getCategoryName(category, locale)}
                    </h2>
                    <p className="text-xs text-[#94A3B8]">
                      {locale === 'km' ? category.descriptionKm : category.descriptionEn}
                    </p>
                  </div>
                </div>
                <Link
                  href={`/tools?category=${category.id}`}
                  className="inline-flex items-center gap-1 text-xs font-medium text-[#38BDF8] hover:underline whitespace-nowrap"
                >
                  <span>
                    {items.length} {t.sections.toolsCount}
                  </span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {items.map((tool) => (
                  <ToolCard key={tool.id} tool={tool} />
                ))}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
