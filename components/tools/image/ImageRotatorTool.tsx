'use client';

import { useState } from 'react';
import { Download, FlipHorizontal2, FlipVertical2, RotateCcw, RotateCw } from 'lucide-react';
import { FileDropzone } from '@/components/common/FileDropzone';
import { downloadDataUrl, loadImageElement, readFileAsDataUrl, stripExtension } from '@/lib/utils/file';
import { useApp } from '@/components/providers/AppProvider';

export default function ImageRotatorTool() {
  const { t, toast } = useApp();
  const [file, setFile] = useState<File | null>(null);
  const [srcUrl, setSrcUrl] = useState<string | null>(null);
  const [angle, setAngle] = useState(0);
  const [flipH, setFlipH] = useState(false);
  const [flipV, setFlipV] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFile = async (files: File[]) => {
    const f = files[0];
    setError(null);
    try {
      const url = await readFileAsDataUrl(f);
      setFile(f);
      setSrcUrl(url);
      setAngle(0);
      setFlipH(false);
      setFlipV(false);
    } catch {
      setError('Could not load image.');
    }
  };

  const handleDownload = async () => {
    if (!srcUrl || !file) return;
    try {
      const img = await loadImageElement(srcUrl);
      const rad = (angle * Math.PI) / 180;
      const sin = Math.abs(Math.sin(rad));
      const cos = Math.abs(Math.cos(rad));
      const w = Math.ceil(img.naturalWidth * cos + img.naturalHeight * sin);
      const h = Math.ceil(img.naturalWidth * sin + img.naturalHeight * cos);
      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('Canvas unavailable.');
      ctx.translate(w / 2, h / 2);
      ctx.rotate(rad);
      ctx.scale(flipH ? -1 : 1, flipV ? -1 : 1);
      ctx.drawImage(img, -img.naturalWidth / 2, -img.naturalHeight / 2);
      downloadDataUrl(canvas.toDataURL('image/png'), `${stripExtension(file.name)}-transformed.png`);
      toast(t.tool.successReady, 'success');
    } catch {
      setError('Export failed.');
    }
  };

  const reset = () => {
    setFile(null);
    setSrcUrl(null);
    setAngle(0);
    setFlipH(false);
    setFlipV(false);
    setError(null);
  };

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
        <>
          <div className="flex flex-wrap items-center gap-2 rounded-xl border border-white/[0.08] bg-[#12131A] p-4">
            <button type="button" onClick={() => setAngle((a) => (a - 90 + 360) % 360)} className="ot-btn-secondary inline-flex items-center gap-1.5 text-xs">
              <RotateCcw className="h-4 w-4" /> <span>-90°</span>
            </button>
            <button type="button" onClick={() => setAngle((a) => (a + 90) % 360)} className="ot-btn-secondary inline-flex items-center gap-1.5 text-xs">
              <RotateCw className="h-4 w-4" /> <span>+90°</span>
            </button>
            <button type="button" onClick={() => setFlipH((v) => !v)} aria-pressed={flipH} className={`ot-btn-secondary inline-flex items-center gap-1.5 text-xs ${flipH ? 'border-[#8B5CF6] text-[#F8FAFC]' : ''}`}>
              <FlipHorizontal2 className="h-4 w-4" /> <span>Flip H</span>
            </button>
            <button type="button" onClick={() => setFlipV((v) => !v)} aria-pressed={flipV} className={`ot-btn-secondary inline-flex items-center gap-1.5 text-xs ${flipV ? 'border-[#8B5CF6] text-[#F8FAFC]' : ''}`}>
              <FlipVertical2 className="h-4 w-4" /> <span>Flip V</span>
            </button>
            <div className="flex flex-1 items-center gap-2 min-w-[180px] pl-2">
              <label htmlFor="rot-angle" className="text-xs text-[#94A3B8] whitespace-nowrap font-mono tabular-nums">
                {angle}°
              </label>
              <input id="rot-angle" type="range" min="0" max="359" value={angle} onChange={(e) => setAngle(Number(e.target.value))} className="w-full accent-[#8B5CF6]" />
            </div>
          </div>

          <div className="flex min-h-[260px] items-center justify-center overflow-hidden rounded-xl border border-white/[0.08] bg-[#0B0C10] p-6">
            <img
              src={srcUrl}
              alt="Transformed preview"
              className="max-h-80 object-contain transition-transform duration-150"
              style={{ transform: `rotate(${angle}deg) scaleX(${flipH ? -1 : 1}) scaleY(${flipV ? -1 : 1})` }}
            />
          </div>

          <div className="flex flex-wrap gap-3">
            <button type="button" onClick={handleDownload} className="ot-btn-primary inline-flex items-center gap-2">
              <Download className="h-4 w-4" />
              <span>{t.tool.download} PNG</span>
            </button>
            <button type="button" onClick={reset} className="ot-btn-secondary inline-flex items-center gap-1.5">
              <RotateCcw className="h-4 w-4" />
              <span>{t.tool.reset}</span>
            </button>
          </div>
        </>
      )}
    </div>
  );
}
