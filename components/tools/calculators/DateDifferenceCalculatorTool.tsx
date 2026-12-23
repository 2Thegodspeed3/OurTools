'use client';

import { useMemo, useState } from 'react';

export default function DateDifferenceCalculatorTool() {
  const [start, setStart] = useState('2026-01-01');
  const [end, setEnd] = useState('2026-12-31');

  const result = useMemo(() => {
    if (!start || !end) return null;
    const d1 = new Date(`${start}T00:00:00`);
    const d2 = new Date(`${end}T00:00:00`);
    if (Number.isNaN(d1.getTime()) || Number.isNaN(d2.getTime())) return null;

    const min = d1 <= d2 ? d1 : d2;
    const max = d1 <= d2 ? d2 : d1;
    const diffDays = Math.round((max.getTime() - min.getTime()) / (1000 * 60 * 60 * 24));
    const weeks = Math.floor(diffDays / 7);
    const remDays = diffDays % 7;
    const approxMonths = (diffDays / 30.4375).toFixed(1);
    const approxYears = (diffDays / 365.25).toFixed(2);

    let weekdays = 0;
    const cursor = new Date(min);
    const guardMax = Math.min(diffDays, 40_000);
    for (let i = 0; i <= guardMax; i += 1) {
      const day = cursor.getDay();
      if (day !== 0 && day !== 6) weekdays += 1;
      cursor.setDate(cursor.getDate() + 1);
    }

    return { diffDays, weeks, remDays, approxMonths, approxYears, weekdays, hours: diffDays * 24 };
  }, [start, end]);

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="dd-start" className="mb-1.5 block text-xs font-medium text-[#CBD5E1]">Start date</label>
          <input id="dd-start" type="date" value={start} onChange={(e) => setStart(e.target.value)} className="ot-input w-full" />
        </div>
        <div>
          <label htmlFor="dd-end" className="mb-1.5 block text-xs font-medium text-[#CBD5E1]">End date</label>
          <input id="dd-end" type="date" value={end} onChange={(e) => setEnd(e.target.value)} className="ot-input w-full" />
        </div>
      </div>

      {result && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[
            ['Total days', result.diffDays.toLocaleString()],
            ['Weeks + days', `${result.weeks}w ${result.remDays}d`],
            ['Weekdays (inclusive)', result.weekdays.toLocaleString()],
            ['Approximate months', result.approxMonths],
            ['Approximate years', result.approxYears],
            ['Total hours', result.hours.toLocaleString()],
          ].map(([label, val]) => (
            <div key={label} className="rounded-xl border border-white/[0.08] bg-[#12131A] p-4">
              <p className="text-xs text-[#94A3B8]">{label}</p>
              <p className="mt-1 font-mono text-2xl font-semibold text-[#F8FAFC] tabular-nums">{val}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
