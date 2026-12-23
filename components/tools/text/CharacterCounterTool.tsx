'use client';

import { useMemo, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { CopyButton } from '@/components/common/CopyButton';
import { countTextStats } from '@/lib/utils/text-math';
import { useApp } from '@/components/providers/AppProvider';

const LIMITS = [
  { name: 'X / Twitter post', limit: 280 },
  { name: 'SMS segment', limit: 160 },
  { name: 'Meta description', limit: 155 },
  { name: 'YouTube title', limit: 100 },
  { name: 'Instagram bio', limit: 150 },
];

export default function CharacterCounterTool() {
  const { t } = useApp();
  const [text, setText] = useState('');
  const stats = useMemo(() => countTextStats(text), [text]);

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-xl border border-white/[0.08] bg-[#12131A] p-4">
          <p className="text-xs text-[#94A3B8]">With spaces</p>
          <p className="mt-1 font-mono text-2xl font-semibold text-[#F8FAFC] tabular-nums">{stats.characters}</p>
        </div>
        <div className="rounded-xl border border-white/[0.08] bg-[#12131A] p-4">
          <p className="text-xs text-[#94A3B8]">Without spaces</p>
          <p className="mt-1 font-mono text-2xl font-semibold text-[#38BDF8] tabular-nums">{stats.charactersNoSpaces}</p>
        </div>
        <div className="rounded-xl border border-white/[0.08] bg-[#12131A] p-4">
          <p className="text-xs text-[#94A3B8]">Words</p>
          <p className="mt-1 font-mono text-2xl font-semibold text-[#F8FAFC] tabular-nums">{stats.words}</p>
        </div>
        <div className="rounded-xl border border-white/[0.08] bg-[#12131A] p-4">
          <p className="text-xs text-[#94A3B8]">UTF-8 bytes</p>
          <p className="mt-1 font-mono text-2xl font-semibold text-[#F8FAFC] tabular-nums">
            {new TextEncoder().encode(text).length}
          </p>
        </div>
      </div>

      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Enter text to measure characters and platform limits…"
        aria-label="Text input for character counting"
        rows={8}
        className="ot-input w-full"
      />

      <div className="space-y-2.5 rounded-xl border border-white/[0.08] bg-[#12131A] p-4">
        <p className="text-xs font-medium text-[#CBD5E1]">Platform limits</p>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {LIMITS.map((item) => {
            const pct = Math.min(100, (stats.characters / item.limit) * 100);
            const over = stats.characters > item.limit;
            return (
              <div key={item.name} className="space-y-1.5">
                <div className="flex justify-between text-xs tabular-nums">
                  <span className="text-[#94A3B8]">{item.name}</span>
                  <span className={over ? 'font-mono text-rose-400' : 'font-mono text-[#CBD5E1]'}>
                    {stats.characters} / {item.limit}
                  </span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/[0.06]">
                  <div
                    className={`h-full transition-all ${over ? 'bg-rose-400' : 'bg-[#8B5CF6]'}`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="flex flex-wrap gap-2.5">
        <CopyButton value={text} disabled={!text} />
        <button type="button" onClick={() => setText('')} className="ot-btn-secondary inline-flex items-center gap-1.5">
          <RotateCcw className="h-4 w-4" />
          <span>{t.tool.reset}</span>
        </button>
      </div>
    </div>
  );
}
