'use client';

import { useMemo, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { CopyButton } from '@/components/common/CopyButton';
import { analyzeKhmerText } from '@/lib/utils/text-math';
import { useApp } from '@/components/providers/AppProvider';

const SAMPLE_KHMER = 'សួស្តីកម្ពុជា! OurTools ជួយសម្រួលការងារប្រចាំថ្ងៃរបស់អ្នក ឆ្នាំ២០២៦។';

export default function KhmerTextCounterTool() {
  const { t } = useApp();
  const [text, setText] = useState(SAMPLE_KHMER);
  const stats = useMemo(() => analyzeKhmerText(text), [text]);

  const cards = [
    ['Graphemes (visual)', stats.graphemes],
    ['Code points', stats.codePoints],
    ['Estimated words', stats.wordsEstimated],
    ['Lines', stats.lines],
    ['Khmer code points', stats.khmerCodePoints],
    ['Consonants (ក–អ)', stats.khmerConsonants],
    ['Dependent vowels', stats.khmerVowels],
    ['Khmer digits (០–៩)', stats.khmerDigits],
    ['Khmer punctuation', stats.khmerSymbols],
    ['Zero-width spaces', stats.zeroWidthSpaces],
  ] as const;

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
        {cards.map(([label, val]) => (
          <div key={label} className="rounded-xl border border-white/[0.08] bg-[#12131A] p-3.5">
            <p className="text-[11px] text-[#94A3B8]">{label}</p>
            <p
              className="mt-1 font-mono text-xl font-semibold text-[#F8FAFC] tabular-nums"
              suppressHydrationWarning
            >
              {val}
            </p>
          </div>
        ))}
      </div>

      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="បញ្ចូលអត្ថបទខ្មែរនៅទីនេះ…"
        aria-label="Khmer text input"
        rows={8}
        className="ot-input w-full text-base leading-relaxed"
      />

      <p className="text-xs text-[#94A3B8]">
        Uses Unicode-aware <code className="font-mono">Intl.Segmenter(&apos;km&apos;)</code> when available in your browser so Khmer subscripts (ជើងអក្សរ) and combining vowels are counted accurately as visual graphemes.
      </p>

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
