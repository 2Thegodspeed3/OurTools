'use client';

import React, { useEffect, useState } from 'react';
import { ZoomIn } from 'lucide-react';
import { FileDropzone } from '@/components/common/FileDropzone';
import { ProcessingPanel, type ProcessingState } from '@/components/common/ProcessingPanel';
import { useApp } from '@/components/providers/AppProvider';
import { downloadBlob, loadImageElement, stripExtension } from '@/lib/utils/file';
import { getUpscaleDimensions } from '@/lib/utils/media-math';

export default function ImageUpscalerTool() {
  const { locale, recordProcessing, toast } = useApp();
  const [files, setFiles] = useState<File[]>([]);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [scale, setScale] = useState<2 | 3 | 4>(2);
  const [sharpen, setSharpen] = useState(true);
  const [targetInfo, setTargetInfo] = useState<{ width: number; height: number; capped: boolean } | null>(null);
  const [status, setStatus] = useState<ProcessingState>('idle');
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [elapsedMs, setElapsedMs] = useState<number | null>(null);
  const [outputBlob, setOutputBlob] = useState<Blob | null>(null);
  const [outputUrl, setOutputUrl] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  useEffect(() => {
    return () => {
      if (outputUrl) URL.revokeObjectURL(outputUrl);
    };
  }, [outputUrl]);

  const resetOutput = () => {
    setOutputUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return null;
    });
    setOutputBlob(null);
    setStatus('idle');
    setProgress(0);
    setError(null);
  };

  const handleUpscale = async () => {
    const file = files[0];
    if (!file || !previewUrl) return;
    resetOutput();
    const start = Date.now();
    setStartedAt(start);
    setStatus('processing');
    setProgress(20);
    try {
      const img = await loadImageElement(previewUrl);
      const dims = getUpscaleDimensions(img.naturalWidth, img.naturalHeight, scale, 4096);
      setTargetInfo(dims);

      const canvas = document.createElement('canvas');
      canvas.width = dims.width;
      canvas.height = dims.height;
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('Canvas unavailable.');
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(img, 0, 0, dims.width, dims.height);

      if (sharpen) {
        setProgress(65);
        const src = ctx.getImageData(0, 0, dims.width, dims.height);
        const out = ctx.createImageData(dims.width, dims.height);
        const d = src.data;
        const o = out.data;
        const w = dims.width;
        const h = dims.height;
        const amount = 0.25;
        for (let y = 1; y < h - 1; y++) {
          for (let x = 1; x < w - 1; x++) {
            const idx = (y * w + x) * 4;
            for (let c = 0; c < 3; c++) {
              const lap =
                d[idx + c] * 5 -
                d[idx - 4 + c] -
                d[idx + 4 + c] -
                d[idx - w * 4 + c] -
                d[idx + w * 4 + c];
              o[idx + c] = Math.max(0, Math.min(255, Math.round(d[idx + c] * (1 - amount) + lap * amount)));
            }
            o[idx + 3] = d[idx + 3];
          }
        }
        ctx.putImageData(out, 0, 0);
      }

      setProgress(90);
      const blob = await new Promise<Blob>((resolve, reject) => {
        canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('Export failed.'))), 'image/png');
      });
      const elapsed = Date.now() - start;
      setElapsedMs(elapsed);
      setOutputBlob(blob);
      setOutputUrl(URL.createObjectURL(blob));
      setProgress(100);
      setStatus('done');
      recordProcessing({
        toolId: 'image-upscaler',
        fileName: file.name,
        inputSize: file.size,
        outputSize: blob.size,
        durationMs: elapsed,
        status: 'success',
      });
      toast(locale === 'km' ? 'បានពង្រីករូបភាពរួចរាល់!' : 'Image upscaled!', 'success');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upscaling failed.');
      setStatus('error');
    }
  };

  const file = files[0];
  const outName = file ? `${stripExtension(file.name)}-${scale}x.png` : `toolio-upscaled.png`;

  return (
    <div className="space-y-5">
      <FileDropzone
        accept={['image/png', 'image/jpeg', 'image/webp']}
        acceptLabel="PNG, JPG, WebP"
        maxSizeMB={15}
        files={files}
        onFilesAdded={(incoming) => {
          const f = incoming[0];
          if (!f) return;
          resetOutput();
          if (previewUrl) URL.revokeObjectURL(previewUrl);
          setFiles([f]);
          setPreviewUrl(URL.createObjectURL(f));
          setTargetInfo(null);
        }}
        onRemoveFile={() => {
          resetOutput();
          if (previewUrl) URL.revokeObjectURL(previewUrl);
          setPreviewUrl(null);
          setFiles([]);
          setTargetInfo(null);
        }}
      />

      {file && (
        <div className="grid gap-4 rounded-xl border border-white/[0.08] bg-[#12131A] p-4 sm:grid-cols-2">
          <label className="space-y-1.5 text-xs text-[#CBD5E1]">
            <span>{locale === 'km' ? 'កម្រិតពង្រីក' : 'Upscale factor'}</span>
            <select value={scale} onChange={(e) => setScale(Number(e.target.value) as 2 | 3 | 4)} className="ot-input h-10 w-full text-sm">
              <option value={2}>2×</option>
              <option value={3}>3×</option>
              <option value={4}>4× (capped at 4096 px)</option>
            </select>
          </label>
          <label className="flex items-center gap-2 self-end pb-2 text-xs text-[#CBD5E1] cursor-pointer">
            <input type="checkbox" checked={sharpen} onChange={(e) => setSharpen(e.target.checked)} className="accent-[#38BDF8]" />
            <span>{locale === 'km' ? 'បង្កើនភាពមុតស្រួច (Sharpen)' : 'Apply gentle sharpening'}</span>
          </label>
        </div>
      )}

      {file && (
        <button type="button" disabled={status === 'processing'} onClick={handleUpscale} className="ot-btn-primary inline-flex items-center gap-2 disabled:opacity-50">
          <ZoomIn className="h-4 w-4" />
          <span>{locale === 'km' ? `ពង្រីក ${scale}×` : `Upscale ${scale}×`}</span>
        </button>
      )}

      {targetInfo && (
        <p className="font-mono text-xs text-[#94A3B8]">
          {locale === 'km' ? 'ទំហំថ្មី៖' : 'Output dimensions:'} {targetInfo.width} × {targetInfo.height} px
          {targetInfo.capped ? ' (capped at 4096 px for memory safety)' : ''}
        </p>
      )}

      <ProcessingPanel
        status={status}
        progress={progress}
        error={error}
        startedAt={startedAt}
        elapsedMs={elapsedMs}
        inputSize={file?.size}
        outputSize={outputBlob?.size}
        outputName={outName}
        onReset={resetOutput}
        onDownload={() => outputBlob && downloadBlob(outputBlob, outName)}
      />

      {outputUrl && (
        <div className="rounded-xl border border-emerald-500/20 bg-[#12131A] p-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={outputUrl} alt="Upscaled preview" className="mx-auto max-h-[340px] rounded object-contain" />
        </div>
      )}
    </div>
  );
}
