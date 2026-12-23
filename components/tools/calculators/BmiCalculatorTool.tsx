'use client';

import { useMemo, useState } from 'react';

export default function BmiCalculatorTool() {
  const [unit, setUnit] = useState<'metric' | 'imperial'>('metric');
  const [weight, setWeight] = useState('68');
  const [height, setHeight] = useState('172');

  const calc = useMemo(() => {
    const w = Number(weight);
    const h = Number(height);
    if (!Number.isFinite(w) || !Number.isFinite(h) || w <= 0 || h <= 0) return null;
    const bmi = unit === 'metric' ? w / Math.pow(h / 100, 2) : (w / Math.pow(h, 2)) * 703;
    let label = 'Normal weight';
    let color = 'text-emerald-400';
    if (bmi < 18.5) { label = 'Underweight'; color = 'text-[#38BDF8]'; }
    else if (bmi >= 30) { label = 'Obese'; color = 'text-rose-400'; }
    else if (bmi >= 25) { label = 'Overweight'; color = 'text-amber-400'; }
    return { bmi, label, color };
  }, [unit, weight, height]);

  return (
    <div className="space-y-6">
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => { setUnit('metric'); setWeight('68'); setHeight('172'); }}
          className={`rounded-lg border px-4 py-2 text-xs font-medium ${unit === 'metric' ? 'border-[#8B5CF6] bg-[#8B5CF6]/20 text-[#F8FAFC]' : 'border-white/[0.08] bg-[#12131A] text-[#94A3B8]'}`}
        >
          Metric (kg / cm)
        </button>
        <button
          type="button"
          onClick={() => { setUnit('imperial'); setWeight('150'); setHeight('68'); }}
          className={`rounded-lg border px-4 py-2 text-xs font-medium ${unit === 'imperial' ? 'border-[#8B5CF6] bg-[#8B5CF6]/20 text-[#F8FAFC]' : 'border-white/[0.08] bg-[#12131A] text-[#94A3B8]'}`}
        >
          Imperial (lb / in)
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="bmi-w" className="mb-1.5 block text-xs text-[#CBD5E1]">
            Weight ({unit === 'metric' ? 'kg' : 'lb'})
          </label>
          <input id="bmi-w" type="number" min="1" value={weight} onChange={(e) => setWeight(e.target.value)} className="ot-input w-full font-mono tabular-nums" />
        </div>
        <div>
          <label htmlFor="bmi-h" className="mb-1.5 block text-xs text-[#CBD5E1]">
            Height ({unit === 'metric' ? 'cm' : 'inches'})
          </label>
          <input id="bmi-h" type="number" min="1" value={height} onChange={(e) => setHeight(e.target.value)} className="ot-input w-full font-mono tabular-nums" />
        </div>
      </div>

      {calc && (
        <div className="rounded-xl border border-white/[0.08] bg-[#12131A] p-6">
          <p className="text-xs text-[#94A3B8]">Body Mass Index</p>
          <div className="mt-2 flex flex-wrap items-baseline gap-4">
            <span className="font-mono text-4xl font-bold text-[#F8FAFC] tabular-nums">{calc.bmi.toFixed(1)}</span>
            <span className={`text-base font-semibold ${calc.color}`}>{calc.label}</span>
          </div>
          <p className="mt-3 text-xs text-[#94A3B8]">
            WHO reference bands: Underweight (&lt;18.5) · Normal (18.5–24.9) · Overweight (25–29.9) · Obese (≥30).
          </p>
        </div>
      )}
    </div>
  );
}
