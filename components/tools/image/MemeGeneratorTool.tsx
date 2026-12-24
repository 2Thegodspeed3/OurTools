'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Download } from 'lucide-react';
import { FileDropzone } from '@/components/common/FileDropzone';
import { useApp } from '@/components/providers/AppProvider';
import { downloadBlob, loadImageElement, stripExtension } from '@/lib/utils/file';

export default function MemeGeneratorTool() {
  const { locale, toast } = useApp();
  const [files, setFiles] = useState<File[]>([]);
  const [imgUrl, setImgUrl] = useState<string | null>(null);
  const [topText, setTopText] = useState('WHEN THE CODE COMPILES');
  const [bottomText, setBottomText] = useState('ON THE FIRST TRY');
  const [fontSize, setFontSize] = useState(52);
  const [uppercase, setUppercase] = useState(true);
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

      const drawCaption = (raw: string, y: number, baseline: CanvasTextBaseline) => {
        const text = uppercase ? raw.toUpperCase() : raw;
        if (!text.trim()) return;
        ctx.font = `900 ${fontSize}px Impact, "Noto Sans Khmer", system-ui, sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = baseline;
        ctx.lineWidth = Math.max(4, Math.round(fontSize / 9));
        ctx.strokeStyle = '#000000';
        ctx.fillStyle = '#ffffff';
        ctx.strokeText(text, canvas.width / 2, y, canvas.width - 32);
        ctx.fillText(text, canvas.width / 2, y, canvas.width - 32);
      };

      drawCaption(topText, 24, 'top');
      drawCaption(bottomText, canvas.height - 24, 'bottom');
    });
    return () => {
      active = false;
    };
  }, [imgUrl, topText, bottomText, fontSize, uppercase]);

  const handleDownload = () => {
    const file = files[0];
    canvasRef.current?.toBlob((blob) => {
      if (!blob || !file) return;
      downloadBlob(blob, `${stripExtension(file.name)}-meme.png`);
      toast(locale === 'km' ? 'បានទាញយក Meme!' : 'Meme downloaded!', 'success');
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

      <div className="grid gap-4 rounded-xl border border-white/[0.08] bg-[#12131A] p-4 sm:grid-cols-2">
        <label className="space-y-1.5 text-xs text-[#CBD5E1]">
          <span>{locale === 'km' ? 'អក្សរខាងលើ' : 'Top caption'}</span>
          <input type="text" value={topText} onChange={(e) => setTopText(e.target.value)} className="ot-input h-10 w-full text-sm" />
        </label>
        <label className="space-y-1.5 text-xs text-[#CBD5E1]">
          <span>{locale === 'km' ? 'អក្សរខាងក្រោម' : 'Bottom caption'}</span>
          <input type="text" value={bottomText} onChange={(e) => setBottomText(e.target.value)} className="ot-input h-10 w-full text-sm" />
        </label>
        <label className="space-y-1.5 text-xs text-[#CBD5E1]">
          <span className="flex justify-between"><span>{locale === 'km' ? 'ទំហំអក្សរ' : 'Font size'}</span><span>{fontSize}px</span></span>
          <input type="range" min={20} max={120} value={fontSize} onChange={(e) => setFontSize(Number(e.target.value))} className="w-full accent-[#8B5CF6]" />
        </label>
        <label className="flex items-center gap-2 self-end pb-2 text-xs text-[#CBD5E1] cursor-pointer">
          <input type="checkbox" checked={uppercase} onChange={(e) => setUppercase(e.target.checked)} className="accent-[#38BDF8]" />
          <span>{locale === 'km' ? 'អក្សរធំទាំងអស់ (Uppercase)' : 'Uppercase text'}</span>
        </label>
      </div>

      {imgUrl && (
        <div className="space-y-4">
          <div className="rounded-xl border border-white/[0.08] bg-[#12131A] p-3">
            <canvas ref={canvasRef} className="mx-auto max-h-[420px] max-w-full rounded" />
          </div>
          <button type="button" onClick={handleDownload} className="ot-btn-primary inline-flex items-center gap-2">
            <Download className="h-4 w-4" />
            <span>{locale === 'km' ? 'ទាញយក Meme PNG' : 'Download Meme PNG'}</span>
          </button>
        </div>
      )}
    </div>
  );
}
