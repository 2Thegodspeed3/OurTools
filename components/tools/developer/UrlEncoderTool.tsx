'use client';

import { useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { CopyButton } from '@/components/common/CopyButton';
import { useApp } from '@/components/providers/AppProvider';

export default function UrlEncoderTool() {
  const { t } = useApp();
  const [input, setInput] = useState('https://toolioproject.vercel.app/tools?q=khmer unicode&lang=km');
  const [output, setOutput] = useState('');
  const [error, setError] = useState<string | null>(null);

  const run = (mode: 'encComponent' | 'decComponent' | 'encUri' | 'decUri') => {
    setError(null);
    try {
      if (mode === 'encComponent') setOutput(encodeURIComponent(input));
      else if (mode === 'decComponent') setOutput(decodeURIComponent(input));
      else if (mode === 'encUri') setOutput(encodeURI(input));
      else setOutput(decodeURI(input));
    } catch {
      setError('Malformed URL encoding sequence.');
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={() => run('encComponent')} className="ot-btn-primary text-xs">Encode Component</button>
        <button type="button" onClick={() => run('decComponent')} className="ot-btn-secondary text-xs">Decode Component</button>
        <button type="button" onClick={() => run('encUri')} className="ot-btn-secondary text-xs">Encode Full URI</button>
        <button type="button" onClick={() => run('decUri')} className="ot-btn-secondary text-xs">Decode Full URI</button>
      </div>

      {error && (
        <p role="alert" className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-4 py-2.5 text-xs text-rose-300">
          {error}
        </p>
      )}

      <div className="grid gap-4 lg:grid-cols-2">
        <div>
          <label htmlFor="url-in" className="mb-1.5 block text-xs font-medium text-[#E5E7F2]">{t.tool.input}</label>
          <textarea id="url-in" value={input} onChange={(e) => setInput(e.target.value)} rows={7} className="ot-input w-full font-mono text-xs" />
        </div>
        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <label htmlFor="url-out" className="text-xs font-medium text-[#E5E7F2]">{t.tool.output}</label>
            <div className="flex gap-2">
              <CopyButton value={output} disabled={!output} />
              <button type="button" onClick={() => { setInput(''); setOutput(''); setError(null); }} className="ot-btn-secondary inline-flex items-center gap-1.5 text-xs">
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
          <textarea id="url-out" readOnly value={output} rows={7} className="ot-input w-full font-mono text-xs break-all" />
        </div>
      </div>
    </div>
  );
}
