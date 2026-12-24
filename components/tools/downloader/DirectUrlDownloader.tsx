'use client';

import React, { useState } from 'react';
import { Download, ExternalLink, Loader2, Search } from 'lucide-react';
import { useApp } from '@/components/providers/AppProvider';
import { formatBytes } from '@/lib/utils/file';
import type { MediaKind } from '@/lib/utils/media-math';

interface InspectResult {
  ok: boolean;
  status: number;
  finalUrl: string;
  contentType: string;
  mediaKind: string;
  sizeBytes: number | null;
  filename: string;
}

interface DirectUrlDownloaderProps {
  kind: MediaKind;
  placeholder: string;
}

export function DirectUrlDownloader({ kind, placeholder }: DirectUrlDownloaderProps) {
  const { locale } = useApp();
  const [url, setUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<InspectResult | null>(null);

  const handleCheck = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setInfo(null);
    if (!url.trim()) return;
    setLoading(true);
    try {
      const res = await fetch('/api/media/inspect', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: url.trim() }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not inspect this URL.');
      if (data.mediaKind !== kind) {
        throw new Error(
          locale === 'km'
            ? `URL នេះមិនមែនជាឯកសារ ${kind} ផ្ទាល់ទេ (ទទួលបាន៖ ${data.contentType})។`
            : `This URL returned "${data.contentType}", not a direct ${kind} file.`
        );
      }
      setInfo(data as InspectResult);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to check URL.');
    } finally {
      setLoading(false);
    }
  };

  const proxyUrl = info
    ? `/api/media/proxy?kind=${encodeURIComponent(kind)}&url=${encodeURIComponent(info.finalUrl)}`
    : '';
  const previewUrl = info ? `${proxyUrl}&inline=1` : '';

  return (
    <div className="space-y-5">
      <div className="rounded-lg border border-amber-500/20 bg-amber-500/5 px-4 py-3 text-xs leading-relaxed text-amber-200/90">
        {locale === 'km'
          ? 'គាំទ្រតែតំណ URL មេឌៀសាធារណៈផ្ទាល់ដែលអ្នកមានសិទ្ធិទាញយកប៉ុណ្ណោះ (អតិបរមា 25 MB)។ មិនគាំទ្រ DRM ឬតំណឯកជន/បណ្តាញសង្គមទេ។'
          : 'Supports only direct, publicly accessible http/https media URLs you are authorized to save (25 MB limit). Respects CORS, authentication, and DRM — does not bypass platform restrictions.'}
      </div>

      <form onSubmit={handleCheck} className="flex flex-col gap-3 sm:flex-row">
        <input
          type="url"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder={placeholder}
          required
          className="ot-input h-11 flex-1 text-sm"
        />
        <button type="submit" disabled={loading} className="ot-btn-primary inline-flex shrink-0 items-center justify-center gap-2">
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
          <span>{locale === 'km' ? 'ពិនិត្យ URL' : 'Inspect URL'}</span>
        </button>
      </form>

      {error && <p className="text-sm text-rose-400">{error}</p>}

      {info && (
        <div className="space-y-4 rounded-xl border border-white/[0.08] bg-[#12131A] p-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="min-w-0 space-y-1 text-xs">
              <p className="truncate font-semibold text-[#F8FAFC]">{info.filename}</p>
              <p className="font-mono text-[#94A3B8]">
                {info.contentType} · {info.sizeBytes !== null ? formatBytes(info.sizeBytes) : 'Unknown size'}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <a href={proxyUrl} download={info.filename} className="ot-btn-primary inline-flex items-center gap-2 text-xs">
                <Download className="h-4 w-4" />
                <span>{locale === 'km' ? 'ទាញយក' : 'Download'}</span>
              </a>
              <a href={info.finalUrl} target="_blank" rel="noopener noreferrer" className="ot-btn-secondary inline-flex items-center gap-1.5 text-xs">
                <ExternalLink className="h-3.5 w-3.5" />
                <span>{locale === 'km' ? 'បើកតំណដើម' : 'Open direct URL'}</span>
              </a>
            </div>
          </div>

          {kind === 'image' && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={previewUrl} alt={info.filename} className="mx-auto max-h-[320px] rounded object-contain bg-black/40" />
          )}
          {kind === 'audio' && <audio controls src={previewUrl} className="w-full" />}
          {kind === 'video' && <video controls src={previewUrl} className="mx-auto max-h-[320px] w-full rounded bg-black" />}
        </div>
      )}
    </div>
  );
}
