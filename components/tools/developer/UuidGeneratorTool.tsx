'use client';

import { useState } from 'react';
import { Download, RefreshCw } from 'lucide-react';
import { CopyButton } from '@/components/common/CopyButton';
import { downloadText } from '@/lib/utils/file';
import { useApp } from '@/components/providers/AppProvider';

function generateBatch(count: number, uppercase: boolean, hyphens: boolean): string[] {
  const safe = Math.max(1, Math.min(100, count));
  return Array.from({ length: safe }, () => {
    let id = crypto.randomUUID();
    if (!hyphens) id = id.replace(/-/g, '');
    if (uppercase) id = id.toUpperCase();
    return id;
  });
}

export default function UuidGeneratorTool() {
  const { t } = useApp();
  const [count, setCount] = useState(5);
  const [uppercase, setUppercase] = useState(false);
  const [hyphens, setHyphens] = useState(true);
  const [uuids, setUuids] = useState<string[]>(() =>
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? generateBatch(5, false, true)
      : []
  );

  const regenerate = () => {
    setUuids(generateBatch(count, uppercase, hyphens));
  };

  const joined = uuids.join('\n');

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end gap-4 rounded-xl border border-white/[0.08] bg-[#12131A] p-4">
        <div>
          <label htmlFor="uuid-count" className="mb-1.5 block text-xs text-[#CBD5E1]">Quantity (1–100)</label>
          <input id="uuid-count" type="number" min="1" max="100" value={count} onChange={(e) => setCount(Math.max(1, Math.min(100, Number(e.target.value) || 1)))} className="ot-input w-28 font-mono tabular-nums" />
        </div>
        <label className="inline-flex cursor-pointer items-center gap-2 pb-2.5 text-sm text-[#CBD5E1]">
          <input type="checkbox" checked={uppercase} onChange={(e) => setUppercase(e.target.checked)} className="h-4 w-4 accent-[#8B5CF6]" />
          <span>Uppercase</span>
        </label>
        <label className="inline-flex cursor-pointer items-center gap-2 pb-2.5 text-sm text-[#CBD5E1]">
          <input type="checkbox" checked={hyphens} onChange={(e) => setHyphens(e.target.checked)} className="h-4 w-4 accent-[#8B5CF6]" />
          <span>Include hyphens</span>
        </label>
        <button type="button" onClick={regenerate} className="ot-btn-primary inline-flex items-center gap-2">
          <RefreshCw className="h-4 w-4" />
          <span>Generate</span>
        </button>
      </div>

      <textarea readOnly value={joined} aria-label="Generated UUIDs" rows={Math.min(14, Math.max(5, uuids.length + 1))} className="ot-input w-full font-mono text-sm leading-7" />

      <div className="flex flex-wrap gap-2.5">
        <CopyButton value={joined} label="Copy all" />
        <button type="button" onClick={() => downloadText(joined, 'uuids.txt')} disabled={!joined} className="ot-btn-secondary inline-flex items-center gap-1.5">
          <Download className="h-4 w-4" />
          <span>{t.tool.download}</span>
        </button>
      </div>
    </div>
  );
}
