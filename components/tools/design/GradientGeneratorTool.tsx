'use client';

import { useState } from 'react';
import { CopyButton } from '@/components/common/CopyButton';

export default function GradientGeneratorTool() {
  const [type, setType] = useState<'linear' | 'radial'>('linear');
  const [angle, setAngle] = useState(135);
  const [colorA, setColorA] = useState('#8B5CF6');
  const [colorB, setColorB] = useState('#38BDF8');
  const [useThird, setUseThird] = useState(false);
  const [colorC, setColorC] = useState('#10B981');

  const stops = useThird ? `${colorA}, ${colorB}, ${colorC}` : `${colorA}, ${colorB}`;
  const value = type === 'linear' ? `linear-gradient(${angle}deg, ${stops})` : `radial-gradient(circle, ${stops})`;
  const css = `background: ${value};`;

  return (
    <div className="space-y-6">
      <div className="h-52 w-full rounded-xl border border-white/10" style={{ background: value }} />

      <div className="grid gap-4 rounded-xl border border-white/[0.08] bg-[#12131A] p-4 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <label htmlFor="grad-type" className="mb-1.5 block text-xs text-[#CBD5E1]">Type</label>
          <select id="grad-type" value={type} onChange={(e) => setType(e.target.value as 'linear' | 'radial')} className="ot-input w-full">
            <option value="linear">Linear</option>
            <option value="radial">Radial</option>
          </select>
        </div>

        {type === 'linear' && (
          <div>
            <label htmlFor="grad-angle" className="mb-1.5 block text-xs text-[#CBD5E1]">
              Angle: <span className="font-mono tabular-nums">{angle}°</span>
            </label>
            <input id="grad-angle" type="range" min="0" max="360" value={angle} onChange={(e) => setAngle(Number(e.target.value))} className="mt-2.5 w-full accent-[#8B5CF6]" />
          </div>
        )}

        <div>
          <label className="mb-1.5 block text-xs text-[#CBD5E1]">Start color</label>
          <div className="flex items-center gap-2">
            <input type="color" value={colorA} onChange={(e) => setColorA(e.target.value)} aria-label="Start color" className="h-10 w-12 cursor-pointer rounded border border-white/10 bg-[#191A23] p-0.5" />
            <input type="text" value={colorA} onChange={(e) => setColorA(e.target.value)} className="ot-input w-full font-mono text-xs uppercase" />
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-xs text-[#CBD5E1]">End color</label>
          <div className="flex items-center gap-2">
            <input type="color" value={colorB} onChange={(e) => setColorB(e.target.value)} aria-label="End color" className="h-10 w-12 cursor-pointer rounded border border-white/10 bg-[#191A23] p-0.5" />
            <input type="text" value={colorB} onChange={(e) => setColorB(e.target.value)} className="ot-input w-full font-mono text-xs uppercase" />
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-4">
        <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-[#CBD5E1]">
          <input type="checkbox" checked={useThird} onChange={(e) => setUseThird(e.target.checked)} className="h-4 w-4 accent-[#8B5CF6]" />
          <span>Add third color stop</span>
        </label>
        {useThird && (
          <div className="flex items-center gap-2">
            <input type="color" value={colorC} onChange={(e) => setColorC(e.target.value)} aria-label="Third color stop" className="h-9 w-11 rounded border border-white/10 bg-[#191A23] p-0.5" />
            <span className="font-mono text-xs text-[#CBD5E1] uppercase">{colorC}</span>
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/[0.08] bg-[#12131A] px-4 py-3">
        <code className="font-mono text-xs text-[#CBD5E1] break-all">{css}</code>
        <CopyButton value={css} />
      </div>
    </div>
  );
}
