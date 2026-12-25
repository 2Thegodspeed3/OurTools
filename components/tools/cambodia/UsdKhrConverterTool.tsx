'use client';

import { useState } from 'react';
import { ArrowLeftRight, Info } from 'lucide-react';
import { CopyButton } from '@/components/common/CopyButton';
import { useApp } from '@/components/providers/AppProvider';

const PRESET_AMOUNTS = [1, 5, 10, 20, 50, 100];

export default function UsdKhrConverterTool() {
  const { settings, updateSettings, toast, locale } = useApp();
  const [direction, setDirection] = useState<'usd-to-khr' | 'khr-to-usd'>('usd-to-khr');
  const [amount, setAmount] = useState('25');
  const [customRate, setCustomRate] = useState<string | null>(null);
  const rate = customRate ?? String(settings.defaultUsdToKhr);
  const setRate = (val: string) => setCustomRate(val);

  const numericRate = Number(rate) > 0 ? Number(rate) : 4100;
  const numericAmount = Number(amount) || 0;
  const result = direction === 'usd-to-khr' ? numericAmount * numericRate : numericAmount / numericRate;
  const formattedResult =
    direction === 'usd-to-khr'
      ? `${Math.round(result).toLocaleString()} ៛ (KHR)`
      : `$${result.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} (USD)`;

  const saveAsDefault = () => {
    if (numericRate <= 0) return;
    updateSettings({ defaultUsdToKhr: numericRate });
    setCustomRate(null);
    toast(locale === 'km' ? 'បានរក្សាទុកអត្រាយោង។' : 'Saved as default reference rate.', 'success');
  };

  return (
    <div className="space-y-6">
      <div className="flex items-start gap-2.5 rounded-xl border border-white/[0.08] bg-[#12131A] p-3.5 text-xs text-[#94A3B8]">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#38BDF8]" />
        <p>
          {locale === 'km'
            ? 'អត្រាប្តូរប្រាក់នេះជាតម្លៃយោងដែលអ្នកអាចកែប្រែបានដោយដៃ (មិនមែនអត្រាធនាគារផ្ទាល់ទេ)។'
            : 'This uses an editable local reference rate (not a live bank or NBC feed). Update the rate below to match your counter or bank.'}
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-12 sm:items-end">
        <div className="sm:col-span-5">
          <label htmlFor="khr-amt" className="mb-1.5 block text-xs text-[#CBD5E1]">
            {direction === 'usd-to-khr' ? 'Amount in USD ($)' : 'Amount in KHR (៛)'}
          </label>
          <input
            id="khr-amt"
            type="number"
            min="0"
            step="any"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="ot-input w-full font-mono text-lg tabular-nums"
          />
        </div>

        <div className="flex justify-center sm:col-span-2">
          <button
            type="button"
            onClick={() => setDirection((d) => (d === 'usd-to-khr' ? 'khr-to-usd' : 'usd-to-khr'))}
            aria-label="Swap USD and KHR"
            className="ot-btn-secondary inline-flex h-11 w-11 items-center justify-center p-0"
          >
            <ArrowLeftRight className="h-4 w-4" />
          </button>
        </div>

        <div className="sm:col-span-5">
          <label htmlFor="khr-rate" className="mb-1.5 block text-xs text-[#CBD5E1]">
            Reference rate (1 USD = ? KHR)
          </label>
          <div className="flex gap-2">
            <input
              id="khr-rate"
              type="number"
              min="1"
              step="any"
              value={rate}
              onChange={(e) => setRate(e.target.value)}
              className="ot-input min-w-0 flex-1 font-mono tabular-nums"
            />
            <button type="button" onClick={saveAsDefault} className="ot-btn-secondary whitespace-nowrap text-xs">
              Save
            </button>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {PRESET_AMOUNTS.map((val) => {
          const display = direction === 'usd-to-khr' ? `$${val}` : `${(val * 1000).toLocaleString()} ៛`;
          const setVal = direction === 'usd-to-khr' ? val : val * 1000;
          return (
            <button
              key={val}
              type="button"
              onClick={() => setAmount(String(setVal))}
              className="rounded-lg border border-white/[0.08] bg-[#12131A] px-3 py-1.5 font-mono text-xs text-[#CBD5E1] hover:border-[#8B5CF6]/50 hover:text-[#F8FAFC] tabular-nums"
            >
              {display}
            </button>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#8B5CF6]/30 bg-[#8B5CF6]/10 p-5 sm:p-6">
        <div className="min-w-0">
          <p className="text-xs text-[#CBD5E1]">
            {numericAmount.toLocaleString()} {direction === 'usd-to-khr' ? 'USD' : 'KHR'} ≈
          </p>
          <p data-testid="usd-khr-result" className="mt-1 break-words font-mono text-2xl font-bold text-[#F8FAFC] tabular-nums sm:text-3xl">
            {formattedResult}
          </p>
          <p className="mt-1.5 font-mono text-xs text-[#94A3B8] tabular-nums">
            1 USD = {numericRate.toLocaleString()} KHR (editable reference rate)
          </p>
        </div>
        <CopyButton value={formattedResult} />
      </div>
    </div>
  );
}
