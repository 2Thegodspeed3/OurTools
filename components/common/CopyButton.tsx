'use client';

import { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { useApp } from '@/components/providers/AppProvider';

interface CopyButtonProps {
  value: string;
  label?: string;
  className?: string;
  disabled?: boolean;
}

export function CopyButton({ value, label, className = '', disabled = false }: CopyButtonProps) {
  const { t, toast } = useApp();
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    if (!value || disabled) return;
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      toast(t.tool.copied, 'success');
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      try {
        const ta = document.createElement('textarea');
        ta.value = value;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
        setCopied(true);
        toast(t.tool.copied, 'success');
        window.setTimeout(() => setCopied(false), 1600);
      } catch {
        toast('Could not copy to clipboard.', 'error');
      }
    }
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      disabled={disabled || !value}
      className={`ot-btn-secondary inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 ${className}`}
    >
      {copied ? <Check className="h-4 w-4 text-emerald-400" /> : <Copy className="h-4 w-4" />}
      <span>{copied ? t.tool.copied : label ?? t.tool.copy}</span>
    </button>
  );
}
