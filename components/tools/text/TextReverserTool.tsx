'use client';

import { useMemo, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { CopyButton } from '@/components/common/CopyButton';
import { useApp } from '@/components/providers/AppProvider';

type ReverseMode = 'chars' | 'words' | 'lines';

export default function TextReverserTool() {
  const { t } = useApp();
  const [input, setInput] = useState('');
  const [mode, setMode] = useState<ReverseMode>('chars');

  const output = useMemo(() => {
    if (!input) return '';
    if (mode === 'chars') return Array.from(input).reverse().join('');
    if (mode === 'words') {
      return input
        .split('\n')
        .map((line) => line.split(/\s+/).reverse().join(' '))
        .join('\n');
    }
    return input.split('\n').reverse().join('\n');
  }, [input, mode]);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-2">
        {(
          [
            ['chars', 'Reverse characters'],
            ['words', 'Reverse words per line'],
            ['lines', 'Reverse line order'],
          ] as const
        ).map(([val, label]) => (
          <button
            key={val}
            type="button"
            onClick={() => setMode(val)}
            className={`rounded-lg border px-3.5 py-2 text-xs font-medium transition-colors ${
              mode === val
                ? 'border-[#8B5CF6] bg-[#8B5CF6]/20 text-[#F8FAFC]'
                : 'border-white/[0.08] bg-[#12131A] text-[#94A3B8] hover:text-[#F8FAFC]'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div>
          <label htmlFor="rev-in" className="mb-1.5 block text-xs font-medium text-[#CBD5E1]">{t.tool.input}</label>
          <textarea id="rev-in" value={input} onChange={(e) => setInput(e.target.value)} rows={8} placeholder="Enter text to reverse…" className="ot-input w-full" />
        </div>
        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <label htmlFor="rev-out" className="text-xs font-medium text-[#CBD5E1]">{t.tool.output}</label>
            <div className="flex gap-2">
              <CopyButton value={output} disabled={!output} />
              <button type="button" onClick={() => setInput('')} className="ot-btn-secondary inline-flex items-center gap-1.5 text-xs">
                <RotateCcw className="h-3.5 w-3.5" />
                <span>{t.tool.reset}</span>
              </button>
            </div>
          </div>
          <textarea id="rev-out" readOnly value={output} rows={8} className="ot-input w-full" />
        </div>
      </div>
    </div>
  );
}
