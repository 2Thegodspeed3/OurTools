'use client';

import React, { memo, useCallback } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Heart } from 'lucide-react';
import type { ToolDefinition } from '@/types/tool';
import { CATEGORY_BY_ID, getCategoryName, getToolDescription, getToolName } from '@/lib/tools-registry';
import { useApp } from '@/components/providers/AppProvider';
import { preloadTool } from '@/components/tools/ToolLoader';
import { ToolIcon } from './ToolIcon';

interface ToolCardProps {
  tool: ToolDefinition;
}

export const ToolCard = memo(function ToolCard({ tool }: ToolCardProps) {
  const router = useRouter();
  const { locale, settings, isFavorite, toggleFavorite, t } = useApp();
  const fav = isFavorite(tool.id);
  const category = CATEGORY_BY_ID[tool.category];
  const name = getToolName(tool, locale);
  const description = getToolDescription(tool, locale);
  const href = `/tools/${tool.slug}`;

  const handleIntent = useCallback(() => {
    preloadTool(tool.id);
    router.prefetch(href);
  }, [tool.id, router, href]);

  return (
    <article
      onMouseEnter={handleIntent}
      onFocus={handleIntent}
      onPointerDown={handleIntent}
      className="group relative flex h-full min-w-0 flex-col rounded-xl border border-white/[0.08] bg-[#191A23] p-5 transition-colors duration-150 hover:border-white/[0.16] hover:bg-[#1E202B]"
    >
      <div className="mb-4 flex items-start justify-between gap-3">
        <div
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#222431] transition-colors group-hover:bg-[#2A2D3D]"
          style={{ color: category.accent }}
        >
          <ToolIcon name={tool.icon} className="h-5 w-5" />
        </div>
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            toggleFavorite(tool.id);
          }}
          aria-label={`${fav ? t.tool.removeFavorite : t.tool.addFavorite}: ${name}`}
          aria-pressed={fav}
          className={`relative z-10 flex h-9 w-9 items-center justify-center rounded-lg transition-colors ${
            fav
              ? 'text-rose-400 hover:bg-rose-400/10'
              : 'text-[#64748B] hover:bg-white/5 hover:text-[#F8FAFC]'
          }`}
        >
          <Heart className="h-4 w-4" fill={fav ? 'currentColor' : 'none'} />
        </button>
      </div>

      <h3 className="break-words text-[15px] font-semibold leading-snug text-[#F8FAFC] group-hover:text-white">
        <Link
          href={href}
          prefetch={false}
          className="after:absolute after:inset-0 focus-visible:outline-none"
        >
          {name}
        </Link>
      </h3>

      {locale === 'en' && settings.showKhmerSubtitles && (
        <p className="mt-0.5 text-xs text-[#94A3B8]/80">{tool.nameKm}</p>
      )}

      <p className="mt-1.5 line-clamp-2 flex-1 text-[13px] leading-relaxed text-[#94A3B8]">
        {description}
      </p>

      <div className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#94A3B8]">
        <span>{getCategoryName(category, locale)}</span>
        <span aria-hidden="true" className="text-white/20">
          ·
        </span>
        <span className="font-medium text-[#CBD5E1] group-hover:text-[#38BDF8] transition-colors">
          {t.tool.openTool}
        </span>
      </div>
    </article>
  );
});
