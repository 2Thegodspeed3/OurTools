'use client';

import React, { useState } from 'react';
import { Loader2, SearchCode } from 'lucide-react';
import { CopyButton } from '@/components/common/CopyButton';
import { useApp } from '@/components/providers/AppProvider';
import { formatBytes } from '@/lib/utils/file';

interface InspectorData {
  ok: boolean;
  status: number;
  statusText: string;
  finalUrl: string;
  redirects: number;
  contentType: string;
  mediaKind: string;
  sizeBytes: number | null;
  filename: string;
  acceptRanges: string;
  corsOrigin: string | null;
  cacheControl: string | null;
  lastModified: string | null;
}

export default function MediaUrlInspectorTool() {
  const { locale } = useApp();
  const [url, setUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<InspectorData | null>(null);

  const handleInspect = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setData(null);
    if (!url.trim()) return;
    setLoading(true);
    try {
      const res = await fetch('/api/media/inspect', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: url.trim() }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Could not inspect URL.');
      setData(json as InspectorData);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Inspection failed.');
    } finally {
      setLoading(false);
    }
  };

  const rows: Array<[string, string]> = data
    ? [
        ['HTTP Status', `${data.status} ${data.statusText || ''}`.trim()],
        ['Final URL', data.finalUrl],
        ['Redirects followed', String(data.redirects)],
        ['MIME Content-Type', data.contentType],
        ['Detected Media Kind', data.mediaKind],
        ['File Size', data.sizeBytes !== null ? formatBytes(data.sizeBytes) : 'Unknown'],
        ['Filename', data.filename],
        ['Accept-Ranges', data.acceptRanges],
        ['CORS Header', data.corsOrigin || 'None (browser cross-origin fetch may be blocked)'],
        ['Cache-Control', data.cacheControl || '—'],
        ['Last-Modified', data.lastModified || '—'],
      ]
    : [];

  return (
    <div className="space-y-5">
      <form onSubmit={handleInspect} className="flex flex-col gap-3 sm:flex-row">
        <input
          type="url"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="https://example.com/file.mp4"
          required
          className="ot-input h-11 flex-1 text-sm"
        />
        <button type="submit" disabled={loading} className="ot-btn-primary inline-flex shrink-0 items-center justify-center gap-2">
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <SearchCode className="h-4 w-4" />}
          <span>{locale === 'km' ? 'ពិនិត្យ URL' : 'Inspect Headers'}</span>
        </button>
      </form>

      {error && <p className="text-sm text-rose-400">{error}</p>}

      {data && (
        <div className="rounded-xl border border-white/[0.08] bg-[#12131A] p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-semibold text-[#F8FAFC]">{locale === 'km' ? 'លទ្ធផលពិនិត្យ' : 'URL Inspection Report'}</h2>
            <CopyButton value={JSON.stringify(data, null, 2)} label={locale === 'km' ? 'ចម្លង JSON' : 'Copy JSON'} />
          </div>
          <dl className="divide-y divide-white/[0.06] text-xs">
            {rows.map(([label, val]) => (
              <div key={label} className="grid grid-cols-1 gap-1 py-2 sm:grid-cols-3">
                <dt className="font-medium text-[#94A3B8]">{label}</dt>
                <dd className="sm:col-span-2 font-mono text-[#F8FAFC] break-all">{val}</dd>
              </div>
            ))}
          </dl>
        </div>
      )}
    </div>
  );
}
