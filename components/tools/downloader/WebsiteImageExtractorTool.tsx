'use client';

import React, { useState } from 'react';
import { Download, ExternalLink, Globe, Loader2 } from 'lucide-react';
import { CopyButton } from '@/components/common/CopyButton';
import { useApp } from '@/components/providers/AppProvider';

interface ExtractedImage {
  url: string;
  source: string;
  alt?: string;
}

export default function WebsiteImageExtractorTool() {
  const { locale } = useApp();
  const [url, setUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [images, setImages] = useState<ExtractedImage[]>([]);
  const [pageUrl, setPageUrl] = useState('');

  const handleScan = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setImages([]);
    if (!url.trim()) return;
    setLoading(true);
    try {
      const res = await fetch('/api/media/extract-images', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: url.trim() }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not scan webpage.');
      setPageUrl(data.pageUrl || url.trim());
      setImages(Array.isArray(data.images) ? data.images : []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Extraction failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="rounded-lg border border-amber-500/20 bg-amber-500/5 px-4 py-3 text-xs leading-relaxed text-amber-200/90">
        {locale === 'km'
          ? 'ស្កេនតែគេហទំព័រ HTML សាធារណៈ (អតិបរមា 2 MB)។ គេហទំព័រដែលទាមទារចូលគណនី ឬបិទ bot មិនអាចស្កេនបានទេ។'
          : 'Scans public HTML pages only (2 MB cap) for og:image, twitter:image, <img>, srcset, and CSS background images. Private pages and login walls are not supported.'}
      </div>

      <form onSubmit={handleScan} className="flex flex-col gap-3 sm:flex-row">
        <input
          type="url"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="https://example.com"
          required
          className="ot-input h-11 flex-1 text-sm"
        />
        <button type="submit" disabled={loading} className="ot-btn-primary inline-flex shrink-0 items-center justify-center gap-2">
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Globe className="h-4 w-4" />}
          <span>{locale === 'km' ? 'ស្កេនរូបភាព' : 'Extract Images'}</span>
        </button>
      </form>

      {error && <p className="text-sm text-rose-400">{error}</p>}

      {pageUrl && (
        <p className="text-xs text-[#94A3B8]">
          {locale === 'km' ? 'រកឃើញ' : 'Found'} <span className="font-mono text-[#F8FAFC]">{images.length}</span> {locale === 'km' ? 'រូបភាពពី' : 'images on'}{' '}
          <span className="truncate text-[#38BDF8]">{pageUrl}</span>
        </p>
      )}

      {images.length > 0 && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {images.map((img) => {
            const dlUrl = `/api/media/proxy?kind=image&url=${encodeURIComponent(img.url)}`;
            return (
              <div key={img.url} className="flex flex-col rounded-xl border border-white/[0.08] bg-[#12131A] p-3 space-y-2">
                <div className="flex h-36 items-center justify-center overflow-hidden rounded bg-black/40">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={img.url}
                    alt={img.alt || img.source}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    className="max-h-full max-w-full object-contain"
                  />
                </div>
                <div className="flex items-center justify-between gap-2 text-[11px] text-[#94A3B8]">
                  <span className="uppercase tracking-wide">{img.source}</span>
                  <div className="flex items-center gap-2">
                    <a href={dlUrl} className="inline-flex items-center gap-1 font-medium text-[#38BDF8] hover:underline">
                      <Download className="h-3.5 w-3.5" />
                      <span>{locale === 'km' ? 'ទាញយក' : 'Save'}</span>
                    </a>
                    <a href={img.url} target="_blank" rel="noopener noreferrer" className="text-[#94A3B8] hover:text-white" title="Open">
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  </div>
                </div>
                <CopyButton value={img.url} label={locale === 'km' ? 'ចម្លង URL' : 'Copy URL'} className="w-full justify-center py-1.5 text-[11px]" />
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
