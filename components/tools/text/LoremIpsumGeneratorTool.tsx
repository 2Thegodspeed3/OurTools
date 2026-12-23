'use client';

import { useMemo, useState } from 'react';
import { Download } from 'lucide-react';
import { CopyButton } from '@/components/common/CopyButton';
import { downloadText } from '@/lib/utils/file';
import { useApp } from '@/components/providers/AppProvider';

const WORDS = [
  'lorem', 'ipsum', 'dolor', 'sit', 'amet', 'consectetur', 'adipiscing', 'elit', 'sed', 'do',
  'eiusmod', 'tempor', 'incididunt', 'ut', 'labore', 'et', 'dolore', 'magna', 'aliqua', 'enim',
  'ad', 'minim', 'veniam', 'quis', 'nostrud', 'exercitation', 'ullamco', 'laboris', 'nisi',
  'aliquip', 'ex', 'ea', 'commodo', 'consequat', 'duis', 'aute', 'irure', 'in', 'reprehenderit',
  'voluptate', 'velit', 'esse', 'cillum', 'fugiat', 'nulla', 'pariatur', 'excepteur', 'sint',
  'occaecat', 'cupidatat', 'non', 'proident', 'sunt', 'culpa', 'qui', 'officia', 'deserunt',
  'mollit', 'anim', 'id', 'est', 'laborum',
];

function buildSentence(seed: number, wordCount = 12): string {
  const parts: string[] = [];
  for (let i = 0; i < wordCount; i += 1) {
    parts.push(WORDS[(seed * 7 + i * 13) % WORDS.length]);
  }
  const joined = parts.join(' ');
  return joined.charAt(0).toUpperCase() + joined.slice(1) + '.';
}

export default function LoremIpsumGeneratorTool() {
  const { t } = useApp();
  const [unit, setUnit] = useState<'paragraphs' | 'sentences' | 'words'>('paragraphs');
  const [count, setCount] = useState(3);
  const [startClassic, setStartClassic] = useState(true);

  const output = useMemo(() => {
    const safeCount = Math.max(1, Math.min(unit === 'words' ? 500 : 20, count));
    if (unit === 'words') {
      const list = Array.from({ length: safeCount }, (_, i) =>
        startClassic && i < 8 ? WORDS[i] : WORDS[(i * 11 + 3) % WORDS.length]
      );
      return list.join(' ');
    }
    if (unit === 'sentences') {
      return Array.from({ length: safeCount }, (_, i) =>
        startClassic && i === 0
          ? 'Lorem ipsum dolor sit amet, consectetur adipiscing elit.'
          : buildSentence(i + 1, 10 + (i % 5))
      ).join(' ');
    }
    return Array.from({ length: safeCount }, (_, p) => {
      const sentences = Array.from({ length: 4 }, (_, s) =>
        startClassic && p === 0 && s === 0
          ? 'Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.'
          : buildSentence(p * 10 + s + 2, 11 + ((p + s) % 5))
      );
      return sentences.join(' ');
    }).join('\n\n');
  }, [unit, count, startClassic]);

  return (
    <div className="space-y-5">
      <div className="grid gap-4 rounded-xl border border-white/[0.08] bg-[#12131A] p-4 sm:grid-cols-3">
        <div>
          <label htmlFor="lorem-unit" className="mb-1.5 block text-xs text-[#CBD5E1]">Type</label>
          <select id="lorem-unit" value={unit} onChange={(e) => setUnit(e.target.value as 'paragraphs' | 'sentences' | 'words')} className="ot-input w-full">
            <option value="paragraphs">Paragraphs</option>
            <option value="sentences">Sentences</option>
            <option value="words">Words</option>
          </select>
        </div>
        <div>
          <label htmlFor="lorem-count" className="mb-1.5 block text-xs text-[#CBD5E1]">Count</label>
          <input id="lorem-count" type="number" min="1" max={unit === 'words' ? 500 : 20} value={count} onChange={(e) => setCount(Number(e.target.value) || 1)} className="ot-input w-full font-mono tabular-nums" />
        </div>
        <div className="flex items-end pb-2">
          <label className="inline-flex cursor-pointer items-center gap-2 text-sm text-[#CBD5E1]">
            <input type="checkbox" checked={startClassic} onChange={(e) => setStartClassic(e.target.checked)} className="h-4 w-4 accent-[#8B5CF6]" />
            <span>Start with &ldquo;Lorem ipsum…&rdquo;</span>
          </label>
        </div>
      </div>

      <textarea readOnly value={output} aria-label="Generated Lorem Ipsum text" rows={10} className="ot-input w-full leading-relaxed" />

      <div className="flex flex-wrap gap-2.5">
        <CopyButton value={output} />
        <button type="button" onClick={() => downloadText(output, 'lorem-ipsum.txt')} className="ot-btn-secondary inline-flex items-center gap-1.5">
          <Download className="h-4 w-4" />
          <span>{t.tool.download}</span>
        </button>
      </div>
    </div>
  );
}
