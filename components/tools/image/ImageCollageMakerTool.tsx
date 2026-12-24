'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Download } from 'lucide-react';
import { FileDropzone } from '@/components/common/FileDropzone';
import { useApp } from '@/components/providers/AppProvider';
import { downloadBlob, loadImageElement } from '@/lib/utils/file';
import { computeCollageCells } from '@/lib/utils/media-math';

export default function ImageCollageMakerTool() {
  const { locale, toast } = useApp();
  const [files, setFiles] = useState<File[]>([]);
  const [layout, setLayout] = useState<'grid' | 'horizontal' | 'vertical' | 'mosaic'>('grid');
  const [gap, setGap] = useState(16);
  const [radius, setRadius] = useState(16);
  const [bgColor, setBgColor] = useState('#101116');
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (files.length === 0 || !canvasRef.current) return;
    let active = true;
    const urls = files.map((f) => URL.createObjectURL(f));
    Promise.all(urls.map((u) => loadImageElement(u)))
      .then((imgs) => {
        if (!active || !canvasRef.current) return;
        const canvas = canvasRef.current;
        const canvasW = layout === 'horizontal' ? Math.min(2400, imgs.length * 520) : 1400;
        const canvasH = layout === 'vertical' ? Math.min(2800, imgs.length * 460) : 1050;
        canvas.width = canvasW;
        canvas.height = canvasH;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        ctx.fillStyle = bgColor;
        ctx.fillRect(0, 0, canvasW, canvasH);
        const cells = computeCollageCells(imgs.length, layout, canvasW, canvasH, gap);
        cells.forEach((cell, i) => {
          const img = imgs[i];
          if (!img) return;
          ctx.save();
          ctx.beginPath();
          ctx.roundRect(cell.x, cell.y, cell.w, cell.h, Math.min(radius, cell.w / 2, cell.h / 2));
          ctx.clip();
          const scale = Math.max(cell.w / img.naturalWidth, cell.h / img.naturalHeight);
          const sw = img.naturalWidth * scale;
          const sh = img.naturalHeight * scale;
          ctx.drawImage(img, cell.x + (cell.w - sw) / 2, cell.y + (cell.h - sh) / 2, sw, sh);
          ctx.restore();
        });
      })
      .finally(() => {
        urls.forEach((u) => URL.revokeObjectURL(u));
      });
    return () => {
      active = false;
    };
  }, [files, layout, gap, radius, bgColor]);

  const handleDownload = () => {
    canvasRef.current?.toBlob((blob) => {
      if (!blob) return;
      downloadBlob(blob, 'toolio-collage.png');
      toast(locale === 'km' ? 'បានទាញយក Collage!' : 'Collage downloaded!', 'success');
    }, 'image/png');
  };

  return (
    <div className="space-y-5">
      <FileDropzone
        accept={['image/png', 'image/jpeg', 'image/webp']}
        acceptLabel="PNG, JPG, WebP"
        multiple
        maxSizeMB={20}
        files={files}
        onFilesAdded={(incoming) => setFiles((prev) => [...prev, ...incoming].slice(0, 9))}
        onRemoveFile={(idx) => setFiles((prev) => prev.filter((_, i) => i !== idx))}
        onClearAll={() => setFiles([])}
      />

      <div className="grid gap-4 rounded-xl border border-white/[0.08] bg-[#12131A] p-4 sm:grid-cols-4">
        <label className="space-y-1.5 text-xs text-[#CBD5E1]">
          <span>{locale === 'km' ? 'ប្លង់' : 'Layout'}</span>
          <select value={layout} onChange={(e) => setLayout(e.target.value as typeof layout)} className="ot-input h-10 w-full text-sm">
            <option value="grid">Grid</option>
            <option value="mosaic">Mosaic</option>
            <option value="horizontal">Horizontal Strip</option>
            <option value="vertical">Vertical Strip</option>
          </select>
        </label>
        <label className="space-y-1.5 text-xs text-[#CBD5E1]">
          <span className="flex justify-between"><span>{locale === 'km' ? 'គម្លាត' : 'Spacing'}</span><span>{gap}px</span></span>
          <input type="range" min={0} max={48} value={gap} onChange={(e) => setGap(Number(e.target.value))} className="w-full accent-[#8B5CF6]" />
        </label>
        <label className="space-y-1.5 text-xs text-[#CBD5E1]">
          <span className="flex justify-between"><span>{locale === 'km' ? 'ជ្រុងមូល' : 'Corners'}</span><span>{radius}px</span></span>
          <input type="range" min={0} max={48} value={radius} onChange={(e) => setRadius(Number(e.target.value))} className="w-full accent-[#38BDF8]" />
        </label>
        <label className="space-y-1.5 text-xs text-[#CBD5E1]">
          <span>{locale === 'km' ? 'ពណ៌ផ្ទៃ' : 'Background'}</span>
          <input type="color" value={bgColor} onChange={(e) => setBgColor(e.target.value)} className="h-9 w-full cursor-pointer rounded border border-white/10 bg-transparent" />
        </label>
      </div>

      {files.length > 0 && (
        <div className="space-y-4">
          <div className="rounded-xl border border-white/[0.08] bg-[#12131A] p-3">
            <canvas ref={canvasRef} className="mx-auto max-h-[440px] max-w-full rounded" />
          </div>
          <button type="button" onClick={handleDownload} className="ot-btn-primary inline-flex items-center gap-2">
            <Download className="h-4 w-4" />
            <span>{locale === 'km' ? 'ទាញយក Collage PNG' : 'Download Collage PNG'}</span>
          </button>
        </div>
      )}
    </div>
  );
}
