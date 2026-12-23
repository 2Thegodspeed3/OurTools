'use client';

import { useMemo, useState } from 'react';
import { CopyButton } from '@/components/common/CopyButton';
import { hexToRgb, hslToRgb, rgbToHex, rgbToHsl } from '@/lib/utils/text-math';

type Harmony = 'analogous' | 'complementary' | 'triadic' | 'monochromatic';

export default function ColorPaletteGeneratorTool() {
  const [baseHex, setBaseHex] = useState('#8B5CF6');
  const [harmony, setHarmony] = useState<Harmony>('analogous');

  const palette = useMemo(() => {
    const rgb = hexToRgb(baseHex) ?? { r: 139, g: 92, b: 246 };
    const hsl = rgbToHsl(rgb.r, rgb.g, rgb.b);
    const make = (h: number, s: number, l: number) => {
      const c = hslToRgb(h, Math.max(8, Math.min(96, s)), Math.max(12, Math.min(92, l)));
      return rgbToHex(c.r, c.g, c.b);
    };

    switch (harmony) {
      case 'complementary':
        return [
          make(hsl.h, hsl.s, hsl.l - 18),
          make(hsl.h, hsl.s, hsl.l),
          make(hsl.h, hsl.s - 15, hsl.l + 18),
          make(hsl.h + 180, hsl.s, hsl.l),
          make(hsl.h + 180, hsl.s, hsl.l + 16),
        ];
      case 'triadic':
        return [
          make(hsl.h, hsl.s, hsl.l),
          make(hsl.h + 120, hsl.s, hsl.l),
          make(hsl.h + 240, hsl.s, hsl.l),
          make(hsl.h + 120, hsl.s - 12, hsl.l + 16),
          make(hsl.h + 240, hsl.s - 12, hsl.l - 16),
        ];
      case 'monochromatic':
        return [
          make(hsl.h, hsl.s, 18),
          make(hsl.h, hsl.s, 34),
          make(hsl.h, hsl.s, 52),
          make(hsl.h, hsl.s, 68),
          make(hsl.h, hsl.s, 84),
        ];
      default:
        return [
          make(hsl.h - 40, hsl.s, hsl.l),
          make(hsl.h - 20, hsl.s, hsl.l),
          make(hsl.h, hsl.s, hsl.l),
          make(hsl.h + 20, hsl.s, hsl.l),
          make(hsl.h + 40, hsl.s, hsl.l),
        ];
    }
  }, [baseHex, harmony]);

  const cssVars = palette.map((c, i) => `--palette-${i + 1}: ${c};`).join('\n');

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-4 rounded-xl border border-white/[0.08] bg-[#12131A] p-4">
        <div className="flex items-center gap-2.5">
          <input type="color" value={baseHex} onChange={(e) => setBaseHex(e.target.value.toUpperCase())} aria-label="Base palette color" className="h-10 w-12 cursor-pointer rounded border border-white/10 bg-[#191A23] p-0.5" />
          <input type="text" value={baseHex} onChange={(e) => setBaseHex(e.target.value)} aria-label="Base HEX code" className="ot-input w-28 font-mono text-xs uppercase" />
        </div>

        <div className="flex flex-wrap gap-2">
          {(['analogous', 'complementary', 'triadic', 'monochromatic'] as const).map((h) => (
            <button
              key={h}
              type="button"
              onClick={() => setHarmony(h)}
              className={`rounded-lg border px-3 py-1.5 text-xs font-medium capitalize transition-colors ${
                harmony === h
                  ? 'border-[#8B5CF6] bg-[#8B5CF6]/20 text-[#F8FAFC]'
                  : 'border-white/[0.08] bg-[#191A23] text-[#94A3B8] hover:text-[#F8FAFC]'
              }`}
            >
              {h}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-5">
        {palette.map((color, idx) => (
          <div key={`${color}-${idx}`} className="overflow-hidden rounded-xl border border-white/[0.08] bg-[#12131A]">
            <div className="h-28 w-full" style={{ backgroundColor: color }} />
            <div className="flex items-center justify-between gap-2 p-3">
              <span className="font-mono text-xs text-[#F8FAFC]">{color}</span>
              <CopyButton value={color} label="Copy" className="px-2 py-1 text-[11px]" />
            </div>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="text-xs text-[#94A3B8]">Export as CSS custom properties</span>
        <CopyButton value={cssVars} label="Copy CSS variables" />
      </div>
    </div>
  );
}
