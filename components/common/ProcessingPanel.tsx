'use client';

import React, { useEffect, useState } from 'react';
import { CheckCircle2, Download, Loader2, RotateCcw, XCircle } from 'lucide-react';
import { formatBytes } from '@/lib/utils/file';
import { formatElapsedMs } from '@/lib/utils/media-math';
import { useApp } from '@/components/providers/AppProvider';

export type ProcessingState = 'idle' | 'processing' | 'done' | 'error';

interface ProcessingPanelProps {
  status: ProcessingState;
  progress: number;
  stage?: string;
  error?: string | null;
  startedAt?: number | null;
  elapsedMs?: number | null;
  inputSize?: number | null;
  outputSize?: number | null;
  outputName?: string;
  onCancel?: () => void;
  onReset?: () => void;
  onDownload?: () => void;
}

export function ProcessingPanel({
  status,
  progress,
  stage,
  error,
  startedAt,
  elapsedMs,
  inputSize,
  outputSize,
  outputName,
  onCancel,
  onReset,
  onDownload,
}: ProcessingPanelProps) {
  const { locale, t } = useApp();
  const [liveElapsed, setLiveElapsed] = useState(0);

  useEffect(() => {
    if (status !== 'processing' || !startedAt) return;
    const id = window.setInterval(() => {
      setLiveElapsed(Date.now() - startedAt);
    }, 250);
    return () => window.clearInterval(id);
  }, [status, startedAt]);

  if (status === 'idle') return null;

  const shownElapsed = status === 'processing' ? liveElapsed : elapsedMs ?? 0;
  const pct = Math.max(0, Math.min(100, Math.round(progress)));
  const savings =
    typeof inputSize === 'number' && inputSize > 0 && typeof outputSize === 'number'
      ? Math.round(((inputSize - outputSize) / inputSize) * 100)
      : null;

  return (
    <div className="mt-5 rounded-xl border border-[#262230] bg-[#0B0A10] p-4 sm:p-5">
      {status === 'processing' && (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
            <span className="inline-flex items-center gap-2 font-medium text-[#F5F5F7]">
              <Loader2 className="h-4 w-4 animate-spin text-[#A78BFA]" />
              <span>{stage || t.tool.processing}</span>
            </span>
            <span className="font-mono text-xs text-[#92909F] tabular-nums">
              {pct}%{shownElapsed > 0 ? ` · ${formatElapsedMs(shownElapsed)}` : ''}
            </span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-[#171522]">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#8B5CF6] via-[#A78BFA] to-[#E5E7F2] transition-all duration-200"
              style={{ width: `${Math.max(4, pct)}%` }}
            />
          </div>
          {onCancel && (
            <button type="button" onClick={onCancel} className="ot-btn-secondary text-xs">
              {locale === 'km' ? 'បោះបង់' : 'Cancel'}
            </button>
          )}
        </div>
      )}

      {status === 'error' && (
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex items-start gap-2.5 text-sm text-rose-300">
            <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
            <div>
              <p className="font-medium">{t.tool.errorPrefix}</p>
              <p className="mt-0.5 text-xs leading-relaxed text-rose-200/80">{error}</p>
            </div>
          </div>
          {onReset && (
            <button type="button" onClick={onReset} className="ot-btn-secondary shrink-0 text-xs">
              <RotateCcw className="mr-1.5 inline h-3.5 w-3.5" />
              {t.tool.reset}
            </button>
          )}
        </div>
      )}

      {status === 'done' && (
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <p className="inline-flex items-center gap-2 text-sm font-semibold text-emerald-300">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>{t.tool.successReady}</span>
            </p>
            <p className="flex flex-wrap gap-x-3 gap-y-0.5 font-mono text-xs text-[#92909F] tabular-nums">
              {outputName && <span className="max-w-[260px] truncate text-[#E5E7F2]">{outputName}</span>}
              {typeof inputSize === 'number' && <span>{locale === 'km' ? 'ដើម៖' : 'In:'} {formatBytes(inputSize)}</span>}
              {typeof outputSize === 'number' && <span>{locale === 'km' ? 'ថ្មី៖' : 'Out:'} {formatBytes(outputSize)}</span>}
              {savings !== null && savings !== 0 && (
                <span className={savings > 0 ? 'text-emerald-400' : 'text-amber-400'}>
                  {savings > 0 ? `-${savings}%` : `+${Math.abs(savings)}%`}
                </span>
              )}
              {shownElapsed > 0 && <span>{formatElapsedMs(shownElapsed)}</span>}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {onDownload && (
              <button type="button" onClick={onDownload} className="ot-btn-primary inline-flex items-center gap-2">
                <Download className="h-4 w-4" />
                <span>{t.tool.download}</span>
              </button>
            )}
            {onReset && (
              <button type="button" onClick={onReset} className="ot-btn-secondary inline-flex items-center gap-1.5 text-xs">
                <RotateCcw className="h-3.5 w-3.5" />
                <span>{t.tool.reset}</span>
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
