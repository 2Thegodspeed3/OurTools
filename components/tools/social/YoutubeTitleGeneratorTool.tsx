'use client';

import { useMemo, useState } from 'react';
import { CopyButton } from '@/components/common/CopyButton';

export default function YoutubeTitleGeneratorTool() {
  const [topic, setTopic] = useState('video editing');
  const [audience, setAudience] = useState('beginners');
  const [outcome, setOutcome] = useState('faster workflow');

  const titles = useMemo(() => {
    const t = topic.trim() || 'your topic';
    const a = audience.trim() || 'creators';
    const o = outcome.trim() || 'better results';
    return [
      `How to Learn ${t} for ${a} (${o})`,
      `7 Practical ${t} Tips for ${a} in 2026`,
      `I Tried ${t} for 30 Days — Here Is What Changed`,
      `${t} Explained Simply: Complete Guide for ${a}`,
      `Stop Making These ${t} Mistakes (Get ${o})`,
      `The Honest Beginner Setup for ${t}`,
    ];
  }, [topic, audience, outcome]);

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label htmlFor="yt-topic" className="mb-1 block text-xs text-[#CBD5E1]">Video topic</label>
          <input id="yt-topic" value={topic} onChange={(e) => setTopic(e.target.value)} className="ot-input w-full" />
        </div>
        <div>
          <label htmlFor="yt-aud" className="mb-1 block text-xs text-[#CBD5E1]">Audience</label>
          <input id="yt-aud" value={audience} onChange={(e) => setAudience(e.target.value)} className="ot-input w-full" />
        </div>
        <div>
          <label htmlFor="yt-out" className="mb-1 block text-xs text-[#CBD5E1]">Key outcome</label>
          <input id="yt-out" value={outcome} onChange={(e) => setOutcome(e.target.value)} className="ot-input w-full" />
        </div>
      </div>

      <div className="space-y-2.5">
        {titles.map((title) => (
          <div key={title} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/[0.08] bg-[#12131A] px-4 py-3.5">
            <div>
              <p className="text-sm font-medium text-[#F8FAFC]">{title}</p>
              <p className={`mt-0.5 font-mono text-[11px] tabular-nums ${title.length > 70 ? 'text-amber-400' : 'text-[#94A3B8]'}`}>
                {title.length} / 100 chars {title.length <= 60 ? '· Optimal mobile display' : ''}
              </p>
            </div>
            <CopyButton value={title} />
          </div>
        ))}
      </div>
    </div>
  );
}
