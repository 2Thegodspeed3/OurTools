'use client';

import { useCallback, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { CopyButton } from '@/components/common/CopyButton';
import { evaluatePasswordStrength } from '@/lib/utils/text-math';

function createSecurePassword(length: number, upper: boolean, lower: boolean, num: boolean, sym: boolean): string {
  let pool = '';
  if (lower) pool += 'abcdefghijklmnopqrstuvwxyz';
  if (upper) pool += 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  if (num) pool += '0123456789';
  if (sym) pool += '!@#$%^&*()-_=+[]{}|;:,.<>?';
  if (!pool) pool = 'abcdefghijklmnopqrstuvwxyz';

  const values = new Uint32Array(length);
  crypto.getRandomValues(values);
  let out = '';
  for (let i = 0; i < length; i += 1) {
    out += pool[values[i] % pool.length];
  }
  return out;
}

export default function PasswordGeneratorTool() {
  const [length, setLength] = useState(18);
  const [upper, setUpper] = useState(true);
  const [lower, setLower] = useState(true);
  const [num, setNum] = useState(true);
  const [sym, setSym] = useState(true);
  const [password, setPassword] = useState(() =>
    typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function'
      ? createSecurePassword(18, true, true, true, true)
      : ''
  );

  const generate = useCallback(
    (nextLen = length, nextUpper = upper, nextLower = lower, nextNum = num, nextSym = sym) => {
      if (typeof crypto === 'undefined' || !crypto.getRandomValues) return;
      setPassword(createSecurePassword(nextLen, nextUpper, nextLower, nextNum, nextSym));
    },
    [length, upper, lower, num, sym]
  );

  const strength = evaluatePasswordStrength(password);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 rounded-xl border border-white/[0.1] bg-[#12131A] p-4 sm:flex-row sm:items-center">
        <input
          type="text"
          readOnly
          value={password}
          aria-label="Generated secure password"
          className="flex-1 bg-transparent font-mono text-lg text-[#F8FAFC] focus:outline-none break-all"
        />
        <div className="flex shrink-0 gap-2">
          <CopyButton value={password} />
          <button type="button" onClick={() => generate()} aria-label="Regenerate password" className="ot-btn-primary inline-flex items-center gap-1.5">
            <RefreshCw className="h-4 w-4" />
            <span>Generate</span>
          </button>
        </div>
      </div>

      <div className="space-y-2">
        <div className="flex justify-between text-xs">
          <span className="text-[#94A3B8]">Estimated strength ({strength.entropyBits} bits entropy)</span>
          <span className="font-semibold capitalize text-[#38BDF8]">{strength.level}</span>
        </div>
        <div className="h-2 w-full overflow-hidden rounded-full bg-white/[0.06]">
          <div
            className={`h-full transition-all ${
              strength.level === 'strong'
                ? 'bg-emerald-400'
                : strength.level === 'good'
                  ? 'bg-[#38BDF8]'
                  : strength.level === 'fair'
                    ? 'bg-amber-400'
                    : 'bg-rose-400'
            }`}
            style={{ width: `${strength.score}%` }}
          />
        </div>
      </div>

      <div className="space-y-4 rounded-xl border border-white/[0.08] bg-[#12131A] p-5">
        <div>
          <label htmlFor="pw-len" className="mb-1.5 flex justify-between text-xs text-[#CBD5E1]">
            <span>Password length</span>
            <span className="font-mono font-semibold text-[#F8FAFC] tabular-nums">{length}</span>
          </label>
          <input id="pw-len" type="range" min="8" max="64" value={length} onChange={(e) => { const n = Number(e.target.value); setLength(n); generate(n, upper, lower, num, sym); }} className="w-full accent-[#8B5CF6]" />
        </div>

        <div className="flex flex-wrap gap-x-6 gap-y-3 text-sm text-[#CBD5E1]">
          <label className="inline-flex cursor-pointer items-center gap-2">
            <input type="checkbox" checked={upper} onChange={(e) => { const v = e.target.checked; setUpper(v); generate(length, v, lower, num, sym); }} className="h-4 w-4 accent-[#8B5CF6]" />
            <span>Uppercase (A–Z)</span>
          </label>
          <label className="inline-flex cursor-pointer items-center gap-2">
            <input type="checkbox" checked={lower} onChange={(e) => { const v = e.target.checked; setLower(v); generate(length, upper, v, num, sym); }} className="h-4 w-4 accent-[#8B5CF6]" />
            <span>Lowercase (a–z)</span>
          </label>
          <label className="inline-flex cursor-pointer items-center gap-2">
            <input type="checkbox" checked={num} onChange={(e) => { const v = e.target.checked; setNum(v); generate(length, upper, lower, v, sym); }} className="h-4 w-4 accent-[#8B5CF6]" />
            <span>Numbers (0–9)</span>
          </label>
          <label className="inline-flex cursor-pointer items-center gap-2">
            <input type="checkbox" checked={sym} onChange={(e) => { const v = e.target.checked; setSym(v); generate(length, upper, lower, num, v); }} className="h-4 w-4 accent-[#8B5CF6]" />
            <span>Symbols (!@#$…)</span>
          </label>
        </div>
      </div>
    </div>
  );
}
