'use client';

import { useMemo, useState } from 'react';
import { CopyButton } from '@/components/common/CopyButton';

const MODIFIERS = ['tips', 'daily', 'guide', 'community', 'life', 'style', 'ideas', 'cambodia', '2026', 'creator', 'pro', 'learn'];

export default function HashtagGeneratorTool() {
  const [keywords, setKeywords] = useState('coffee, phnom penh, cafe');
  const [maxTags, setMaxTags] = useState(15);

  const tags = useMemo(() => {
    const raw = keywords
      .split(/[,\n]+/)
      .map((k) => k.trim().toLowerCase().replace(/[^a-z0-9\u1780-\u17FF\s]/g, ''))
      .filter(Boolean);
    if (raw.length === 0) return [];

    const set = new Set<string>();
    for (const kw of raw) {
      const compact = kw.replace(/\s+/g, '');
      if (compact) set.add(`#${compact}`);
      const camel = kw.split(/\s+/).map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join('');
      if (camel && camel.toLowerCase() !== compact) set.add(`#${camel}`);
    }
    if (raw.length >= 2) {
      const first = raw[0].replace(/\s+/g, '');
      const second = raw[1].replace(/\s+/g, '');
      if (first && second) set.add(`#${first}${second}`);
    }
    for (const mod of MODIFIERS) {
      for (const kw of raw) {
        if (set.size >= maxTags) break;
        const base = kw.replace(/\s+/g, '');
        if (base && !base.includes(mod)) {
          set.add(`#${base}${mod}`);
        }
      }
      if (set.size >= maxTags) break;
    }
    return Array.from(set).slice(0, maxTags);
  }, [keywords, maxTags]);

  const joined = tags.join(' ');

  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-4">
        <div className="sm:col-span-3">
          <label htmlFor="ht-kw" className="mb-1.5 block text-xs text-[#CBD5E1]">Keywords (comma-separated)</label>
          <input id="ht-kw" value={keywords} onChange={(e) => setKeywords(e.target.value)} placeholder="e.g. travel, siem reap, photography" className="ot-input w-full" />
        </div>
        <div>
          <label htmlFor="ht-max" className="mb-1.5 block text-xs text-[#CBD5E1]">Max hashtags</label>
          <input id="ht-max" type="number" min="3" max="30" value={maxTags} onChange={(e) => setMaxTags(Math.max(3, Math.min(30, Number(e.target.value) || 15)))} className="ot-input w-full font-mono tabular-nums" />
        </div>
      </div>

      <div className="rounded-xl border border-white/[0.08] bg-[#12131A] p-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-medium text-[#94A3B8] tabular-nums">
            Rule-based suggestions ({tags.length})
          </span>
          <CopyButton value={joined} disabled={tags.length === 0} />
        </div>
        <p className="font-mono text-sm leading-8 text-[#38BDF8] break-words">
          {joined || 'Enter keywords above to generate hashtag sets.'}
        </p>
      </div>
    </div>
  );
}
