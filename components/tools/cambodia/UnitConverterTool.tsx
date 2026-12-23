'use client';

import { useMemo, useState } from 'react';
import { ArrowLeftRight } from 'lucide-react';
import { CopyButton } from '@/components/common/CopyButton';
import { convertUnit, UNIT_DEFINITIONS, type UnitCategory } from '@/lib/utils/text-math';

const CATEGORIES: Array<[UnitCategory, string]> = [
  ['length', 'Length'],
  ['weight', 'Weight'],
  ['temperature', 'Temperature'],
  ['area', 'Area'],
  ['volume', 'Volume'],
  ['speed', 'Speed'],
];

const TEMP_UNITS: Array<[string, string]> = [
  ['c', 'Celsius (°C)'],
  ['f', 'Fahrenheit (°F)'],
  ['k', 'Kelvin (K)'],
];

function unitOptions(category: UnitCategory): Array<[string, string]> {
  if (category === 'temperature') return TEMP_UNITS;
  return Object.entries(UNIT_DEFINITIONS[category]).map(([code, def]) => [code, def.label]);
}

export default function UnitConverterTool() {
  const [category, setCategory] = useState<UnitCategory>('length');
  const [value, setValue] = useState('1');
  const [from, setFrom] = useState('km');
  const [to, setTo] = useState('m');

  const options = unitOptions(category);

  const changeCategory = (next: UnitCategory) => {
    setCategory(next);
    const opts = unitOptions(next);
    setFrom(opts[0][0]);
    setTo(opts[1]?.[0] ?? opts[0][0]);
  };

  const result = useMemo(
    () => convertUnit(Number(value) || 0, category, from, to),
    [value, category, from, to]
  );

  const formatted = Number.isInteger(result)
    ? result.toLocaleString()
    : Number(result.toPrecision(8)).toString();

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2">
        {CATEGORIES.map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => changeCategory(id)}
            className={`rounded-lg border px-3.5 py-2 text-xs font-medium transition-colors ${
              category === id
                ? 'border-[#8B5CF6] bg-[#8B5CF6]/20 text-[#F8FAFC]'
                : 'border-white/[0.08] bg-[#12131A] text-[#94A3B8] hover:text-[#F8FAFC]'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="grid gap-4 sm:grid-cols-12 sm:items-end">
        <div className="sm:col-span-3">
          <label htmlFor="uc-val" className="mb-1.5 block text-xs text-[#CBD5E1]">Value</label>
          <input id="uc-val" type="number" step="any" value={value} onChange={(e) => setValue(e.target.value)} className="ot-input w-full font-mono text-base tabular-nums" />
        </div>
        <div className="sm:col-span-4">
          <label htmlFor="uc-from" className="mb-1.5 block text-xs text-[#CBD5E1]">From</label>
          <select id="uc-from" value={from} onChange={(e) => setFrom(e.target.value)} className="ot-input w-full">
            {options.map(([code, label]) => (
              <option key={code} value={code}>{label}</option>
            ))}
          </select>
        </div>
        <div className="flex justify-center sm:col-span-1">
          <button
            type="button"
            onClick={() => { setFrom(to); setTo(from); }}
            aria-label="Swap units"
            className="ot-btn-secondary inline-flex h-10 w-10 items-center justify-center p-0"
          >
            <ArrowLeftRight className="h-4 w-4" />
          </button>
        </div>
        <div className="sm:col-span-4">
          <label htmlFor="uc-to" className="mb-1.5 block text-xs text-[#CBD5E1]">To</label>
          <select id="uc-to" value={to} onChange={(e) => setTo(e.target.value)} className="ot-input w-full">
            {options.map(([code, label]) => (
              <option key={code} value={code}>{label}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#8B5CF6]/30 bg-[#8B5CF6]/10 p-6">
        <div>
          <p className="text-xs text-[#CBD5E1]">{value || '0'} {from} =</p>
          <p className="mt-1 font-mono text-3xl font-bold text-[#F8FAFC] tabular-nums">
            {formatted} <span className="text-lg font-medium text-[#38BDF8]">{to}</span>
          </p>
        </div>
        <CopyButton value={formatted} />
      </div>
    </div>
  );
}
