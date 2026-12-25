'use client';

import { useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { CopyButton } from '@/components/common/CopyButton';
import { convertCase, type CaseMode } from '@/lib/utils/text-math';
import { useApp } from '@/components/providers/AppProvider';

const MODES: Array<[CaseMode, string]> = [
  ['upper', 'UPPERCASE'],
  ['lower', 'lowercase'],
  ['title', 'Title Case'],
  ['sentence', 'Sentence case'],
  ['camel', 'camelCase'],
  ['snake', 'snake_case'],
  ['kebab', 'kebab-case'],
  ['toggle', 'tOGGLE cASE'],
];

export default function CaseConverterTool() {
  const { t } = useApp();
  const [input, setInput] = useState('');
  const [output, setOutput] = useState('');

  const apply = (mode: CaseMode) => {
    setOutput(convertCase(input, mode));
  };

  return (
    <div className="space-y-5">
      <div>
        <label htmlFor="case-in" className="mb-1.5 block text-xs font-medium text-[#E5E7F2]">{t.tool.input}</label>
        <textarea
          id="case-in"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Type or paste text to convert…"
          rows={6}
          className="ot-input w-full"
        />
      </div>

      <div className="flex flex-wrap gap-2">
        {MODES.map(([mode, label]) => (
          <button key={mode} type="button" onClick={() => apply(mode)} disabled={!input} className="ot-btn-secondary text-xs">
            {label}
          </button>
        ))}
      </div>

      <div>
        <div className="mb-1.5 flex items-center justify-between">
          <label htmlFor="case-out" className="text-xs font-medium text-[#E5E7F2]">{t.tool.output}</label>
          <div className="flex gap-2">
            <CopyButton value={output} disabled={!output} />
            <button type="button" onClick={() => { setInput(''); setOutput(''); }} className="ot-btn-secondary inline-flex items-center gap-1.5">
              <RotateCcw className="h-4 w-4" />
              <span>{t.tool.reset}</span>
            </button>
          </div>
        </div>
        <textarea
          id="case-out"
          readOnly
          value={output}
          placeholder="Converted output appears here…"
          rows={6}
          className="ot-input w-full"
        />
      </div>
    </div>
  );
}
