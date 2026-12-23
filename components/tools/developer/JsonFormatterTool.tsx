'use client';

import { useState } from 'react';
import { Download, RotateCcw } from 'lucide-react';
import { CopyButton } from '@/components/common/CopyButton';
import { downloadText } from '@/lib/utils/file';
import { useApp } from '@/components/providers/AppProvider';

function sortKeysDeep(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(sortKeysDeep);
  if (value && typeof value === 'object') {
    return Object.fromEntries(
      Object.keys(value as Record<string, unknown>)
        .sort()
        .map((k) => [k, sortKeysDeep((value as Record<string, unknown>)[k])])
    );
  }
  return value;
}

export default function JsonFormatterTool() {
  const { t, toast } = useApp();
  const [input, setInput] = useState('{"name":"OurTools","tools":60,"languages":["en","km"],"free":true}');
  const [output, setOutput] = useState('');
  const [indent, setIndent] = useState<number>(2);
  const [error, setError] = useState<string | null>(null);

  const run = (mode: 'format' | 'minify' | 'sort') => {
    setError(null);
    try {
      const parsed = JSON.parse(input);
      const data = mode === 'sort' ? sortKeysDeep(parsed) : parsed;
      const result = mode === 'minify' ? JSON.stringify(data) : JSON.stringify(data, null, indent);
      setOutput(result);
      toast('JSON processed.', 'success');
    } catch (err) {
      setOutput('');
      setError(err instanceof Error ? err.message : 'Invalid JSON.');
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => run('format')} className="ot-btn-primary">Format</button>
          <button type="button" onClick={() => run('minify')} className="ot-btn-secondary">Minify</button>
          <button type="button" onClick={() => run('sort')} className="ot-btn-secondary">Sort Keys</button>
        </div>
        <div className="flex items-center gap-2 text-xs text-[#CBD5E1]">
          <label htmlFor="json-indent">Indent:</label>
          <select id="json-indent" value={indent} onChange={(e) => setIndent(Number(e.target.value))} className="ot-input py-1.5 text-xs">
            <option value={2}>2 spaces</option>
            <option value={4}>4 spaces</option>
          </select>
        </div>
      </div>

      {error && (
        <p role="alert" className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-4 py-2.5 font-mono text-xs text-rose-300">
          {error}
        </p>
      )}

      <div className="grid gap-4 lg:grid-cols-2">
        <div>
          <label htmlFor="json-in" className="mb-1.5 block text-xs font-medium text-[#CBD5E1]">{t.tool.input}</label>
          <textarea id="json-in" value={input} onChange={(e) => setInput(e.target.value)} rows={12} className="ot-input w-full font-mono text-xs" spellCheck={false} />
        </div>
        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <label htmlFor="json-out" className="text-xs font-medium text-[#CBD5E1]">{t.tool.output}</label>
            <div className="flex gap-2">
              <CopyButton value={output} disabled={!output} />
              <button type="button" disabled={!output} onClick={() => downloadText(output, 'formatted.json', 'application/json')} className="ot-btn-secondary inline-flex items-center gap-1.5 text-xs">
                <Download className="h-3.5 w-3.5" />
                <span>{t.tool.download}</span>
              </button>
              <button type="button" onClick={() => { setInput(''); setOutput(''); setError(null); }} className="ot-btn-secondary inline-flex items-center gap-1.5 text-xs">
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
          <textarea id="json-out" readOnly value={output} placeholder="Formatted JSON output…" rows={12} className="ot-input w-full font-mono text-xs" spellCheck={false} />
        </div>
      </div>
    </div>
  );
}
