'use client';

import { useMemo, useState } from 'react';
import { CheckCircle2, Eye, EyeOff, ShieldCheck, XCircle } from 'lucide-react';
import { evaluatePasswordStrength } from '@/lib/utils/text-math';

export default function PasswordStrengthCheckerTool() {
  const [password, setPassword] = useState('');
  const [visible, setVisible] = useState(false);

  const info = useMemo(() => evaluatePasswordStrength(password), [password]);

  const checks: Array<[string, boolean]> = [
    ['At least 12 characters', info.hasMinLength],
    ['Lowercase letter (a–z)', info.hasLower],
    ['Uppercase letter (A–Z)', info.hasUpper],
    ['Number (0–9)', info.hasNumber],
    ['Special symbol (!@#$…)', info.hasSymbol],
    ['No common pattern / repeated chars', Boolean(password) && !info.isCommonPattern],
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-start gap-2.5 rounded-xl border border-white/[0.08] bg-[#12131A] p-3.5 text-xs text-[#94A3B8]">
        <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
        <p>Passwords are analyzed strictly inside your browser&apos;s memory. Nothing is saved, logged, or transmitted anywhere.</p>
      </div>

      <div className="relative">
        <input
          type={visible ? 'text' : 'password'}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Enter a password to evaluate…"
          aria-label="Password to test"
          autoComplete="off"
          className="ot-input h-12 w-full pr-12 font-mono text-base"
        />
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          aria-label={visible ? 'Hide password' : 'Show password'}
          className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1.5 text-[#94A3B8] hover:text-[#F8FAFC]"
        >
          {visible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
        </button>
      </div>

      <div className="space-y-2 rounded-xl border border-white/[0.08] bg-[#12131A] p-5">
        <div className="flex items-baseline justify-between">
          <span className="text-xs text-[#94A3B8]">
            Rating: <strong className="ml-1 capitalize text-[#F8FAFC]">{info.level}</strong>
          </span>
          <span className="font-mono text-xs text-[#38BDF8] tabular-nums">
            {info.entropyBits} bits · {password.length} chars
          </span>
        </div>
        <div className="h-2.5 w-full overflow-hidden rounded-full bg-white/[0.06]">
          <div
            className={`h-full transition-all ${
              info.level === 'strong'
                ? 'bg-emerald-400'
                : info.level === 'good'
                  ? 'bg-[#38BDF8]'
                  : info.level === 'fair'
                    ? 'bg-amber-400'
                    : info.level === 'weak'
                      ? 'bg-rose-400'
                      : 'bg-transparent'
            }`}
            style={{ width: `${info.score}%` }}
          />
        </div>
      </div>

      <div className="grid gap-2.5 sm:grid-cols-2">
        {checks.map(([label, ok]) => (
          <div key={label} className="flex items-center gap-2.5 rounded-lg border border-white/[0.08] bg-[#12131A] px-3.5 py-2.5 text-xs text-[#CBD5E1]">
            {ok ? (
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
            ) : (
              <XCircle className="h-4 w-4 shrink-0 text-[#64748B]" />
            )}
            <span>{label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
