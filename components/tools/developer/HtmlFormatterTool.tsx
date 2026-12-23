'use client';

import { useState } from 'react';
import { Download, Loader2, RotateCcw } from 'lucide-react';
import { CopyButton } from '@/components/common/CopyButton';
import { downloadText } from '@/lib/utils/file';
import { useApp } from '@/components/providers/AppProvider';

export default function HtmlFormatterTool() {
  const { t, toast } = useApp();
  const [input, setInput] = useState('<div class="card"><h1>Hello</h1><p>Welcome to <strong>OurTools</strong>.</p></div>');
  const [output, setOutput] = useState('');
  const [tabWidth, setTabWidth] = useState(2);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const formatHtml = async () => {
    setProcessing(true);
    setError(null);
    try {
      const prettier = await import('prettier/standalone');
      const htmlPlugin = await import('prettier/plugins/html');
      const formatted = await prettier.format(input, {
        parser: 'html',
        plugins: [htmlPlugin.default ?? htmlPlugin],
        tabWidth,
      });
      setOutput(formatted);
      toast('HTML formatted.', 'success');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to format HTML.');
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button type="button" onClick={formatHtml} disabled={processing || !input.trim()} className="ot-btn-primary inline-flex items-center gap-2">
          {processing && <Loader2 className="h-4 w-4 animate-spin" />}
          <span>{processing ? t.tool.processing : 'Format HTML'}</span>
        </button>
        <div className="flex items-center gap-2 text-xs text-[#CBD5E1]">
          <label htmlFor="html-tab">Indent:</label>
          <select id="html-tab" value={tabWidth} onChange={(e) => setTabWidth(Number(e.target.value))} className="ot-input py-1.5 text-xs">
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
          <label htmlFor="html-in" className="mb-1.5 block text-xs font-medium text-[#CBD5E1]">{t.tool.input}</label>
          <textarea id="html-in" value={input} onChange={(e) => setInput(e.target.value)} rows={12} className="ot-input w-full font-mono text-xs" spellCheck={false} />
        </div>
        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <label htmlFor="html-out" className="text-xs font-medium text-[#CBD5E1]">{t.tool.output}</label>
            <div className="flex gap-2">
              <CopyButton value={output} disabled={!output} />
              <button type="button" disabled={!output} onClick={() => downloadText(output, 'formatted.html', 'text/html')} className="ot-btn-secondary inline-flex items-center gap-1.5 text-xs">
                <Download className="h-3.5 w-3.5" />
              </button>
              <button type="button" onClick={() => { setInput(''); setOutput(''); setError(null); }} className="ot-btn-secondary inline-flex items-center gap-1.5 text-xs">
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
          <textarea id="html-out" readOnly value={output} rows={12} className="ot-input w-full font-mono text-xs" spellCheck={false} />
        </div>
      </div>
    </div>
  );
}
