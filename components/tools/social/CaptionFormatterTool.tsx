'use client';

import { useMemo, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { CopyButton } from '@/components/common/CopyButton';
import { useApp } from '@/components/providers/AppProvider';

export default function CaptionFormatterTool() {
  const { t } = useApp();
  const [input, setInput] = useState('Morning coffee in Phnom Penh.\n\nNew workspace tour drops this Friday.\n\n#cambodia #coffee');
  const [invisibleBreaks, setInvisibleBreaks] = useState(true);
  const [pushHashtags, setPushHashtags] = useState(true);

  const formatted = useMemo(() => {
    const rawLines = input.split('\n').map((l) => l.trimEnd());
    const bodyLines: string[] = [];
    const hashLines: string[] = [];

    for (const line of rawLines) {
      if (pushHashtags && line.trim().startsWith('#') && !line.trim().includes('. ')) {
        hashLines.push(line.trim());
      } else {
        bodyLines.push(line);
      }
    }

    const spacer = invisibleBreaks ? '\u2800' : '';
    const processedBody = bodyLines.map((l) => (l.trim() === '' ? spacer : l)).join('\n');
    if (hashLines.length === 0) return processedBody;
    return `${processedBody}\n${spacer}\n.\n.\n.\n${hashLines.join(' ')}`;
  }, [input, invisibleBreaks, pushHashtags]);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-6 rounded-xl border border-white/[0.08] bg-[#12131A] p-4 text-sm text-[#CBD5E1]">
        <label className="inline-flex cursor-pointer items-center gap-2">
          <input type="checkbox" checked={invisibleBreaks} onChange={(e) => setInvisibleBreaks(e.target.checked)} className="h-4 w-4 accent-[#8B5CF6]" />
          <span>Preserve blank lines (Braille blank spacer)</span>
        </label>
        <label className="inline-flex cursor-pointer items-center gap-2">
          <input type="checkbox" checked={pushHashtags} onChange={(e) => setPushHashtags(e.target.checked)} className="h-4 w-4 accent-[#8B5CF6]" />
          <span>Separate hashtags below caption</span>
        </label>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div>
          <label htmlFor="cap-in" className="mb-1.5 block text-xs text-[#CBD5E1]">{t.tool.input}</label>
          <textarea id="cap-in" value={input} onChange={(e) => setInput(e.target.value)} rows={9} className="ot-input w-full" />
        </div>
        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <label htmlFor="cap-out" className="text-xs text-[#CBD5E1] tabular-nums">
              {t.tool.output} ({formatted.length} / 2,200 IG limit)
            </label>
            <div className="flex gap-2">
              <CopyButton value={formatted} disabled={!formatted} />
              <button type="button" onClick={() => setInput('')} className="ot-btn-secondary inline-flex items-center gap-1.5 text-xs">
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
          <textarea id="cap-out" readOnly value={formatted} rows={9} className="ot-input w-full" />
        </div>
      </div>
    </div>
  );
}
