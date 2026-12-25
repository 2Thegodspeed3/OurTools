'use client';

import Link from 'next/link';
import { Clock, FileCheck2, Trash2 } from 'lucide-react';
import { getToolName, TOOL_BY_SLUG } from '@/lib/tools-registry';
import { formatBytes } from '@/lib/utils/file';
import { formatElapsedMs } from '@/lib/utils/media-math';
import { useApp } from '@/components/providers/AppProvider';
import { ToolCard } from '@/components/common/ToolCard';
import { EmptyState } from '@/components/common/EmptyState';

export function RecentPageClient() {
  const { recent, processingHistory, clearHistory, clearProcessingHistoryOnly, locale, t, toast } =
    useApp();
  const tools = recent
    .map((entry) => ({ entry, tool: TOOL_BY_SLUG[entry.id] }))
    .filter(
      (item): item is { entry: { id: string; timestamp: number }; tool: NonNullable<typeof item.tool> } =>
        Boolean(item.tool)
    );

  return (
    <div className="mx-auto max-w-[1280px] space-y-12 px-4 py-10 sm:px-6 lg:px-8">
      <section>
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="ot-metallic-text text-3xl font-bold tracking-tight sm:text-4xl">
              {t.recent.title}
            </h1>
            <p className="mt-2 text-sm text-[#92909F]">{t.recent.subtitle}</p>
          </div>
          {(tools.length > 0 || processingHistory.length > 0) && (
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
      </section>

      {processingHistory.length > 0 && (
        <section>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <h2 className="flex items-center gap-2 text-xl font-semibold text-[#F5F5F7]">
              <FileCheck2 className="h-5 w-5 text-[#A78BFA]" />
              <span>{locale === 'km' ? 'ប្រវត្តិដំណើរការឯកសារ' : 'Processing History'}</span>
            </h2>
            <button
              type="button"
              onClick={() => {
                clearProcessingHistoryOnly();
                toast(t.settings.historyCleared, 'info');
              }}
              className="text-xs text-[#92909F] transition-colors hover:text-[#F5F5F7]"
            >
              {locale === 'km' ? 'សម្អាតកំណត់ហេតុ' : 'Clear log'}
            </button>
          </div>

          <div className="overflow-x-auto rounded-xl border border-[#262230] bg-[#111018]">
            <table className="w-full min-w-[600px] text-left text-xs">
              <thead className="border-b border-[#262230] bg-[#0B0A10] text-[#92909F]">
                <tr>
                  <th className="px-4 py-3 font-medium">{locale === 'km' ? 'ឧបករណ៍' : 'Tool'}</th>
                  <th className="px-4 py-3 font-medium">{locale === 'km' ? 'ឯកសារ' : 'File'}</th>
                  <th className="px-4 py-3 font-medium">
                    {locale === 'km' ? 'ទំហំដើម / ថ្មី' : 'Size (In / Out)'}
                  </th>
                  <th className="px-4 py-3 font-medium">{locale === 'km' ? 'រយៈពេល' : 'Time'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#262230]/70 text-[#E5E7F2]/90">
                {processingHistory.map((item) => {
                  const tool = TOOL_BY_SLUG[item.toolId];
                  return (
                    <tr key={item.id} className="transition-colors hover:bg-[#161420]">
                      <td className="px-4 py-3 font-medium text-[#F5F5F7]">
                        {tool ? (
                          <Link
                            href={`/tools/${tool.slug}`}
                            className="transition-colors hover:text-[#A78BFA]"
                          >
                            {getToolName(tool, locale)}
                          </Link>
                        ) : (
                          item.toolId
                        )}
                      </td>
                      <td className="max-w-[240px] truncate px-4 py-3">{item.fileName}</td>
                      <td className="px-4 py-3 font-mono text-[#92909F] tabular-nums">
                        {typeof item.inputSize === 'number' ? formatBytes(item.inputSize) : '—'}
                        {typeof item.outputSize === 'number' ? ` → ${formatBytes(item.outputSize)}` : ''}
                      </td>
                      <td className="px-4 py-3 font-mono text-[#92909F] tabular-nums">
                        {typeof item.durationMs === 'number' ? formatElapsedMs(item.durationMs) : '—'}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
}
