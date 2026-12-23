'use client';

import { useState } from 'react';
import { Download, RotateCcw } from 'lucide-react';
import { FileDropzone } from '@/components/common/FileDropzone';
import { downloadDataUrl, loadImageElement, readFileAsDataUrl, stripExtension } from '@/lib/utils/file';
import { useApp } from '@/components/providers/AppProvider';

const PRESETS: Array<[string, number | null]> = [
  ['Free', null],
  ['1:1', 1],
  ['4:3', 4 / 3],
  ['16:9', 16 / 9],
  ['9:16', 9 / 16],
];

export default function ImageCropperTool() {
  const { t, toast } = useApp();
  const [file, setFile] = useState<File | null>(null);
  const [srcUrl, setSrcUrl] = useState<string | null>(null);
  const [natW, setNatW] = useState(0);
  const [natH, setNatH] = useState(0);
  const [cropX, setCropX] = useState(0);
  const [cropY, setCropY] = useState(0);
  const [cropW, setCropW] = useState(0);
  const [cropH, setCropH] = useState(0);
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
      setNatW(img.naturalWidth);
      setNatH(img.naturalHeight);
      const w = Math.round(img.naturalWidth * 0.8);
      const h = Math.round(img.naturalHeight * 0.8);
      setCropW(w);
      setCropH(h);
      setCropX(Math.round((img.naturalWidth - w) / 2));
      setCropY(Math.round((img.naturalHeight - h) / 2));
    } catch {
      setError('Could not load image.');
    }
  };

  const applyPreset = (ratio: number | null) => {
    if (!natW || !natH || ratio === null) return;
    let w = natW;
    let h = Math.round(w / ratio);
    if (h > natH) {
      h = natH;
      w = Math.round(h * ratio);
    }
    setCropW(w);
    setCropH(h);
    setCropX(Math.round((natW - w) / 2));
    setCropY(Math.round((natH - h) / 2));
    setOutputUrl(null);
  };

  const handleCrop = async () => {
    if (!srcUrl || cropW < 1 || cropH < 1) return;
    try {
      const img = await loadImageElement(srcUrl);
      const safeX = Math.max(0, Math.min(cropX, natW - 1));
      const safeY = Math.max(0, Math.min(cropY, natH - 1));
      const safeW = Math.max(1, Math.min(cropW, natW - safeX));
      const safeH = Math.max(1, Math.min(cropH, natH - safeY));
      const canvas = document.createElement('canvas');
      canvas.width = safeW;
      canvas.height = safeH;
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('Canvas unavailable.');
      ctx.drawImage(img, safeX, safeY, safeW, safeH, 0, 0, safeW, safeH);
      setOutputUrl(canvas.toDataURL('image/png'));
      toast(t.tool.successReady, 'success');
    } catch {
      setError('Crop failed.');
    }
  };

  const reset = () => {
    setFile(null);
    setSrcUrl(null);
    setOutputUrl(null);
    setError(null);
  };

  const xPct = natW ? (cropX / natW) * 100 : 0;
  const yPct = natH ? (cropY / natH) * 100 : 0;
  const wPct = natW ? (cropW / natW) * 100 : 100;
  const hPct = natH ? (cropH / natH) * 100 : 100;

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
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {PRESETS.map(([label, ratio]) => (
              <button
                key={label}
                type="button"
                onClick={() => applyPreset(ratio)}
                className="ot-btn-secondary text-xs"
              >
                {label}
              </button>
            ))}
          </div>

          <div className="relative mx-auto w-fit overflow-hidden rounded-lg border border-white/[0.08] bg-[#0B0C10]">
            <img src={srcUrl} alt="Crop source" className="block max-h-96 max-w-full select-none" />
            <div
              className="pointer-events-none absolute border-2 border-[#38BDF8] shadow-[0_0_0_9999px_rgba(0,0,0,0.55)]"
              style={{
                left: `${xPct}%`,
                top: `${yPct}%`,
                width: `${Math.min(100 - xPct, wPct)}%`,
                height: `${Math.min(100 - yPct, hPct)}%`,
              }}
            />
          </div>

          <div className="grid gap-3 rounded-xl border border-white/[0.08] bg-[#12131A] p-4 sm:grid-cols-4">
            <div>
              <label htmlFor="crop-x" className="mb-1 block text-xs text-[#CBD5E1]">X (px)</label>
              <input id="crop-x" type="number" min="0" max={Math.max(0, natW - 1)} value={cropX} onChange={(e) => setCropX(Math.max(0, Math.min(natW - 1, Number(e.target.value))))} className="ot-input w-full font-mono tabular-nums" />
            </div>
            <div>
              <label htmlFor="crop-y" className="mb-1 block text-xs text-[#CBD5E1]">Y (px)</label>
              <input id="crop-y" type="number" min="0" max={Math.max(0, natH - 1)} value={cropY} onChange={(e) => setCropY(Math.max(0, Math.min(natH - 1, Number(e.target.value))))} className="ot-input w-full font-mono tabular-nums" />
            </div>
            <div>
              <label htmlFor="crop-w" className="mb-1 block text-xs text-[#CBD5E1]">Width (px)</label>
              <input id="crop-w" type="number" min="1" max={natW} value={cropW} onChange={(e) => setCropW(Math.max(1, Math.min(natW - cropX, Number(e.target.value))))} className="ot-input w-full font-mono tabular-nums" />
            </div>
            <div>
              <label htmlFor="crop-h" className="mb-1 block text-xs text-[#CBD5E1]">Height (px)</label>
              <input id="crop-h" type="number" min="1" max={natH} value={cropH} onChange={(e) => setCropH(Math.max(1, Math.min(natH - cropY, Number(e.target.value))))} className="ot-input w-full font-mono tabular-nums" />
            </div>
          </div>
        </div>
      )}

      <div className="flex flex-wrap gap-3">
        <button type="button" onClick={handleCrop} disabled={!srcUrl} className="ot-btn-primary">
          Crop Image
        </button>
        <button type="button" onClick={reset} className="ot-btn-secondary inline-flex items-center gap-1.5">
          <RotateCcw className="h-4 w-4" />
          <span>{t.tool.reset}</span>
        </button>
      </div>

      {outputUrl && file && (
        <div className="space-y-3 rounded-xl border border-emerald-500/25 bg-emerald-500/[0.06] p-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="font-mono text-sm font-semibold text-emerald-300 tabular-nums">
              Cropped: {cropW} × {cropH} px
            </p>
            <button
              type="button"
              onClick={() => downloadDataUrl(outputUrl, `${stripExtension(file.name)}-cropped.png`)}
              className="ot-btn-primary inline-flex items-center gap-2"
            >
              <Download className="h-4 w-4" />
              <span>{t.tool.download} PNG</span>
            </button>
          </div>
          <img src={outputUrl} alt="Cropped result" className="mx-auto max-h-72 rounded-lg object-contain" />
        </div>
      )}
    </div>
  );
}
