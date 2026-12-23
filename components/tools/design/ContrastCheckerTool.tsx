'use client';

import { useState } from 'react';
import { ArrowLeftRight, CheckCircle2, XCircle } from 'lucide-react';
import { contrastRatio } from '@/lib/utils/text-math';

function ContrastBadge({ label, pass }: { label: string; pass: boolean }) {
  return (
    <div
      className={`flex items-center justify-between rounded-lg border px-3.5 py-2.5 text-xs ${
        pass
          ? 'border-emerald-500/30 bg-emerald-500/[0.08] text-emerald-200'
          : 'border-rose-500/30 bg-rose-500/[0.08] text-rose-200'
      }`}
    >
      <span className="font-medium">{label}</span>
      <span className="inline-flex items-center gap-1 font-semibold">
        {pass ? (
          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
        ) : (
          <XCircle className="h-3.5 w-3.5 text-rose-400" />
        )}
        {pass ? 'Pass' : 'Fail'}
      </span>
    </div>
  );
}

export default function ContrastCheckerTool() {
  const [fg, setFg] = useState('#F8FAFC');
  const [bg, setBg] = useState('#101116');

  const ratio = contrastRatio(fg, bg);
  const aaNormal = ratio !== null && ratio >= 4.5;
  const aaLarge = ratio !== null && ratio >= 3.0;
  const aaaNormal = ratio !== null && ratio >= 7.0;
  const aaaLarge = ratio !== null && ratio >= 4.5;

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-12 sm:items-end">
        <div className="sm:col-span-5">
          <label className="mb-1.5 block text-xs text-[#CBD5E1]">Foreground (Text)</label>
          <div className="flex items-center gap-2">
            <input type="color" value={fg} onChange={(e) => setFg(e.target.value.toUpperCase())} aria-label="Text color" className="h-10 w-12 cursor-pointer rounded border border-white/10 bg-[#191A23] p-0.5" />
            <input type="text" value={fg} onChange={(e) => setFg(e.target.value)} className="ot-input flex-1 font-mono uppercase" />
          </div>
        </div>
        <div className="flex justify-center sm:col-span-2">
          <button type="button" onClick={() => { setFg(bg); setBg(fg); }} aria-label="Swap foreground and background colors" className="ot-btn-secondary inline-flex h-10 w-10 items-center justify-center p-0">
            <ArrowLeftRight className="h-4 w-4" />
          </button>
        </div>
        <div className="sm:col-span-5">
          <label className="mb-1.5 block text-xs text-[#CBD5E1]">Background</label>
          <div className="flex items-center gap-2">
            <input type="color" value={bg} onChange={(e) => setBg(e.target.value.toUpperCase())} aria-label="Background color" className="h-10 w-12 cursor-pointer rounded border border-white/10 bg-[#191A23] p-0.5" />
            <input type="text" value={bg} onChange={(e) => setBg(e.target.value)} className="ot-input flex-1 font-mono uppercase" />
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-white/10 p-6 sm:p-8" style={{ backgroundColor: bg, color: fg }}>
        <p className="text-2xl font-bold tracking-tight">Large Heading Preview (24px Bold)</p>
        <p className="mt-2 max-w-xl text-sm leading-relaxed">
          Body text preview at 14px. Ensure readable contrast across all dark and light interface surfaces for accessibility.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-5">
        <div className="rounded-xl border border-white/[0.08] bg-[#12131A] p-4 sm:col-span-1">
          <p className="text-xs text-[#94A3B8]">Contrast ratio</p>
          <p className="mt-1 font-mono text-2xl font-bold text-[#F8FAFC] tabular-nums">
            {ratio !== null ? `${ratio}:1` : '—'}
          </p>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:col-span-4">
          <ContrastBadge label="WCAG AA Normal (4.5:1)" pass={aaNormal} />
          <ContrastBadge label="WCAG AA Large (3.0:1)" pass={aaLarge} />
          <ContrastBadge label="WCAG AAA Normal (7.0:1)" pass={aaaNormal} />
          <ContrastBadge label="WCAG AAA Large (4.5:1)" pass={aaaLarge} />
        </div>
      </div>
    </div>
  );
}
