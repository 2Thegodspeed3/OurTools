'use client';

import { useMemo, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { CopyButton } from '@/components/common/CopyButton';
import { cleanRomanizedKhmer } from '@/lib/utils/text-math';
import { useApp } from '@/components/providers/AppProvider';

export default function RomanizedKhmerCleanerTool() {
  const { t } = useApp();
  const [input, setInput] = useState('  soursdey   bong  ,  sok sabay   te ??\n\nnhom   mok   pi   phnom penh  ...  ');
  const [collapseSpaces, setCollapseSpaces] = useState(true);
  const [normalizePunctuation, setNormalizePunctuation] = useState(true);
  const [capitalizeSentences, setCapitalizeSentences] = useState(true);
  const [trimLines, setTrimLines] = useState(true);
  const [removeBlankLines, setRemoveBlankLines] = useState(false);

  const output = useMemo(
    () =>
      cleanRomanizedKhmer(input, {
        collapseSpaces,
        normalizePunctuation,
        capitalizeSentences,
        trimLines,
        removeBlankLines,
      }),
    [input, collapseSpaces, normalizePunctuation, capitalizeSentences, trimLines, removeBlankLines]
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-x-6 gap-y-3 rounded-xl border border-white/[0.08] bg-[#12131A] p-4 text-xs text-[#CBD5E1]">
        <label className="inline-flex cursor-pointer items-center gap-2">
          <input type="checkbox" checked={collapseSpaces} onChange={(e) => setCollapseSpaces(e.target.checked)} className="h-4 w-4 accent-[#8B5CF6]" />
          <span>Collapse extra spaces</span>
        </label>
        <label className="inline-flex cursor-pointer items-center gap-2">
          <input type="checkbox" checked={normalizePunctuation} onChange={(e) => setNormalizePunctuation(e.target.checked)} className="h-4 w-4 accent-[#8B5CF6]" />
          <span>Fix punctuation spacing</span>
        </label>
        <label className="inline-flex cursor-pointer items-center gap-2">
          <input type="checkbox" checked={capitalizeSentences} onChange={(e) => setCapitalizeSentences(e.target.checked)} className="h-4 w-4 accent-[#8B5CF6]" />
          <span>Capitalize sentence starts</span>
        </label>
        <label className="inline-flex cursor-pointer items-center gap-2">
          <input type="checkbox" checked={trimLines} onChange={(e) => setTrimLines(e.target.checked)} className="h-4 w-4 accent-[#8B5CF6]" />
          <span>Trim line edges</span>
        </label>
        <label className="inline-flex cursor-pointer items-center gap-2">
          <input type="checkbox" checked={removeBlankLines} onChange={(e) => setRemoveBlankLines(e.target.checked)} className="h-4 w-4 accent-[#8B5CF6]" />
          <span>Remove blank lines</span>
        </label>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div>
          <label htmlFor="rk-in" className="mb-1.5 block text-xs text-[#CBD5E1]">{t.tool.input}</label>
          <textarea id="rk-in" value={input} onChange={(e) => setInput(e.target.value)} rows={8} className="ot-input w-full" />
        </div>
        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <label htmlFor="rk-out" className="text-xs text-[#CBD5E1]">{t.tool.output}</label>
            <div className="flex gap-2">
              <CopyButton value={output} disabled={!output} />
              <button type="button" onClick={() => setInput('')} className="ot-btn-secondary inline-flex items-center gap-1.5 text-xs">
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
          <textarea id="rk-out" readOnly value={output} rows={8} className="ot-input w-full" />
        </div>
      </div>

      <p className="text-xs text-[#94A3B8]">
        Cleans spacing, smart quotes, zero-width characters, and punctuation strictly without inventing translations or changing your Romanized Khmer spelling.
      </p>
    </div>
  );
}
