'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Download } from 'lucide-react';
import { FileDropzone } from '@/components/common/FileDropzone';
import { useApp } from '@/components/providers/AppProvider';
import { downloadBlob, loadImageElement, stripExtension } from '@/lib/utils/file';

const GRADIENTS = [
  { name: 'Violet', stops: ['#8b5cf6', '#38bdf8'] },
  { name: 'Sunset', stops: ['#f97316', '#ec4899'] },
  { name: 'Emerald', stops: ['#10b981', '#06b6d4'] },
  { name: 'Midnight', stops: ['#1e293b', '#0f172a'] },
  { name: 'Rose', stops: ['#fb7185', '#8b5cf6'] },
];

export default function ScreenshotBeautifierTool() {
  const { locale, toast } = useApp();
  const [files, setFiles] = useState<File[]>([]);
  const [imgUrl, setImgUrl] = useState<string | null>(null);
  const [gradIdx, setGradIdx] = useState(0);
  const [padding, setPadding] = useState(64);
  const [radius, setRadius] = useState(16);
  const [shadow, setShadow] = useState(40);
  const [windowDots, setWindowDots] = useState(true);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    return () => {
      if (imgUrl) URL.revokeObjectURL(imgUrl);
    };
  }, [imgUrl]);

  useEffect(() => {
    if (!imgUrl || !canvasRef.current) return;
    let active = true;
    loadImageElement(imgUrl).then((img) => {
      if (!active || !canvasRef.current) return;
      const canvas = canvasRef.current;
      const barH = windowDots ? 36 : 0;
      const cw = img.naturalWidth + padding * 2;
      const ch = img.naturalHeight + barH + padding * 2;
      canvas.width = cw;
      canvas.height = ch;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const grad = ctx.createLinearGradient(0, 0, cw, ch);
      grad.addColorStop(0, GRADIENTS[gradIdx].stops[0]);
      grad.addColorStop(1, GRADIENTS[gradIdx].stops[1]);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, cw, ch);

      ctx.save();
      ctx.shadowColor = 'rgba(0,0,0,0.45)';
      ctx.shadowBlur = shadow;
      ctx.shadowOffsetY = Math.round(shadow * 0.4);
      ctx.fillStyle = '#18181b';
      ctx.beginPath();
      ctx.roundRect(padding, padding, img.naturalWidth, img.naturalHeight + barH, radius);
      ctx.fill();
      ctx.restore();

      ctx.save();
      ctx.beginPath();
      ctx.roundRect(padding, padding, img.naturalWidth, img.naturalHeight + barH, radius);
      ctx.clip();
      if (windowDots) {
        ctx.fillStyle = '#20222f';
        ctx.fillRect(padding, padding, img.naturalWidth, barH);
        ['#ff5f57', '#febc2e', '#28c840'].forEach((c, i) => {
          ctx.fillStyle = c;
          ctx.beginPath();
          ctx.arc(padding + 20 + i * 18, padding + barH / 2, 5.5, 0, Math.PI * 2);
          ctx.fill();
        });
      }
      ctx.drawImage(img, padding, padding + barH);
      ctx.restore();
    });
    return () => {
      active = false;
    };
  }, [imgUrl, gradIdx, padding, radius, shadow, windowDots]);

  const handleDownload = () => {
    const file = files[0];
    canvasRef.current?.toBlob((blob) => {
      if (!blob || !file) return;
      downloadBlob(blob, `${stripExtension(file.name)}-beautiful.png`);
      toast(locale === 'km' ? 'បានទាញយករូបភាព!' : 'Beautified screenshot downloaded!', 'success');
    }, 'image/png');
  };

  return (
    <div className="space-y-5">
      <FileDropzone
        accept={['image/png', 'image/jpeg', 'image/webp']}
        acceptLabel="PNG, JPG, WebP"
        maxSizeMB={20}
        files={files}
        onFilesAdded={(incoming) => {
          const f = incoming[0];
          if (!f) return;
          if (imgUrl) URL.revokeObjectURL(imgUrl);
          setFiles([f]);
          setImgUrl(URL.createObjectURL(f));
        }}
        onRemoveFile={() => {
          if (imgUrl) URL.revokeObjectURL(imgUrl);
          setImgUrl(null);
          setFiles([]);
        }}
      />

      <div className="grid gap-4 rounded-xl border border-white/[0.08] bg-[#12131A] p-4 sm:grid-cols-2 lg:grid-cols-5">
        <div className="space-y-1.5 text-xs text-[#CBD5E1]">
          <span>{locale === 'km' ? 'ផ្ទៃ Gradient' : 'Backdrop'}</span>
          <div className="flex gap-2">
            {GRADIENTS.map((g, idx) => (
              <button
                key={g.name}
                type="button"
                title={g.name}
                onClick={() => setGradIdx(idx)}
                className={`h-8 w-8 rounded-full border-2 transition-transform ${gradIdx === idx ? 'border-white scale-110' : 'border-transparent'}`}
                style={{ background: `linear-gradient(135deg, ${g.stops[0]}, ${g.stops[1]})` }}
              />
            ))}
          </div>
        </div>
        <label className="space-y-1.5 text-xs text-[#CBD5E1]">
          <span className="flex justify-between"><span>{locale === 'km' ? 'គម្លាត' : 'Padding'}</span><span>{padding}px</span></span>
          <input type="range" min={16} max={140} value={padding} onChange={(e) => setPadding(Number(e.target.value))} className="w-full accent-[#8B5CF6]" />
        </label>
        <label className="space-y-1.5 text-xs text-[#CBD5E1]">
          <span className="flex justify-between"><span>{locale === 'km' ? 'ជ្រុងមូល' : 'Radius'}</span><span>{radius}px</span></span>
          <input type="range" min={0} max={40} value={radius} onChange={(e) => setRadius(Number(e.target.value))} className="w-full accent-[#38BDF8]" />
        </label>
        <label className="space-y-1.5 text-xs text-[#CBD5E1]">
          <span className="flex justify-between"><span>{locale === 'km' ? 'ស្រមោល' : 'Shadow'}</span><span>{shadow}px</span></span>
          <input type="range" min={0} max={80} value={shadow} onChange={(e) => setShadow(Number(e.target.value))} className="w-full accent-[#8B5CF6]" />
        </label>
        <label className="flex items-center gap-2 self-end pb-2 text-xs text-[#CBD5E1] cursor-pointer">
          <input type="checkbox" checked={windowDots} onChange={(e) => setWindowDots(e.target.checked)} className="accent-[#38BDF8]" />
          <span>{locale === 'km' ? 'ស៊ុម Window Dots' : 'Window dots'}</span>
        </label>
      </div>

      {imgUrl && (
        <div className="space-y-4">
          <div className="rounded-xl border border-white/[0.08] bg-[#12131A] p-3">
            <canvas ref={canvasRef} className="mx-auto max-h-[440px] max-w-full rounded" />
          </div>
          <button type="button" onClick={handleDownload} className="ot-btn-primary inline-flex items-center gap-2">
            <Download className="h-4 w-4" />
            <span>{locale === 'km' ? 'ទាញយក Screenshot PNG' : 'Download Beautified PNG'}</span>
          </button>
        </div>
      )}
    </div>
  );
}
