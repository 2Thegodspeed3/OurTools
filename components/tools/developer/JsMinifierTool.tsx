'use client';

import { useState } from 'react';
import { Download, Loader2, RotateCcw } from 'lucide-react';
import { CopyButton } from '@/components/common/CopyButton';
import { downloadText } from '@/lib/utils/file';
import { useApp } from '@/components/providers/AppProvider';

export default function JsMinifierTool() {
  const { t, toast } = useApp();
  const [input, setInput] = useState(`// Calculate discount price\nfunction calculateTotal(price, discountPercent) {\n  const discountAmount = price * (discountPercent / 100);\n  return price - discountAmount;\n}\nconsole.log(calculateTotal(120, 15));`);
  const [output, setOutput] = useState('');
  const [mangle, setMangle] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleMinify = async () => {
    setProcessing(true);
    setError(null);
    setOutput('');
    try {
      const terser = await import('terser');
      const result = await terser.minify(input, {
        compress: true,
        mangle,
      });
      if (!result.code && result.code !== '') {
        throw new Error('Minification returned empty output.');
      }
      setOutput(result.code);
      toast('JavaScript minified safely.', 'success');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Syntax error while minifying JavaScript.');
    } finally {
      setProcessing(false);
    }
  };

  const origBytes = new TextEncoder().encode(input).length;
  const outBytes = new TextEncoder().encode(output).length;
  const savedPct = output && origBytes > 0 ? Math.round(((origBytes - outBytes) / origBytes) * 100) : 0;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-4">
          <button type="button" onClick={handleMinify} disabled={processing || !input.trim()} className="ot-btn-primary inline-flex items-center gap-2">
            {processing && <Loader2 className="h-4 w-4 animate-spin" />}
            <span>{processing ? t.tool.processing : 'Minify JavaScript'}</span>
          </button>
          <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-[#E5E7F2]">
            <input type="checkbox" checked={mangle} onChange={(e) => setMangle(e.target.checked)} className="h-4 w-4 accent-[#8B5CF6]" />
            <span>Mangle variable names</span>
          </label>
        </div>
        {output && (
          <p className="font-mono text-xs text-emerald-300 tabular-nums">
            {origBytes} B → {outBytes} B ({savedPct}% smaller)
          </p>
        )}
      </div>

      {error && (
        <p role="alert" className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-4 py-2.5 font-mono text-xs text-rose-300">
          {error}
        </p>
      )}

      <div className="grid gap-4 lg:grid-cols-2">
        <div>
          <label htmlFor="js-in" className="mb-1.5 block text-xs font-medium text-[#E5E7F2]">{t.tool.input}</label>
          <textarea id="js-in" value={input} onChange={(e) => setInput(e.target.value)} rows={11} className="ot-input w-full font-mono text-xs" spellCheck={false} />
        </div>
        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <label htmlFor="js-out" className="text-xs font-medium text-[#E5E7F2]">{t.tool.output}</label>
            <div className="flex gap-2">
              <CopyButton value={output} disabled={!output} />
              <button type="button" disabled={!output} onClick={() => downloadText(output, 'script.min.js', 'application/javascript')} className="ot-btn-secondary inline-flex items-center gap-1.5 text-xs">
                <Download className="h-3.5 w-3.5" />
              </button>
              <button type="button" onClick={() => { setInput(''); setOutput(''); setError(null); }} className="ot-btn-secondary inline-flex items-center gap-1.5 text-xs">
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
          <textarea id="js-out" readOnly value={output} rows={11} className="ot-input w-full font-mono text-xs" spellCheck={false} />
        </div>
      </div>
    </div>
  );
}
