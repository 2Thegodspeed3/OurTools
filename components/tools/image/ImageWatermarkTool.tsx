'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Download } from 'lucide-react';
import { FileDropzone } from '@/components/common/FileDropzone';
import { useApp } from '@/components/providers/AppProvider';
import { downloadBlob, loadImageElement, stripExtension } from '@/lib/utils/file';

export default function ImageWatermarkTool() {
  const { locale, toast } = useApp();
  const [files, setFiles] = useState<File[]>([]);
  const [imgUrl, setImgUrl] = useState<string | null>(null);
  const [text, setText] = useState('© Toolio');
  const [color, setColor] = useState('#ffffff');
  const [opacity, setOpacity] = useState(55);
  const [fontSize, setFontSize] = useState(42);
  const [position, setPosition] = useState<'center' | 'bottom-right' | 'top-left' | 'tiled'>('bottom-right');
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
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.drawImage(img, 0, 0);
      if (!text.trim()) return;
      ctx.save();
      ctx.globalAlpha = opacity / 100;
      ctx.fillStyle = color;
      ctx.font = `700 ${fontSize}px system-ui, "Noto Sans Khmer", sans-serif`;
      ctx.shadowColor = 'rgba(0,0,0,0.45)';
      ctx.shadowBlur = 6;
      const pad = Math.max(20, fontSize * 0.6);

      if (position === 'tiled') {
        ctx.translate(canvas.width / 2, canvas.height / 2);
        ctx.rotate(-Math.PI / 6);
        const stepX = Math.max(180, ctx.measureText(text).width + 90);
        const stepY = Math.max(120, fontSize * 3.2);
        ctx.textAlign = 'center';
        for (let y = -canvas.height; y < canvas.height; y += stepY) {
          for (let x = -canvas.width; x < canvas.width; x += stepX) {
            ctx.fillText(text, x, y);
          }
        }
      } else if (position === 'center') {
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(text, canvas.width / 2, canvas.height / 2);
      } else if (position === 'top-left') {
        ctx.textAlign = 'left';
        ctx.textBaseline = 'top';
        ctx.fillText(text, pad, pad);
      } else {
        ctx.textAlign = 'right';
        ctx.textBaseline = 'bottom';
        ctx.fillText(text, canvas.width - pad, canvas.height - pad);
      }
      ctx.restore();
    });
    return () => {
      active = false;
    };
  }, [imgUrl, text, color, opacity, fontSize, position]);

  const handleDownload = () => {
    const canvas = canvasRef.current;
    const file = files[0];
    if (!canvas || !file) return;
    canvas.toBlob((blob) => {
      if (!blob) return;
      downloadBlob(blob, `${stripExtension(file.name)}-watermarked.png`);
      toast(locale === 'km' ? 'បានទាញយករូបភាព!' : 'Watermarked image downloaded!', 'success');
    }, 'image/png');
  };

  return (
    <div className="space-y-5">
      <FileDropzone
        accept={['image/png', 'image/jpeg', 'image/webp']}
        acceptLabel="PNG, JPG, WebP"
        maxSizeMB={25}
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
        <label className="space-y-1.5 text-xs text-[#CBD5E1] sm:col-span-2">
          <span>{locale === 'km' ? 'អក្សរ Watermark' : 'Watermark text'}</span>
          <input type="text" value={text} onChange={(e) => setText(e.target.value)} className="ot-input h-10 w-full text-sm" />
        </label>
        <label className="space-y-1.5 text-xs text-[#CBD5E1]">
          <span>{locale === 'km' ? 'ទីតាំង' : 'Position'}</span>
          <select value={position} onChange={(e) => setPosition(e.target.value as typeof position)} className="ot-input h-10 w-full text-sm">
            <option value="bottom-right">Bottom Right</option>
            <option value="top-left">Top Left</option>
            <option value="center">Center</option>
            <option value="tiled">Tiled Diagonal</option>
          </select>
        </label>
        <label className="space-y-1.5 text-xs text-[#CBD5E1]">
          <span className="flex justify-between"><span>{locale === 'km' ? 'ទំហំ' : 'Size'}</span><span>{fontSize}px</span></span>
          <input type="range" min={14} max={140} value={fontSize} onChange={(e) => setFontSize(Number(e.target.value))} className="w-full accent-[#8B5CF6]" />
        </label>
        <label className="space-y-1.5 text-xs text-[#CBD5E1]">
          <span className="flex justify-between"><span>{locale === 'km' ? 'ភាពច្បាស់' : 'Opacity'}</span><span>{opacity}%</span></span>
          <input type="range" min={10} max={100} value={opacity} onChange={(e) => setOpacity(Number(e.target.value))} className="w-full accent-[#38BDF8]" />
        </label>
        <label className="space-y-1.5 text-xs text-[#CBD5E1]">
          <span>{locale === 'km' ? 'ពណ៌អក្សរ' : 'Color'}</span>
          <input type="color" value={color} onChange={(e) => setColor(e.target.value)} className="h-9 w-full cursor-pointer rounded border border-white/10 bg-transparent" />
        </label>
      </div>

      {imgUrl && (
        <div className="space-y-4">
          <div className="rounded-xl border border-white/[0.08] bg-[#12131A] p-3">
            <canvas ref={canvasRef} className="mx-auto max-h-[420px] max-w-full rounded" />
          </div>
          <button type="button" onClick={handleDownload} className="ot-btn-primary inline-flex items-center gap-2">
            <Download className="h-4 w-4" />
            <span>{locale === 'km' ? 'ទាញយក PNG' : 'Download Watermarked PNG'}</span>
          </button>
        </div>
      )}
    </div>
  );
}
