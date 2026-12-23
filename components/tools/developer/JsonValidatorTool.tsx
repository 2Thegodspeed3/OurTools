'use client';

import { useState } from 'react';
import { CheckCircle2, RotateCcw, XCircle } from 'lucide-react';
import { useApp } from '@/components/providers/AppProvider';

interface ValidationResult {
  valid: boolean;
  message: string;
  rootType?: string;
  keysCount?: number;
  bytes?: number;
}

function countKeys(value: unknown): number {
  if (Array.isArray(value)) return value.reduce((sum, item) => sum + countKeys(item), 0);
  if (value && typeof value === 'object') {
    const entries = Object.entries(value as Record<string, unknown>);
    return entries.length + entries.reduce((sum, [, v]) => sum + countKeys(v), 0);
  }
  return 0;
}

export default function JsonValidatorTool() {
  const { t } = useApp();
  const [input, setInput] = useState('{\n  "platform": "OurTools",\n  "free": true\n}');
  const [result, setResult] = useState<ValidationResult | null>(null);

  const validate = () => {
    if (!input.trim()) {
      setResult({ valid: false, message: 'Input is empty.' });
      return;
    }
    try {
      const parsed = JSON.parse(input);
      const rootType = Array.isArray(parsed) ? `Array (${parsed.length} items)` : parsed === null ? 'null' : typeof parsed;
      setResult({
        valid: true,
        message: 'Valid JSON syntax.',
        rootType,
        keysCount: countKeys(parsed),
        bytes: new TextEncoder().encode(input).length,
      });
    } catch (err) {
      setResult({
        valid: false,
        message: err instanceof Error ? err.message : 'Invalid JSON.',
      });
    }
  };

  return (
    <div className="space-y-5">
      <textarea
        value={input}
        onChange={(e) => setInput(e.target.value)}
        placeholder="Paste JSON to validate…"
        aria-label="JSON input to validate"
        rows={12}
        className="ot-input w-full font-mono text-xs"
        spellCheck={false}
      />

      <div className="flex flex-wrap gap-2.5">
        <button type="button" onClick={validate} className="ot-btn-primary">Validate JSON</button>
        <button type="button" onClick={() => { setInput(''); setResult(null); }} className="ot-btn-secondary inline-flex items-center gap-1.5">
          <RotateCcw className="h-4 w-4" />
          <span>{t.tool.reset}</span>
        </button>
      </div>

      {result && (
        <div
          className={`flex items-start gap-3 rounded-xl border p-4 text-sm ${
            result.valid
              ? 'border-emerald-500/30 bg-emerald-500/[0.08] text-emerald-200'
              : 'border-rose-500/30 bg-rose-500/[0.08] text-rose-200'
          }`}
        >
          {result.valid ? (
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400" />
          ) : (
            <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-400" />
          )}
          <div className="space-y-1">
            <p className="font-semibold">{result.message}</p>
            {result.valid && (
              <p className="font-mono text-xs text-[#CBD5E1] tabular-nums">
                Root: {result.rootType} · Keys: {result.keysCount} · Size: {result.bytes} bytes
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
