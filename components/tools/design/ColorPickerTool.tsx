'use client';

import { useState } from 'react';
import { CopyButton } from '@/components/common/CopyButton';
import { hexToRgb, hslToRgb, rgbToHex, rgbToHsl } from '@/lib/utils/text-math';

export default function ColorPickerTool() {
  const [hex, setHex] = useState('#8B5CF6');
  const rgb = hexToRgb(hex) ?? { r: 139, g: 92, b: 246 };
  const hsl = rgbToHsl(rgb.r, rgb.g, rgb.b);

  const setFromHsl = (h: number, s: number, l: number) => {
    const nextRgb = hslToRgb(h, s, l);
    setHex(rgbToHex(nextRgb.r, nextRgb.g, nextRgb.b));
  };

  const rgbStr = `rgb(${rgb.r}, ${rgb.g}, ${rgb.b})`;
  const hslStr = `hsl(${hsl.h}, ${hsl.s}%, ${hsl.l}%)`;
  const cssVar = `--color-brand: ${hex};`;

  return (
    <div className="grid gap-6 md:grid-cols-2">
      <div className="space-y-4">
        <div
          className="h-44 w-full rounded-xl border border-white/10 shadow-inner"
          style={{ backgroundColor: hex }}
        />
        <div className="flex items-center gap-3">
          <input
            type="color"
            value={hex}
            onChange={(e) => setHex(e.target.value.toUpperCase())}
            aria-label="Pick visual color"
            className="h-11 w-14 cursor-pointer rounded-lg border border-white/10 bg-[#12131A] p-1"
          />
          <input
            type="text"
            value={hex}
            onChange={(e) => {
              const v = e.target.value;
              setHex(v);
            }}
            aria-label="HEX color value"
            className="ot-input flex-1 font-mono uppercase"
          />
        </div>
      </div>

      <div className="space-y-5">
        <div className="space-y-3 rounded-xl border border-white/[0.08] bg-[#12131A] p-4">
          <div>
            <label htmlFor="cp-h" className="mb-1 flex justify-between text-xs text-[#CBD5E1]">
              <span>Hue</span><span className="font-mono tabular-nums">{hsl.h}°</span>
            </label>
            <input id="cp-h" type="range" min="0" max="360" value={hsl.h} onChange={(e) => setFromHsl(Number(e.target.value), hsl.s, hsl.l)} className="w-full accent-[#8B5CF6]" />
          </div>
          <div>
            <label htmlFor="cp-s" className="mb-1 flex justify-between text-xs text-[#CBD5E1]">
              <span>Saturation</span><span className="font-mono tabular-nums">{hsl.s}%</span>
            </label>
            <input id="cp-s" type="range" min="0" max="100" value={hsl.s} onChange={(e) => setFromHsl(hsl.h, Number(e.target.value), hsl.l)} className="w-full accent-[#8B5CF6]" />
          </div>
          <div>
            <label htmlFor="cp-l" className="mb-1 flex justify-between text-xs text-[#CBD5E1]">
              <span>Lightness</span><span className="font-mono tabular-nums">{hsl.l}%</span>
            </label>
            <input id="cp-l" type="range" min="0" max="100" value={hsl.l} onChange={(e) => setFromHsl(hsl.h, hsl.s, Number(e.target.value))} className="w-full accent-[#8B5CF6]" />
          </div>
        </div>

        <div className="space-y-2">
          {([
            ['HEX', hex.toUpperCase()],
            ['RGB', rgbStr],
            ['HSL', hslStr],
            ['CSS', cssVar],
          ] as const).map(([label, val]) => (
            <div key={label} className="flex items-center justify-between gap-2 rounded-lg border border-white/[0.08] bg-[#12131A] px-3.5 py-2.5">
              <div>
                <p className="text-[11px] text-[#94A3B8]">{label}</p>
                <p className="font-mono text-xs text-[#F8FAFC]">{val}</p>
              </div>
              <CopyButton value={val} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
