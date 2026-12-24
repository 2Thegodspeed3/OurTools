'use client';

import React, { useEffect, useState } from 'react';
import { Download } from 'lucide-react';
import { FileDropzone } from '@/components/common/FileDropzone';
import { useApp } from '@/components/providers/AppProvider';
import { downloadBlob, stripExtension } from '@/lib/utils/file';

export default function SvgToPngTool() {
  const { locale, toast } = useApp();
  const [files, setFiles] = useState<File[]>([]);
  const [svgMarkup, setSvgMarkup] = useState('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="200" height="200"><rect width="200" height="200" rx="40" fill="#8B5CF6"/><circle cx="100" cy="100" r="52" fill="#38BDF8"/></svg>');
  const [scale, setScale] = useState(2);
  const [transparent, setTransparent] = useState(true);
  const [bgColor, setBgColor] = useState('#101116');
  const [outputUrl, setOutputUrl] = useState<string | null>(null);
  const [outputBlob, setOutputBlob] = useState<Blob | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (outputUrl) URL.revokeObjectURL(outputUrl);
    };
  }, [outputUrl]);

  const handleRender = async () => {
    setError(null);
    const trimmed = svgMarkup.trim();
    if (!trimmed.includes('<svg')) {
      setError(locale === 'km' ? 'សូមបញ្ចូលកូដ SVG ត្រឹមត្រូវ។' : 'Please provide valid SVG markup containing <svg>.');
      return;
    }
    const svgBlob = new Blob([trimmed], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(svgBlob);
    try {
      const img = await new Promise<HTMLImageElement>((resolve, reject) => {
        const el = new Image();
        el.onload = () => resolve(el);
        el.onerror = () => reject(new Error('Could not parse SVG markup.'));
        el.src = url;
      });
      const baseW = img.naturalWidth || 512;
      const baseH = img.naturalHeight || 512;
      const canvas = document.createElement('canvas');
      canvas.width = Math.min(4096, Math.round(baseW * scale));
      canvas.height = Math.min(4096, Math.round(baseH * scale));
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('Canvas unavailable.');
      if (!transparent) {
        ctx.fillStyle = bgColor;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      const pngBlob = await new Promise<Blob>((resolve, reject) => {
        canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('PNG export failed.'))), 'image/png');
      });
      setOutputUrl((prev) => {
        if (prev) URL.revokeObjectURL(prev);
        return URL.createObjectURL(pngBlob);
      });
      setOutputBlob(pngBlob);
      toast(locale === 'km' ? 'បានបំលែង SVG ទៅ PNG!' : 'SVG rendered to PNG!', 'success');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'SVG rendering failed.');
    } finally {
      URL.revokeObjectURL(url);
    }
  };

  const outName = files[0] ? `${stripExtension(files[0].name)}-${scale}x.png` : `toolio-svg-${scale}x.png`;

  return (
    <div className="space-y-5">
      <FileDropzone
        accept={['image/svg+xml', '.svg']}
        acceptLabel="SVG"
        maxSizeMB={5}
        files={files}
        onFilesAdded={async (incoming) => {
          const f = incoming[0];
          if (!f) return;
          setFiles([f]);
          setSvgMarkup(await f.text());
        }}
        onRemoveFile={() => setFiles([])}
      />

      <label className="block space-y-1.5 text-xs text-[#CBD5E1]">
        <span>{locale === 'km' ? 'ឬបិទភ្ជាប់កូដ SVG' : 'Or paste SVG markup'}</span>
        <textarea value={svgMarkup} onChange={(e) => setSvgMarkup(e.target.value)} rows={5} className="ot-input w-full font-mono text-xs" />
      </label>

      <div className="grid gap-4 rounded-xl border border-white/[0.08] bg-[#12131A] p-4 sm:grid-cols-3">
        <label className="space-y-1.5 text-xs text-[#CBD5E1]">
          <span>{locale === 'km' ? 'មាត្រដ្ឋាន (Scale)' : 'Export scale'}</span>
          <select value={scale} onChange={(e) => setScale(Number(e.target.value))} className="ot-input h-10 w-full text-sm">
            <option value={1}>1×</option>
            <option value={2}>2×</option>
            <option value={3}>3×</option>
            <option value={4}>4×</option>
          </select>
        </label>
        <label className="flex items-center gap-2 self-end pb-2 text-xs text-[#CBD5E1] cursor-pointer">
          <input type="checkbox" checked={transparent} onChange={(e) => setTransparent(e.target.checked)} className="accent-[#8B5CF6]" />
          <span>{locale === 'km' ? 'ផ្ទៃខាងក្រោយថ្លា' : 'Transparent background'}</span>
        </label>
        {!transparent && (
          <label className="space-y-1.5 text-xs text-[#CBD5E1]">
            <span>{locale === 'km' ? 'ពណ៌ផ្ទៃ' : 'Background'}</span>
            <input type="color" value={bgColor} onChange={(e) => setBgColor(e.target.value)} className="h-10 w-full cursor-pointer rounded border border-white/10 bg-transparent" />
          </label>
        )}
      </div>

      <div className="flex flex-wrap gap-3">
        <button type="button" onClick={handleRender} className="ot-btn-primary">{locale === 'km' ? 'បំលែងទៅ PNG' : 'Render PNG'}</button>
        {outputBlob && (
          <button type="button" onClick={() => downloadBlob(outputBlob, outName)} className="ot-btn-secondary inline-flex items-center gap-2">
            <Download className="h-4 w-4" />
            <span>{locale === 'km' ? 'ទាញយក PNG' : 'Download PNG'}</span>
          </button>
        )}
      </div>
      {error && <p className="text-sm text-rose-400">{error}</p>}
      {outputUrl && (
        <div className="rounded-xl border border-emerald-500/20 bg-[linear-gradient(45deg,#1d1f2b_25%,transparent_25%),linear-gradient(-45deg,#1d1f2b_25%,transparent_25%),linear-gradient(45deg,transparent_75%,#1d1f2b_75%),linear-gradient(-45deg,transparent_75%,#1d1f2b_75%)] bg-[length:16px_16px] bg-[position:0_0,0_8px,8px_-8px,-8px_0px] p-4">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={outputUrl} alt="Rendered SVG preview" className="mx-auto max-h-[280px] object-contain" />
        </div>
      )}
    </div>
  );
}
