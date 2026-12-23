'use client';

import { useMemo, useState } from 'react';

export default function AgeCalculatorTool() {
  const [birthDate, setBirthDate] = useState('2000-01-15');
  const [targetDate, setTargetDate] = useState(() => new Date().toISOString().slice(0, 10));

  const result = useMemo(() => {
    if (!birthDate || !targetDate) return null;
    const birth = new Date(`${birthDate}T00:00:00`);
    const target = new Date(`${targetDate}T00:00:00`);
    if (Number.isNaN(birth.getTime()) || Number.isNaN(target.getTime()) || target < birth) {
      return { error: 'Target date must be on or after birth date.' };
    }

    let years = target.getFullYear() - birth.getFullYear();
    let months = target.getMonth() - birth.getMonth();
    let days = target.getDate() - birth.getDate();

    if (days < 0) {
      months -= 1;
      const prevMonth = new Date(target.getFullYear(), target.getMonth(), 0);
      days += prevMonth.getDate();
    }
    if (months < 0) {
      years -= 1;
      months += 12;
    }

    const totalDays = Math.floor((target.getTime() - birth.getTime()) / (1000 * 60 * 60 * 24));
    const totalWeeks = Math.floor(totalDays / 7);
    const totalMonths = years * 12 + months;

    const nextBday = new Date(target.getFullYear(), birth.getMonth(), birth.getDate());
    if (nextBday < target) nextBday.setFullYear(target.getFullYear() + 1);
    const daysToNext = Math.ceil((nextBday.getTime() - target.getTime()) / (1000 * 60 * 60 * 24));

    return { years, months, days, totalDays, totalWeeks, totalMonths, daysToNext };
  }, [birthDate, targetDate]);

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="age-birth" className="mb-1.5 block text-xs font-medium text-[#CBD5E1]">Date of birth</label>
          <input id="age-birth" type="date" value={birthDate} onChange={(e) => setBirthDate(e.target.value)} className="ot-input w-full" />
        </div>
        <div>
          <label htmlFor="age-target" className="mb-1.5 block text-xs font-medium text-[#CBD5E1]">Calculate age as of</label>
          <input id="age-target" type="date" value={targetDate} onChange={(e) => setTargetDate(e.target.value)} className="ot-input w-full" />
        </div>
      </div>

      {result && 'error' in result ? (
        <p role="alert" className="text-sm text-rose-400">{result.error}</p>
      ) : result ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl border border-[#8B5CF6]/30 bg-[#8B5CF6]/10 p-5 sm:col-span-2 lg:col-span-4">
            <p className="text-xs text-[#CBD5E1]">Exact age</p>
            <p className="mt-1 font-mono text-2xl font-bold text-[#F8FAFC] tabular-nums sm:text-3xl">
              {result.years} years, {result.months} months, {result.days} days
            </p>
          </div>
          {[
            ['Total months', result.totalMonths.toLocaleString()],
            ['Total weeks', result.totalWeeks.toLocaleString()],
            ['Total days', result.totalDays.toLocaleString()],
            ['Next birthday in', `${result.daysToNext} days`],
          ].map(([label, val]) => (
            <div key={label} className="rounded-xl border border-white/[0.08] bg-[#12131A] p-4">
              <p className="text-xs text-[#94A3B8]">{label}</p>
              <p className="mt-1 font-mono text-xl font-semibold text-[#38BDF8] tabular-nums">{val}</p>
            </div>
          ))}
        </div>
      ) : null}
    </div>
  );
}
