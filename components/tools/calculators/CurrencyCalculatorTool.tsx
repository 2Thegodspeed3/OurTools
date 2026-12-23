'use client';

import { useState } from 'react';
import { ArrowLeftRight, Info } from 'lucide-react';

// Stored local reference rates relative to 1 USD (user-editable, NOT live quotes)
const REFERENCE_RATES: Record<string, { label: string; perUsd: number }> = {
  USD: { label: 'US Dollar (USD)', perUsd: 1 },
  KHR: { label: 'Cambodian Riel (KHR)', perUsd: 4100 },
  EUR: { label: 'Euro (EUR)', perUsd: 0.92 },
  GBP: { label: 'British Pound (GBP)', perUsd: 0.79 },
  THB: { label: 'Thai Baht (THB)', perUsd: 34.5 },
  VND: { label: 'Vietnamese Dong (VND)', perUsd: 25400 },
  JPY: { label: 'Japanese Yen (JPY)', perUsd: 152 },
  CNY: { label: 'Chinese Yuan (CNY)', perUsd: 7.25 },
  SGD: { label: 'Singapore Dollar (SGD)', perUsd: 1.34 },
};

export default function CurrencyCalculatorTool() {
  const [amount, setAmount] = useState('100');
  const [from, setFrom] = useState('USD');
  const [to, setTo] = useState('KHR');
  const [manualRate, setManualRate] = useState<string>('');

  const defaultRate = REFERENCE_RATES[to].perUsd / REFERENCE_RATES[from].perUsd;
  const activeRate = manualRate.trim() !== '' && Number(manualRate) > 0 ? Number(manualRate) : defaultRate;
  const converted = (Number(amount) || 0) * activeRate;

  const swap = () => {
    setFrom(to);
    setTo(from);
    setManualRate('');
  };

  return (
    <div className="space-y-5">
      <div className="flex items-start gap-2.5 rounded-xl border border-white/[0.08] bg-[#12131A] p-3.5 text-xs text-[#94A3B8]">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#38BDF8]" />
        <p>
          {manualRate.trim() !== ''
            ? 'Using your manual exchange rate.'
            : 'Using stored offline reference rates (not live bank quotes). Enter any custom rate below for exact conversions.'}
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-12 sm:items-end">
        <div className="sm:col-span-3">
          <label htmlFor="cur-amt" className="mb-1.5 block text-xs text-[#CBD5E1]">Amount</label>
          <input id="cur-amt" type="number" min="0" step="any" value={amount} onChange={(e) => setAmount(e.target.value)} className="ot-input w-full font-mono tabular-nums" />
        </div>
        <div className="sm:col-span-4">
          <label htmlFor="cur-from" className="mb-1.5 block text-xs text-[#CBD5E1]">From</label>
          <select id="cur-from" value={from} onChange={(e) => { setFrom(e.target.value); setManualRate(''); }} className="ot-input w-full">
            {Object.entries(REFERENCE_RATES).map(([code, def]) => (
              <option key={code} value={code}>{def.label}</option>
            ))}
          </select>
        </div>
        <div className="flex justify-center sm:col-span-1">
          <button type="button" onClick={swap} aria-label="Swap currencies" className="ot-btn-secondary flex h-10 w-10 items-center justify-center p-0">
            <ArrowLeftRight className="h-4 w-4" />
          </button>
        </div>
        <div className="sm:col-span-4">
          <label htmlFor="cur-to" className="mb-1.5 block text-xs text-[#CBD5E1]">To</label>
          <select id="cur-to" value={to} onChange={(e) => { setTo(e.target.value); setManualRate(''); }} className="ot-input w-full">
            {Object.entries(REFERENCE_RATES).map(([code, def]) => (
              <option key={code} value={code}>{def.label}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="max-w-xs">
        <label htmlFor="cur-rate" className="mb-1.5 block text-xs text-[#CBD5E1]">
          Custom rate (1 {from} in {to})
        </label>
        <input
          id="cur-rate"
          type="number"
          min="0"
          step="any"
          value={manualRate}
          onChange={(e) => setManualRate(e.target.value)}
          placeholder={defaultRate.toFixed(4)}
          className="ot-input w-full font-mono tabular-nums"
        />
      </div>

      <div className="rounded-xl border border-[#8B5CF6]/30 bg-[#8B5CF6]/10 p-6">
        <p className="text-xs text-[#CBD5E1]">
          {Number(amount || 0).toLocaleString()} {from} =
        </p>
        <p className="mt-1 font-mono text-3xl font-bold text-[#F8FAFC] tabular-nums">
          {converted.toLocaleString(undefined, { maximumFractionDigits: to === 'KHR' || to === 'VND' ? 0 : 2 })} {to}
        </p>
        <p className="mt-2 font-mono text-xs text-[#94A3B8] tabular-nums">
          1 {from} = {activeRate.toLocaleString(undefined, { maximumFractionDigits: 4 })} {to}
          {' · '}
          {manualRate.trim() !== '' ? 'Manual rate' : 'Reference rate'}
        </p>
      </div>
    </div>
  );
}
