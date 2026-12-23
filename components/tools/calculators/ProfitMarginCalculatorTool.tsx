'use client';

import { useMemo, useState } from 'react';
import { calculateProfitMargin } from '@/lib/utils/text-math';

export default function ProfitMarginCalculatorTool() {
  const [cost, setCost] = useState('45');
  const [revenue, setRevenue] = useState('75');

  const result = useMemo(
    () => calculateProfitMargin(Number(cost) || 0, Number(revenue) || 0),
    [cost, revenue]
  );

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="pm-cost" className="mb-1.5 block text-xs text-[#CBD5E1]">Cost price ($)</label>
          <input id="pm-cost" type="number" min="0" step="0.01" value={cost} onChange={(e) => setCost(e.target.value)} className="ot-input w-full font-mono tabular-nums" />
        </div>
        <div>
          <label htmlFor="pm-rev" className="mb-1.5 block text-xs text-[#CBD5E1]">Selling price / Revenue ($)</label>
          <input id="pm-rev" type="number" min="0" step="0.01" value={revenue} onChange={(e) => setRevenue(e.target.value)} className="ot-input w-full font-mono tabular-nums" />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-white/[0.08] bg-[#12131A] p-5">
          <p className="text-xs text-[#94A3B8]">Gross profit</p>
          <p className={`mt-1 font-mono text-2xl font-bold tabular-nums ${result.profit >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
            ${result.profit.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </p>
        </div>
        <div className="rounded-xl border border-[#8B5CF6]/30 bg-[#8B5CF6]/10 p-5">
          <p className="text-xs text-[#CBD5E1]">Profit margin</p>
          <p className="mt-1 font-mono text-2xl font-bold text-[#F8FAFC] tabular-nums">
            {result.marginPercent.toFixed(2)}%
          </p>
        </div>
        <div className="rounded-xl border border-white/[0.08] bg-[#12131A] p-5">
          <p className="text-xs text-[#94A3B8]">Markup</p>
          <p className="mt-1 font-mono text-2xl font-semibold text-[#38BDF8] tabular-nums">
            {result.markupPercent.toFixed(2)}%
          </p>
        </div>
      </div>
    </div>
  );
}
