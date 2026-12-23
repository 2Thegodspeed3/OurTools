'use client';

import { useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { CopyButton } from '@/components/common/CopyButton';
import { decodeBase64Unicode, encodeBase64Unicode } from '@/lib/utils/text-math';
import { useApp } from '@/components/providers/AppProvider';

export default function Base64Tool() {
  const { t } = useApp();
  const [input, setInput] = useState('Hello OurTools · សួស្តី!');
  const [output, setOutput] = useState('');
  const [error, setError] = useState<string | null>(null);

  const encode = () => {
    setError(null);
    try {
      setOutput(encodeBase64Unicode(input));
    } catch {
      setError('Failed to encode text.');
    }
  };

  const decode = () => {
    setError(null);
    try {
      setOutput(decodeBase64Unicode(input));
    } catch {
      setError('Invalid Base64 input or invalid UTF-8 sequence.');
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={encode} className="ot-btn-primary">Encode → Base64</button>
        <button type="button" onClick={decode} className="ot-btn-secondary">Decode Base64 → Text</button>
      </div>

      {error && (
        <p role="alert" className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-4 py-2.5 text-xs text-rose-300">
          {error}
        </p>
      )}

      <div className="grid gap-4 lg:grid-cols-2">
        <div>
          <label htmlFor="b64-in" className="mb-1.5 block text-xs font-medium text-[#CBD5E1]">{t.tool.input}</label>
          <textarea id="b64-in" value={input} onChange={(e) => setInput(e.target.value)} rows={8} className="ot-input w-full font-mono text-xs" />
        </div>
        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <label htmlFor="b64-out" className="text-xs font-medium text-[#CBD5E1]">{t.tool.output}</label>
            <div className="flex gap-2">
              <CopyButton value={output} disabled={!output} />
              <button type="button" onClick={() => { setInput(''); setOutput(''); setError(null); }} className="ot-btn-secondary inline-flex items-center gap-1.5 text-xs">
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
          <textarea id="b64-out" readOnly value={output} rows={8} className="ot-input w-full font-mono text-xs break-all" />
        </div>
      </div>
    </div>
  );
}
