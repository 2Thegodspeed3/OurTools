'use client';

import { useState } from 'react';
import { CopyButton } from '@/components/common/CopyButton';
import { hexToRgb, hslToRgb, rgbToHex, rgbToHsl } from '@/lib/utils/text-math';

export default function HexRgbHslConverterTool() {
  const [hex, setHex] = useState('#38BDF8');
  const [rgb, setRgb] = useState({ r: 56, g: 189, b: 248 });
  const [hsl, setHsl] = useState({ h: 198, s: 93, l: 60 });
  const [error, setError] = useState<string | null>(null);

  const onHexChange = (val: string) => {
    setHex(val);
    const parsed = hexToRgb(val);
    if (!parsed) {
      setError('Enter a valid 3- or 6-digit HEX code (e.g. #38BDF8).');
      return;
    }
    setError(null);
    setRgb(parsed);
    setHsl(rgbToHsl(parsed.r, parsed.g, parsed.b));
  };

  const onRgbChange = (channel: 'r' | 'g' | 'b', val: number) => {
    const clamped = Math.max(0, Math.min(255, Number.isFinite(val) ? Math.round(val) : 0));
    const next = { ...rgb, [channel]: clamped };
    setError(null);
    setRgb(next);
    setHex(rgbToHex(next.r, next.g, next.b));
    setHsl(rgbToHsl(next.r, next.g, next.b));
  };

  const onHslChange = (channel: 'h' | 's' | 'l', val: number) => {
    const max = channel === 'h' ? 360 : 100;
    const clamped = Math.max(0, Math.min(max, Number.isFinite(val) ? Math.round(val) : 0));
    const next = { ...hsl, [channel]: clamped };
    setError(null);
    setHsl(next);
    const nextRgb = hslToRgb(next.h, next.s, next.l);
    setRgb(nextRgb);
    setHex(rgbToHex(nextRgb.r, nextRgb.g, nextRgb.b));
  };

  const hexOut = rgbToHex(rgb.r, rgb.g, rgb.b);
  const rgbOut = `rgb(${rgb.r}, ${rgb.g}, ${rgb.b})`;
  const hslOut = `hsl(${hsl.h}, ${hsl.s}%, ${hsl.l}%)`;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
        <div className="h-24 w-full shrink-0 rounded-xl border border-white/10 sm:w-44" style={{ backgroundColor: hexOut }} />
        <div className="space-y-1 text-sm">
          <p className="font-mono font-semibold text-[#F8FAFC]">{hexOut}</p>
          <p className="font-mono text-xs text-[#94A3B8]">{rgbOut}</p>
          <p className="font-mono text-xs text-[#94A3B8]">{hslOut}</p>
        </div>
      </div>

      {error && <p role="alert" className="text-xs text-rose-400">{error}</p>}

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="space-y-3 rounded-xl border border-white/[0.08] bg-[#12131A] p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#F8FAFC]">HEX</span>
            <CopyButton value={hexOut} />
          </div>
          <input type="text" value={hex} onChange={(e) => onHexChange(e.target.value)} aria-label="HEX input" className="ot-input w-full font-mono uppercase" />
        </div>

        <div className="space-y-3 rounded-xl border border-white/[0.08] bg-[#12131A] p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#F8FAFC]">RGB</span>
            <CopyButton value={rgbOut} />
          </div>
          <div className="grid grid-cols-3 gap-2">
            {(['r', 'g', 'b'] as const).map((ch) => (
              <div key={ch}>
                <label className="mb-1 block text-[10px] uppercase text-[#94A3B8]">{ch}</label>
                <input type="number" min="0" max="255" value={rgb[ch]} onChange={(e) => onRgbChange(ch, Number(e.target.value))} className="ot-input w-full px-2 font-mono text-xs tabular-nums" />
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-3 rounded-xl border border-white/[0.08] bg-[#12131A] p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#F8FAFC]">HSL</span>
            <CopyButton value={hslOut} />
          </div>
          <div className="grid grid-cols-3 gap-2">
            {([
              ['h', 360],
              ['s', 100],
              ['l', 100],
            ] as const).map(([ch, max]) => (
              <div key={ch}>
                <label className="mb-1 block text-[10px] uppercase text-[#94A3B8]">{ch}</label>
                <input type="number" min="0" max={max} value={hsl[ch]} onChange={(e) => onHslChange(ch, Number(e.target.value))} className="ot-input w-full px-2 font-mono text-xs tabular-nums" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
