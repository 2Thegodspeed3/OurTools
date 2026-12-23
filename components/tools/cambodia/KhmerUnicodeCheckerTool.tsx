'use client';

import { useMemo, useState } from 'react';
import { AlertTriangle, CheckCircle2, RotateCcw } from 'lucide-react';
import { checkKhmerUnicode } from '@/lib/utils/text-math';
import { useApp } from '@/components/providers/AppProvider';

export default function KhmerUnicodeCheckerTool() {
  const { t } = useApp();
  const [text, setText] = useState('សួស្តីកម្ពុជា — Khmer Unicode 2026');

  const result = useMemo(() => checkKhmerUnicode(text), [text]);

  return (
    <div className="space-y-5">
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Paste Khmer text to scan for legacy Limon/PUA, deprecated signs, or hidden characters…"
        aria-label="Khmer text to inspect for Unicode issues"
        rows={7}
        className="ot-input w-full text-base leading-relaxed"
      />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-4 font-mono text-xs text-[#94A3B8] tabular-nums">
          <span>Total chars: <strong className="text-[#F8FAFC]">{result.totalChars}</strong></span>
          <span>Khmer: <strong className="text-[#38BDF8]">{result.khmerCount}</strong></span>
          <span>Latin: <strong className="text-[#CBD5E1]">{result.latinCount}</strong></span>
          <span>Issues: <strong className={result.issues.length > 0 ? 'text-amber-400' : 'text-emerald-400'}>{result.issues.length}</strong></span>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setText('សួស្តី \u17A3 \uE001 \u200C \uFFFD')}
            className="ot-btn-secondary text-xs"
          >
            Load test sample
          </button>
          <button type="button" onClick={() => setText('')} className="ot-btn-secondary inline-flex items-center gap-1.5 text-xs">
            <RotateCcw className="h-3.5 w-3.5" />
            <span>{t.tool.reset}</span>
          </button>
        </div>
      </div>

      {result.issues.length === 0 ? (
        <div className="flex items-center gap-3 rounded-xl border border-emerald-500/25 bg-emerald-500/[0.06] p-4 text-sm text-emerald-200">
          <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-400" />
          <span>No legacy PUA, deprecated Khmer code points, replacement bytes, or hidden control characters detected.</span>
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-amber-500/30 bg-[#12131A]">
          <div className="flex items-center gap-2 border-b border-white/[0.08] bg-amber-500/10 px-4 py-2.5 text-xs font-semibold text-amber-200">
            <AlertTriangle className="h-4 w-4 text-amber-400" />
            <span>{result.issues.length} unusual or unsupported character(s) found</span>
          </div>
          <div className="max-h-72 divide-y divide-white/[0.06] overflow-y-auto">
            {result.issues.map((issue, i) => (
              <div key={i} className="flex flex-wrap items-center gap-3 px-4 py-2.5 text-xs">
                <span className="inline-flex h-7 w-7 items-center justify-center rounded bg-[#222431] font-mono text-[#F8FAFC]">
                  {issue.char}
                </span>
                <span className="font-mono text-[#38BDF8] tabular-nums">{issue.codePoint}</span>
                <span className="font-mono text-[#64748B] tabular-nums">pos {issue.index}</span>
                <span className="flex-1 text-[#CBD5E1]">{issue.issue}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
