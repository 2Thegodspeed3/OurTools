'use client';

import { useState } from 'react';
import { Download, RotateCcw } from 'lucide-react';
import { CopyButton } from '@/components/common/CopyButton';
import { downloadText } from '@/lib/utils/file';
import { minifyCss } from '@/lib/utils/text-math';
import { useApp } from '@/components/providers/AppProvider';

export default function CssMinifierTool() {
  const { t, toast } = useApp();
  const [input, setInput] = useState(`/* Card component */\n.card {\n  background-color: #111018;\n  padding: 20px;\n  border-radius: 12px;\n}\n`);
  const [output, setOutput] = useState('');

  const handleMinify = () => {
    setOutput(minifyCss(input));
    toast('CSS minified.', 'success');
  };

  const origBytes = new TextEncoder().encode(input).length;
  const outBytes = new TextEncoder().encode(output).length;
  const savedPct = output && origBytes > 0 ? Math.round(((origBytes - outBytes) / origBytes) * 100) : 0;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button type="button" onClick={handleMinify} disabled={!input.trim()} className="ot-btn-primary">
          Minify CSS
        </button>
        {output && (
          <p className="font-mono text-xs text-emerald-300 tabular-nums">
            {origBytes} B → {outBytes} B ({savedPct}% smaller)
          </p>
        )}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div>
          <label htmlFor="css-in" className="mb-1.5 block text-xs font-medium text-[#E5E7F2]">{t.tool.input}</label>
          <textarea id="css-in" value={input} onChange={(e) => setInput(e.target.value)} rows={11} className="ot-input w-full font-mono text-xs" spellCheck={false} />
        </div>
        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <label htmlFor="css-out" className="text-xs font-medium text-[#E5E7F2]">{t.tool.output}</label>
            <div className="flex gap-2">
              <CopyButton value={output} disabled={!output} />
              <button type="button" disabled={!output} onClick={() => downloadText(output, 'styles.min.css', 'text/css')} className="ot-btn-secondary inline-flex items-center gap-1.5 text-xs">
                <Download className="h-3.5 w-3.5" />
              </button>
              <button type="button" onClick={() => { setInput(''); setOutput(''); }} className="ot-btn-secondary inline-flex items-center gap-1.5 text-xs">
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
          <textarea id="css-out" readOnly value={output} rows={11} className="ot-input w-full font-mono text-xs" spellCheck={false} />
        </div>
      </div>
    </div>
  );
}
