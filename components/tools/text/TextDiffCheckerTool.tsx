'use client';

import { useMemo, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { computeLineDiff } from '@/lib/utils/text-math';
import { useApp } from '@/components/providers/AppProvider';

export default function TextDiffCheckerTool() {
  const { t } = useApp();
  const [textA, setTextA] = useState('Hello OurTools\nVersion 1\nLocal processing');
  const [textB, setTextB] = useState('Hello OurTools\nVersion 2\nLocal processing\nEnglish & Khmer');

  const diff = useMemo(() => computeLineDiff(textA, textB), [textA, textB]);
  const added = diff.filter((d) => d.type === 'added').length;
  const removed = diff.filter((d) => d.type === 'removed').length;

  return (
    <div className="space-y-5">
      <div className="grid gap-4 lg:grid-cols-2">
        <div>
          <label htmlFor="diff-a" className="mb-1.5 block text-xs font-medium text-[#CBD5E1]">Original text</label>
          <textarea id="diff-a" value={textA} onChange={(e) => setTextA(e.target.value)} rows={7} className="ot-input w-full font-mono text-xs" />
        </div>
        <div>
          <label htmlFor="diff-b" className="mb-1.5 block text-xs font-medium text-[#CBD5E1]">Modified text</label>
          <textarea id="diff-b" value={textB} onChange={(e) => setTextB(e.target.value)} rows={7} className="ot-input w-full font-mono text-xs" />
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-3 font-mono tabular-nums">
          <span className="text-emerald-400">+{added} added</span>
          <span className="text-rose-400">-{removed} removed</span>
        </div>
        <button type="button" onClick={() => { setTextA(''); setTextB(''); }} className="ot-btn-secondary inline-flex items-center gap-1.5 text-xs">
          <RotateCcw className="h-3.5 w-3.5" />
          <span>{t.tool.reset}</span>
        </button>
      </div>

      <div className="max-h-96 overflow-auto rounded-xl border border-white/[0.08] bg-[#12131A] font-mono text-xs">
        {diff.map((line, i) => (
          <div
            key={i}
            className={`flex gap-3 px-3.5 py-1 ${
              line.type === 'added'
                ? 'bg-emerald-500/12 text-emerald-200'
                : line.type === 'removed'
                  ? 'bg-rose-500/12 text-rose-200'
                  : 'text-[#94A3B8]'
            }`}
          >
            <span className="w-8 shrink-0 text-right opacity-50 tabular-nums">
              {line.lineA ?? ''}
            </span>
            <span className="w-8 shrink-0 text-right opacity-50 tabular-nums">
              {line.lineB ?? ''}
            </span>
            <span className="w-3 shrink-0 select-none font-bold">
              {line.type === 'added' ? '+' : line.type === 'removed' ? '-' : ' '}
            </span>
            <span className="whitespace-pre-wrap break-all">{line.text || ' '}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
