'use client';

import { useState } from 'react';
import { Download, Loader2, RotateCcw } from 'lucide-react';
import { FileDropzone } from '@/components/common/FileDropzone';
import { downloadBlob, formatBytes, stripExtension } from '@/lib/utils/file';
import { useApp } from '@/components/providers/AppProvider';

export default function ImageCompressorTool() {
  const { t, toast } = useApp();
  const [file, setFile] = useState<File | null>(null);
  const [quality, setQuality] = useState(0.75);
  const [maxDimension, setMaxDimension] = useState(1920);
  const [error, setError] = useState<string | null>(null);
  const [processing, setProcessing] = useState(false);
  const [result, setResult] = useState<{ blob: Blob; previewUrl: string; savedPct: number } | null>(null);

  const cleanupResult = () => {
    if (result?.previewUrl) URL.revokeObjectURL(result.previewUrl);
  };

  const handleCompress = async () => {
    if (!file) return;
    setProcessing(true);
    setError(null);
    cleanupResult();
    setResult(null);
    try {
      const { default: imageCompression } = await import('browser-image-compression');
      const compressed = await imageCompression(file, {
        maxSizeMB: Math.max(0.05, (file.size / (1024 * 1024)) * quality),
        maxWidthOrHeight: maxDimension,
        initialQuality: quality,
        useWebWorker: true,
      });
      const previewUrl = URL.createObjectURL(compressed);
      const savedPct = Math.round(((file.size - compressed.size) / file.size) * 100);
      setResult({ blob: compressed, previewUrl, savedPct });
      toast(t.tool.successReady, 'success');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Image compression failed.');
    } finally {
      setProcessing(false);
    }
  };

  const reset = () => {
    cleanupResult();
    setFile(null);
    setResult(null);
    setError(null);
  };

  return (
    <div className="space-y-6">
      <FileDropzone
        accept={['image/jpeg', 'image/png', 'image/webp', '.jpg', '.jpeg', '.png', '.webp']}
        acceptLabel="JPEG, PNG, WebP"
        files={file ? [file] : []}
        onFilesAdded={(files) => {
          cleanupResult();
          setFile(files[0]);
          setResult(null);
        }}
        onRemoveFile={reset}
        error={error}
        onError={setError}
      />

      {file && (
        <div className="grid gap-5 rounded-xl border border-white/[0.08] bg-[#12131A] p-4 sm:grid-cols-2">
          <div>
            <label htmlFor="img-comp-q" className="mb-1.5 block text-xs font-medium text-[#CBD5E1]">
              Quality: <span className="font-mono text-[#F8FAFC] tabular-nums">{Math.round(quality * 100)}%</span>
            </label>
            <input
              id="img-comp-q"
              type="range"
              min="0.1"
              max="0.95"
              step="0.05"
              value={quality}
              onChange={(e) => setQuality(Number(e.target.value))}
              className="mt-2 w-full accent-[#8B5CF6]"
            />
          </div>
          <div>
            <label htmlFor="img-comp-dim" className="mb-1.5 block text-xs font-medium text-[#CBD5E1]">
              Max width/height (px)
            </label>
            <input
              id="img-comp-dim"
              type="number"
              min="200"
              max="8000"
              value={maxDimension}
              onChange={(e) => setMaxDimension(Math.max(200, Number(e.target.value) || 1920))}
              className="ot-input w-full font-mono tabular-nums"
            />
          </div>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={handleCompress}
          disabled={!file || processing}
          className="ot-btn-primary inline-flex items-center gap-2"
        >
          {processing && <Loader2 className="h-4 w-4 animate-spin" />}
          <span>{processing ? t.tool.processing : 'Compress Image'}</span>
        </button>
        <button type="button" onClick={reset} className="ot-btn-secondary inline-flex items-center gap-1.5">
          <RotateCcw className="h-4 w-4" />
          <span>{t.tool.reset}</span>
        </button>
      </div>

      {result && file && (
        <div className="space-y-4 rounded-xl border border-emerald-500/25 bg-emerald-500/[0.06] p-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="text-sm tabular-nums">
              <p className="font-semibold text-emerald-300">
                {result.savedPct > 0
                  ? `Saved ${result.savedPct}% (${formatBytes(file.size)} → ${formatBytes(result.blob.size)})`
                  : `Output: ${formatBytes(result.blob.size)} (original: ${formatBytes(file.size)})`}
              </p>
            </div>
            <button
              type="button"
              onClick={() => downloadBlob(result.blob, `${stripExtension(file.name)}-compressed.${file.type === 'image/png' ? 'png' : file.type === 'image/webp' ? 'webp' : 'jpg'}`)}
              className="ot-btn-primary inline-flex items-center gap-2"
            >
              <Download className="h-4 w-4" />
              <span>{t.tool.download}</span>
            </button>
          </div>
          <div className="overflow-hidden rounded-lg border border-white/[0.08] bg-[#0B0C10]">
            <img src={result.previewUrl} alt="Compressed preview" className="mx-auto max-h-80 object-contain" />
          </div>
        </div>
      )}
    </div>
  );
}
