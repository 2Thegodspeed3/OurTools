'use client';

import { useMemo, useState } from 'react';
import { CopyButton } from '@/components/common/CopyButton';

export default function BioGeneratorTool() {
  const [name, setName] = useState('Sokha');
  const [role, setRole] = useState('Digital Designer');
  const [location, setLocation] = useState('Phnom Penh');
  const [focus, setFocus] = useState('brand identity & web interfaces');
  const [cta, setCta] = useState('DM for collaborations');
  const [style, setStyle] = useState<'minimal' | 'creator' | 'business'>('minimal');

  const templates = useMemo(() => {
    const n = name.trim() || 'Your Name';
    const r = role.trim() || 'Creator';
    const loc = location.trim() || 'Worldwide';
    const f = focus.trim() || 'great work';
    const action = cta.trim() || 'Get in touch';

    if (style === 'creator') {
      return [
        `${n} — ${r}\nSharing ${f} from ${loc}.\n${action}`,
        `Creating around ${f}.\nBased in ${loc} | ${r}\n${action}`,
        `${r} documenting ${f}.\nFollow for weekly practical posts.\n${action}`,
      ];
    }
    if (style === 'business') {
      return [
        `${n} | ${r} based in ${loc}\nSpecializing in ${f}.\n${action}`,
        `Helping clients with ${f}.\n${r} · ${loc}\n${action}`,
        `${n} — Trusted ${r}\nFocused on ${f}\n${action}`,
      ];
    }
    return [
      `${n}. ${r} in ${loc}. ${f}.`,
      `${r} · ${loc}\nFocused on ${f}\n${action}`,
      `${n} — ${f} (${loc})\n${action}`,
    ];
  }, [name, role, location, focus, cta, style]);

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div>
          <label htmlFor="bio-name" className="mb-1 block text-xs text-[#CBD5E1]">Name / Handle</label>
          <input id="bio-name" value={name} onChange={(e) => setName(e.target.value)} className="ot-input w-full" />
        </div>
        <div>
          <label htmlFor="bio-role" className="mb-1 block text-xs text-[#CBD5E1]">Role</label>
          <input id="bio-role" value={role} onChange={(e) => setRole(e.target.value)} className="ot-input w-full" />
        </div>
        <div>
          <label htmlFor="bio-loc" className="mb-1 block text-xs text-[#CBD5E1]">Location</label>
          <input id="bio-loc" value={location} onChange={(e) => setLocation(e.target.value)} className="ot-input w-full" />
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="bio-focus" className="mb-1 block text-xs text-[#CBD5E1]">Focus / Specialty</label>
          <input id="bio-focus" value={focus} onChange={(e) => setFocus(e.target.value)} className="ot-input w-full" />
        </div>
        <div>
          <label htmlFor="bio-cta" className="mb-1 block text-xs text-[#CBD5E1]">Call to action</label>
          <input id="bio-cta" value={cta} onChange={(e) => setCta(e.target.value)} className="ot-input w-full" />
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {(['minimal', 'creator', 'business'] as const).map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => setStyle(s)}
            className={`rounded-lg border px-3.5 py-1.5 text-xs font-medium capitalize ${
              style === s ? 'border-[#8B5CF6] bg-[#8B5CF6]/20 text-[#F8FAFC]' : 'border-white/[0.08] bg-[#12131A] text-[#94A3B8]'
            }`}
          >
            {s}
          </button>
        ))}
      </div>

      <div className="space-y-3">
        {templates.map((tpl, idx) => (
          <div key={idx} className="flex flex-col justify-between gap-3 rounded-xl border border-white/[0.08] bg-[#12131A] p-4 sm:flex-row sm:items-start">
            <div className="flex-1">
              <p className="whitespace-pre-line text-sm leading-relaxed text-[#F8FAFC]">{tpl}</p>
              <p className="mt-2 font-mono text-[11px] text-[#94A3B8] tabular-nums">{tpl.length} characters</p>
            </div>
            <CopyButton value={tpl} />
          </div>
        ))}
      </div>
    </div>
  );
}
