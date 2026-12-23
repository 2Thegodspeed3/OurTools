'use client';

import { useMemo, useState } from 'react';
import { calculateLoanPayment } from '@/lib/utils/text-math';

export default function LoanCalculatorTool() {
  const [principal, setPrincipal] = useState('25000');
  const [rate, setRate] = useState('7.5');
  const [years, setYears] = useState('5');

  const calc = useMemo(
    () => calculateLoanPayment(Number(principal) || 0, Number(rate) || 0, Number(years) || 0),
    [principal, rate, years]
  );

  const interestShare = calc.totalPayment > 0 ? (calc.totalInterest / calc.totalPayment) * 100 : 0;

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label htmlFor="loan-p" className="mb-1.5 block text-xs text-[#CBD5E1]">Loan amount ($)</label>
          <input id="loan-p" type="number" min="0" step="100" value={principal} onChange={(e) => setPrincipal(e.target.value)} className="ot-input w-full font-mono tabular-nums" />
        </div>
        <div>
          <label htmlFor="loan-r" className="mb-1.5 block text-xs text-[#CBD5E1]">Annual interest rate (%)</label>
          <input id="loan-r" type="number" min="0" max="100" step="0.1" value={rate} onChange={(e) => setRate(e.target.value)} className="ot-input w-full font-mono tabular-nums" />
        </div>
        <div>
          <label htmlFor="loan-y" className="mb-1.5 block text-xs text-[#CBD5E1]">Term (years)</label>
          <input id="loan-y" type="number" min="0.5" max="50" step="0.5" value={years} onChange={(e) => setYears(e.target.value)} className="ot-input w-full font-mono tabular-nums" />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-[#8B5CF6]/30 bg-[#8B5CF6]/10 p-5">
          <p className="text-xs text-[#CBD5E1]">Monthly payment</p>
          <p className="mt-1 font-mono text-2xl font-bold text-[#F8FAFC] tabular-nums">
            ${calc.monthlyPayment.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </p>
        </div>
        <div className="rounded-xl border border-white/[0.08] bg-[#12131A] p-5">
          <p className="text-xs text-[#94A3B8]">Total interest</p>
          <p className="mt-1 font-mono text-2xl font-semibold text-[#38BDF8] tabular-nums">
            ${calc.totalInterest.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </p>
        </div>
        <div className="rounded-xl border border-white/[0.08] bg-[#12131A] p-5">
          <p className="text-xs text-[#94A3B8]">Total repayment</p>
          <p className="mt-1 font-mono text-2xl font-semibold text-[#F8FAFC] tabular-nums">
            ${calc.totalPayment.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </p>
        </div>
      </div>

      <div className="space-y-2 rounded-xl border border-white/[0.08] bg-[#12131A] p-4">
        <div className="flex justify-between text-xs text-[#94A3B8] tabular-nums">
          <span>Principal ({(100 - interestShare).toFixed(1)}%)</span>
          <span>Interest ({interestShare.toFixed(1)}%)</span>
        </div>
        <div className="flex h-3 w-full overflow-hidden rounded-full bg-white/[0.06]">
          <div className="h-full bg-[#8B5CF6]" style={{ width: `${Math.max(0, 100 - interestShare)}%` }} />
          <div className="h-full bg-[#38BDF8]" style={{ width: `${Math.max(0, interestShare)}%` }} />
        </div>
      </div>
    </div>
  );
}
