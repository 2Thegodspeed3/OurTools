'use client';

import { Heart, Trash2 } from 'lucide-react';
import { TOOL_BY_SLUG } from '@/lib/tools-registry';
import { useApp } from '@/components/providers/AppProvider';
import { ToolCard } from '@/components/common/ToolCard';
import { EmptyState } from '@/components/common/EmptyState';

export default function FavoritesPage() {
  const { favorites, clearFavorites, t, toast } = useApp();
  const tools = favorites.map((id) => TOOL_BY_SLUG[id]).filter(Boolean);

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="ot-metallic-text text-3xl font-bold tracking-tight sm:text-4xl">
            {t.favorites.title}
          </h1>
          <p className="mt-2 text-sm text-[#92909F]">{t.favorites.subtitle}</p>
        </div>
        {tools.length > 0 && (
          <button
            type="button"
            onClick={() => {
              clearFavorites();
              toast(t.settings.historyCleared, 'info');
            }}
            className="ot-btn-secondary inline-flex items-center gap-1.5 text-xs"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>{t.favorites.clearAll}</span>
          </button>
        )}
      </div>

      {tools.length === 0 ? (
        <EmptyState
          icon={Heart}
          title={t.favorites.emptyTitle}
          body={t.favorites.emptyBody}
          actionLabel={t.favorites.browseTools}
          actionHref="/tools"
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {tools.map((tool) => (
            <ToolCard key={tool.id} tool={tool} />
          ))}
        </div>
      )}
    </div>
  );
}
