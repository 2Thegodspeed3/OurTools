'use client';

import { useState } from 'react';
import { Download, RotateCcw } from 'lucide-react';
import { FileDropzone } from '@/components/common/FileDropzone';
import { downloadDataUrl, loadImageElement, readFileAsDataUrl, stripExtension } from '@/lib/utils/file';
import { useApp } from '@/components/providers/AppProvider';

export default function ImageResizerTool() {
  const { t, toast } = useApp();
  const [file, setFile] = useState<File | null>(null);
  const [srcUrl, setSrcUrl] = useState<string | null>(null);
  const [origW, setOrigW] = useState(0);
  const [origH, setOrigH] = useState(0);
  const [width, setWidth] = useState(0);
  const [height, setHeight] = useState(0);
  const [percent, setPercent] = useState(100);
  const [lockRatio, setLockRatio] = useState(true);
  const [format, setFormat] = useState<'image/png' | 'image/jpeg' | 'image/webp'>('image/png');
  const [outputUrl, setOutputUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleFile = async (files: File[]) => {
    const f = files[0];
    setError(null);
    setOutputUrl(null);
    try {
      const url = await readFileAsDataUrl(f);
      const img = await loadImageElement(url);
      setFile(f);
      setSrcUrl(url);
      setOrigW(img.naturalWidth);
      setOrigH(img.naturalHeight);
      setWidth(img.naturalWidth);
      setHeight(img.naturalHeight);
      setPercent(100);
    } catch {
      setError('Could not load image.');
    }
  };

  const updateWidth = (val: number) => {
    const w = Math.max(1, val);
    setWidth(w);
    if (lockRatio && origW > 0) {
      setHeight(Math.max(1, Math.round((w / origW) * origH)));
      setPercent(Math.round((w / origW) * 100));
    }
  };

  const updateHeight = (val: number) => {
    const h = Math.max(1, val);
    setHeight(h);
    if (lockRatio && origH > 0) {
      setWidth(Math.max(1, Math.round((h / origH) * origW)));
      setPercent(Math.round((h / origH) * 100));
    }
  };

  const updatePercent = (pct: number) => {
    const p = Math.max(5, Math.min(400, pct));
    setPercent(p);
    setWidth(Math.max(1, Math.round((origW * p) / 100)));
    setHeight(Math.max(1, Math.round((origH * p) / 100)));
  };

  const handleResize = async () => {
    if (!srcUrl || width < 1 || height < 1) return;
    try {
      const img = await loadImageElement(srcUrl);
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('Canvas unavailable.');
      ctx.drawImage(img, 0, 0, width, height);
      setOutputUrl(canvas.toDataURL(format, 0.92));
      toast(t.tool.successReady, 'success');
    } catch {
      setError('Resize failed.');
    }
  };

  const reset = () => {
    setFile(null);
    setSrcUrl(null);
    setOutputUrl(null);
    setError(null);
  };

  const ext = format === 'image/png' ? 'png' : format === 'image/webp' ? 'webp' : 'jpg';

  return (
    <div className="space-y-6">
      <FileDropzone
        accept={['image/png', 'image/jpeg', 'image/webp', '.png', '.jpg', '.jpeg', '.webp']}
        acceptLabel="PNG, JPEG, WebP"
        files={file ? [file] : []}
        onFilesAdded={handleFile}
        onRemoveFile={reset}
        error={error}
        onError={setError}
      />

      {srcUrl && (
        <div className="space-y-4 rounded-xl border border-white/[0.08] bg-[#12131A] p-4">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#94A3B8]">
            <span className="font-mono tabular-nums">Original: {origW} × {origH} px</span>
            <label className="inline-flex cursor-pointer items-center gap-2 text-[#CBD5E1]">
              <input
                type="checkbox"
                checked={lockRatio}
                onChange={(e) => setLockRatio(e.target.checked)}
                className="h-4 w-4 accent-[#8B5CF6]"
              />
              <span>Lock aspect ratio</span>
            </label>
          </div>
          <div className="grid gap-4 sm:grid-cols-4">
            <div>
              <label htmlFor="resize-w" className="mb-1 block text-xs text-[#CBD5E1]">Width (px)</label>
              <input id="resize-w" type="number" min="1" max="8000" value={width} onChange={(e) => updateWidth(Number(e.target.value))} className="ot-input w-full font-mono tabular-nums" />
            </div>
            <div>
              <label htmlFor="resize-h" className="mb-1 block text-xs text-[#CBD5E1]">Height (px)</label>
              <input id="resize-h" type="number" min="1" max="8000" value={height} onChange={(e) => updateHeight(Number(e.target.value))} className="ot-input w-full font-mono tabular-nums" />
            </div>
            <div>
              <label htmlFor="resize-pct" className="mb-1 block text-xs text-[#CBD5E1]">Scale (%)</label>
              <input id="resize-pct" type="number" min="5" max="400" value={percent} onChange={(e) => updatePercent(Number(e.target.value))} className="ot-input w-full font-mono tabular-nums" />
            </div>
            <div>
              <label htmlFor="resize-fmt" className="mb-1 block text-xs text-[#CBD5E1]">Format</label>
              <select id="resize-fmt" value={format} onChange={(e) => setFormat(e.target.value as 'image/png' | 'image/jpeg' | 'image/webp')} className="ot-input w-full">
                <option value="image/png">PNG</option>
                <option value="image/jpeg">JPEG</option>
                <option value="image/webp">WebP</option>
              </select>
            </div>
          </div>
        </div>
      )}

      <div className="flex flex-wrap gap-3">
        <button type="button" onClick={handleResize} disabled={!srcUrl} className="ot-btn-primary">
          Resize Image
        </button>
        <button type="button" onClick={reset} className="ot-btn-secondary inline-flex items-center gap-1.5">
          <RotateCcw className="h-4 w-4" />
          <span>{t.tool.reset}</span>
        </button>
      </div>

      {outputUrl && file && (
        <div className="space-y-4 rounded-xl border border-emerald-500/25 bg-emerald-500/[0.06] p-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="font-mono text-sm font-semibold text-emerald-300 tabular-nums">
              {width} × {height} px · {ext.toUpperCase()}
            </p>
            <button
              type="button"
              onClick={() => downloadDataUrl(outputUrl, `${stripExtension(file.name)}-${width}x${height}.${ext}`)}
              className="ot-btn-primary inline-flex items-center gap-2"
            >
              <Download className="h-4 w-4" />
              <span>{t.tool.download}</span>
            </button>
          </div>
          <div className="overflow-hidden rounded-lg bg-[#0B0C10]">
            <img src={outputUrl} alt="Resized preview" className="mx-auto max-h-80 object-contain" />
          </div>
        </div>
      )}
    </div>
  );
}
