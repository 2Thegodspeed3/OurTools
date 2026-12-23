'use client';

import { useMemo, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { useApp } from '@/components/providers/AppProvider';

interface MatchEntry {
  match: string;
  index: number;
  groups: string[];
}

export default function RegexTesterTool() {
  const { t } = useApp();
  const [pattern, setPattern] = useState('\\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\\.[A-Z|a-z]{2,}\\b');
  const [flags, setFlags] = useState('g');
  const [sample, setSample] = useState('Contact hello@ourtools.app or support@cambodia-dev.org for help.');

  const result = useMemo<{ matches: MatchEntry[]; error: string | null }>(() => {
    if (!pattern) return { matches: [], error: null };
    try {
      const safeFlags = flags.includes('g') ? flags : `${flags}g`;
      const regex = new RegExp(pattern, safeFlags);
      const matches: MatchEntry[] = [];
      let m: RegExpExecArray | null;
      let guard = 0;
      while ((m = regex.exec(sample)) !== null && guard < 500) {
        matches.push({
          match: m[0],
          index: m.index,
          groups: m.slice(1).map((g) => g ?? ''),
        });
        if (m[0].length === 0) regex.lastIndex += 1;
        guard += 1;
      }
      return { matches, error: null };
    } catch (err) {
      return { matches: [], error: err instanceof Error ? err.message : 'Invalid regex.' };
    }
  }, [pattern, flags, sample]);

  const toggleFlag = (flag: string) => {
    setFlags((prev) => (prev.includes(flag) ? prev.replace(flag, '') : `${prev}${flag}`));
  };

  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-4">
        <div className="sm:col-span-3">
          <label htmlFor="regex-pat" className="mb-1.5 block text-xs font-medium text-[#CBD5E1]">Regular expression pattern</label>
          <input id="regex-pat" type="text" value={pattern} onChange={(e) => setPattern(e.target.value)} placeholder="e.g. \d+" className="ot-input w-full font-mono text-sm" spellCheck={false} />
        </div>
        <div>
          <span className="mb-1.5 block text-xs font-medium text-[#CBD5E1]">Flags</span>
          <div className="flex gap-1.5">
            {['g', 'i', 'm', 's'].map((flag) => (
              <button
                key={flag}
                type="button"
                onClick={() => toggleFlag(flag)}
                aria-pressed={flags.includes(flag)}
                className={`flex-1 rounded-lg border py-2.5 font-mono text-xs font-semibold ${
                  flags.includes(flag)
                    ? 'border-[#8B5CF6] bg-[#8B5CF6]/20 text-[#F8FAFC]'
                    : 'border-white/[0.08] bg-[#12131A] text-[#94A3B8]'
                }`}
              >
                {flag}
              </button>
            ))}
          </div>
        </div>
      </div>

      {result.error && (
        <p role="alert" className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-4 py-2.5 font-mono text-xs text-rose-300">
          {result.error}
        </p>
      )}

      <div>
        <div className="mb-1.5 flex items-center justify-between">
          <label htmlFor="regex-sample" className="text-xs font-medium text-[#CBD5E1]">Test string</label>
          <button type="button" onClick={() => { setPattern(''); setSample(''); }} className="ot-btn-secondary inline-flex items-center gap-1.5 text-xs">
            <RotateCcw className="h-3.5 w-3.5" />
            <span>{t.tool.reset}</span>
          </button>
        </div>
        <textarea id="regex-sample" value={sample} onChange={(e) => setSample(e.target.value)} rows={6} className="ot-input w-full font-mono text-xs" spellCheck={false} />
      </div>

      <div className="rounded-xl border border-white/[0.08] bg-[#12131A] p-4">
        <p className="mb-3 text-xs font-semibold text-[#F8FAFC] tabular-nums">
          Matches found: {result.matches.length}
        </p>
        {result.matches.length === 0 ? (
          <p className="text-xs text-[#94A3B8]">No matches for the current pattern.</p>
        ) : (
          <div className="max-h-56 divide-y divide-white/[0.06] overflow-y-auto">
            {result.matches.map((m, idx) => (
              <div key={idx} className="flex flex-wrap items-center justify-between gap-2 py-2 font-mono text-xs">
                <span className="rounded bg-[#8B5CF6]/20 px-2 py-0.5 text-[#F8FAFC]">{m.match}</span>
                <span className="text-[#94A3B8] tabular-nums">index {m.index}</span>
                {m.groups.length > 0 && (
                  <span className="text-[#38BDF8]">groups: [{m.groups.join(', ')}]</span>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
