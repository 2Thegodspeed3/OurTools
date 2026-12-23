'use client';

import { useMemo, useState } from 'react';
import { Download, RotateCcw } from 'lucide-react';
import { CopyButton } from '@/components/common/CopyButton';
import { downloadText } from '@/lib/utils/file';
import { countTextStats } from '@/lib/utils/text-math';
import { useApp } from '@/components/providers/AppProvider';

export default function WordCounterTool() {
  const { t } = useApp();
  const [text, setText] = useState('');
  const stats = useMemo(() => countTextStats(text), [text]);

  const metrics = [
    ['Words', stats.words],
    ['Characters', stats.characters],
    ['No spaces', stats.charactersNoSpaces],
    ['Sentences', stats.sentences],
    ['Paragraphs', stats.paragraphs],
    ['Lines', stats.lines],
    ['Read time', `${stats.readingTimeMinutes} min`],
  ] as const;

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
        {metrics.map(([label, value]) => (
          <div key={label} className="rounded-xl border border-white/[0.08] bg-[#12131A] p-3.5">
            <p className="text-[11px] text-[#94A3B8]">{label}</p>
            <p className="mt-1 font-mono text-xl font-semibold text-[#F8FAFC] tabular-nums">{value}</p>
          </div>
        ))}
      </div>

      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Paste or type your text here…"
        aria-label="Text input for word counting"
        rows={10}
        className="ot-input w-full"
      />

      <div className="flex flex-wrap gap-2.5">
        <CopyButton value={text} disabled={!text} />
        <button type="button" disabled={!text} onClick={() => downloadText(text, 'word-count-text.txt')} className="ot-btn-secondary inline-flex items-center gap-1.5">
          <Download className="h-4 w-4" />
          <span>{t.tool.download}</span>
        </button>
        <button type="button" onClick={() => setText('')} className="ot-btn-secondary inline-flex items-center gap-1.5">
          <RotateCcw className="h-4 w-4" />
          <span>{t.tool.reset}</span>
        </button>
      </div>
    </div>
  );
}
