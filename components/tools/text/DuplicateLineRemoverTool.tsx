'use client';

import { useMemo, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { CopyButton } from '@/components/common/CopyButton';
import { removeDuplicateLines } from '@/lib/utils/text-math';
import { useApp } from '@/components/providers/AppProvider';

export default function DuplicateLineRemoverTool() {
  const { t } = useApp();
  const [input, setInput] = useState('');
  const [caseSensitive, setCaseSensitive] = useState(true);
  const [trimLines, setTrimLines] = useState(true);
  const [removeEmpty, setRemoveEmpty] = useState(true);

  const result = useMemo(
    () => removeDuplicateLines(input, { caseSensitive, trimLines, removeEmpty }),
    [input, caseSensitive, trimLines, removeEmpty]
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-6 rounded-xl border border-white/[0.08] bg-[#12131A] p-4 text-sm text-[#CBD5E1]">
        <label className="inline-flex cursor-pointer items-center gap-2">
          <input type="checkbox" checked={caseSensitive} onChange={(e) => setCaseSensitive(e.target.checked)} className="h-4 w-4 accent-[#8B5CF6]" />
          <span>Case sensitive</span>
        </label>
        <label className="inline-flex cursor-pointer items-center gap-2">
          <input type="checkbox" checked={trimLines} onChange={(e) => setTrimLines(e.target.checked)} className="h-4 w-4 accent-[#8B5CF6]" />
          <span>Trim whitespace</span>
        </label>
        <label className="inline-flex cursor-pointer items-center gap-2">
          <input type="checkbox" checked={removeEmpty} onChange={(e) => setRemoveEmpty(e.target.checked)} className="h-4 w-4 accent-[#8B5CF6]" />
          <span>Remove empty lines</span>
        </label>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div>
          <label htmlFor="dedupe-in" className="mb-1.5 block text-xs font-medium text-[#CBD5E1]">{t.tool.input}</label>
          <textarea id="dedupe-in" value={input} onChange={(e) => setInput(e.target.value)} rows={10} placeholder="Paste one item per line…" className="ot-input w-full font-mono text-xs" />
        </div>
        <div>
          <div className="mb-1.5 flex items-center justify-between gap-2">
            <label htmlFor="dedupe-out" className="text-xs font-medium text-[#CBD5E1] tabular-nums">
              {t.tool.output} ({result.keptCount} kept · {result.removedCount} removed)
            </label>
            <div className="flex gap-2">
              <CopyButton value={result.output} disabled={!result.output} />
              <button type="button" onClick={() => setInput('')} className="ot-btn-secondary inline-flex items-center gap-1.5 text-xs">
                <RotateCcw className="h-3.5 w-3.5" />
                <span>{t.tool.reset}</span>
              </button>
            </div>
          </div>
          <textarea id="dedupe-out" readOnly value={result.output} rows={10} className="ot-input w-full font-mono text-xs" />
        </div>
      </div>
    </div>
  );
}
