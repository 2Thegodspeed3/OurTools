'use client';

import { Clock, Trash2 } from 'lucide-react';
import { TOOL_BY_SLUG } from '@/lib/tools-registry';
import { useApp } from '@/components/providers/AppProvider';
import { ToolCard } from '@/components/common/ToolCard';
import { EmptyState } from '@/components/common/EmptyState';

export default function RecentPage() {
  const { recent, clearHistory, t, toast } = useApp();
  const tools = recent
    .map((entry) => ({ entry, tool: TOOL_BY_SLUG[entry.id] }))
    .filter((item): item is { entry: { id: string; timestamp: number }; tool: NonNullable<typeof item.tool> } =>
      Boolean(item.tool)
    );

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-[#F8FAFC]">{t.recent.title}</h1>
          <p className="mt-2 text-sm text-[#94A3B8]">{t.recent.subtitle}</p>
        </div>
        {tools.length > 0 && (
          <button
            type="button"
            onClick={() => {
              clearHistory();
              toast(t.settings.historyCleared, 'info');
            }}
            className="ot-btn-secondary inline-flex items-center gap-1.5 text-xs"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>{t.recent.clearAll}</span>
          </button>
        )}
      </div>

      {tools.length === 0 ? (
        <EmptyState
          icon={Clock}
          title={t.recent.emptyTitle}
          body={t.recent.emptyBody}
          actionLabel={t.recent.browseTools}
          actionHref="/tools"
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {tools.map(({ tool }) => (
            <ToolCard key={tool.id} tool={tool} />
          ))}
        </div>
      )}
    </div>
  );
}
