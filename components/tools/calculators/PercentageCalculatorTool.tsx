'use client';

import { useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { useApp } from '@/components/providers/AppProvider';

export default function PercentageCalculatorTool() {
  const { t } = useApp();
  const [a1, setA1] = useState('15');
  const [b1, setB1] = useState('200');
  const [a2, setA2] = useState('40');
  const [b2, setB2] = useState('160');
  const [a3, setA3] = useState('100');
  const [b3, setB3] = useState('125');

  const res1 = (Number(a1) / 100) * Number(b1);
  const res2 = Number(b2) !== 0 ? (Number(a2) / Number(b2)) * 100 : 0;
  const res3 = Number(a3) !== 0 ? ((Number(b3) - Number(a3)) / Number(a3)) * 100 : 0;

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-white/[0.08] bg-[#12131A] p-5">
        <p className="mb-3 text-xs font-medium text-[#94A3B8]">What is X% of Y?</p>
        <div className="flex flex-wrap items-center gap-3 text-sm">
          <input type="number" value={a1} onChange={(e) => setA1(e.target.value)} aria-label="Percentage value" className="ot-input w-28 font-mono tabular-nums" />
          <span className="text-[#94A3B8]">% of</span>
          <input type="number" value={b1} onChange={(e) => setB1(e.target.value)} aria-label="Base value" className="ot-input w-32 font-mono tabular-nums" />
          <span className="text-[#94A3B8]">=</span>
          <span className="font-mono text-lg font-semibold text-[#38BDF8] tabular-nums">
            {Number.isFinite(res1) ? res1.toLocaleString(undefined, { maximumFractionDigits: 4 }) : '—'}
          </span>
        </div>
      </div>

      <div className="rounded-xl border border-white/[0.08] bg-[#12131A] p-5">
        <p className="mb-3 text-xs font-medium text-[#94A3B8]">X is what percent of Y?</p>
        <div className="flex flex-wrap items-center gap-3 text-sm">
          <input type="number" value={a2} onChange={(e) => setA2(e.target.value)} aria-label="Part value" className="ot-input w-28 font-mono tabular-nums" />
          <span className="text-[#94A3B8]">is what % of</span>
          <input type="number" value={b2} onChange={(e) => setB2(e.target.value)} aria-label="Total value" className="ot-input w-32 font-mono tabular-nums" />
          <span className="text-[#94A3B8]">=</span>
          <span className="font-mono text-lg font-semibold text-[#38BDF8] tabular-nums">
            {Number.isFinite(res2) ? `${res2.toFixed(2)}%` : '—'}
          </span>
        </div>
      </div>

      <div className="rounded-xl border border-white/[0.08] bg-[#12131A] p-5">
        <p className="mb-3 text-xs font-medium text-[#94A3B8]">Percentage change (from → to)</p>
        <div className="flex flex-wrap items-center gap-3 text-sm">
          <input type="number" value={a3} onChange={(e) => setA3(e.target.value)} aria-label="From value" className="ot-input w-28 font-mono tabular-nums" />
          <span className="text-[#94A3B8]">→</span>
          <input type="number" value={b3} onChange={(e) => setB3(e.target.value)} aria-label="To value" className="ot-input w-32 font-mono tabular-nums" />
          <span className="text-[#94A3B8]">=</span>
          <span className={`font-mono text-lg font-semibold tabular-nums ${res3 >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
            {Number.isFinite(res3) ? `${res3 >= 0 ? '+' : ''}${res3.toFixed(2)}%` : '—'}
          </span>
        </div>
      </div>

      <button type="button" onClick={() => { setA1('15'); setB1('200'); setA2('40'); setB2('160'); setA3('100'); setB3('125'); }} className="ot-btn-secondary inline-flex items-center gap-1.5">
        <RotateCcw className="h-4 w-4" />
        <span>{t.tool.reset}</span>
      </button>
    </div>
  );
}
