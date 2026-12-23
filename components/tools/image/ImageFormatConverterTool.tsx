'use client';

import { useState } from 'react';
import { Download, RotateCcw } from 'lucide-react';
import { FileDropzone } from '@/components/common/FileDropzone';
import { downloadBlob, formatBytes, loadImageElement, readFileAsDataUrl, stripExtension } from '@/lib/utils/file';
import { useApp } from '@/components/providers/AppProvider';

export default function ImageFormatConverterTool() {
  const { t, toast } = useApp();
  const [file, setFile] = useState<File | null>(null);
  const [format, setFormat] = useState<'image/png' | 'image/jpeg' | 'image/webp'>('image/webp');
  const [quality, setQuality] = useState(0.9);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{ blob: Blob; ext: string } | null>(null);

  const handleConvert = async () => {
    if (!file) return;
    setError(null);
    setResult(null);
    try {
      const url = await readFileAsDataUrl(file);
      const img = await loadImageElement(url);
      const canvas = document.createElement('canvas');
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('Canvas unavailable.');
      if (format === 'image/jpeg') {
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }
      ctx.drawImage(img, 0, 0);
      const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob(resolve, format, format === 'image/png' ? undefined : quality)
      );
      if (!blob) throw new Error('Conversion failed.');
      const ext = format === 'image/png' ? 'png' : format === 'image/webp' ? 'webp' : 'jpg';
      setResult({ blob, ext });
      toast(t.tool.successReady, 'success');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Conversion failed.');
    }
  };

  const reset = () => {
    setFile(null);
    setResult(null);
    setError(null);
  };

  return (
    <div className="space-y-6">
      <FileDropzone
        accept={['image/png', 'image/jpeg', 'image/webp', 'image/gif', '.png', '.jpg', '.jpeg', '.webp', '.gif']}
        acceptLabel="PNG, JPEG, WebP, GIF"
        files={file ? [file] : []}
        onFilesAdded={(files) => {
          setFile(files[0]);
          setResult(null);
        }}
        onRemoveFile={reset}
        error={error}
        onError={setError}
      />

      {file && (
        <div className="grid gap-4 rounded-xl border border-white/[0.08] bg-[#12131A] p-4 sm:grid-cols-2">
          <div>
            <label htmlFor="conv-fmt" className="mb-1.5 block text-xs font-medium text-[#CBD5E1]">Target format</label>
            <select
              id="conv-fmt"
              value={format}
              onChange={(e) => setFormat(e.target.value as 'image/png' | 'image/jpeg' | 'image/webp')}
              className="ot-input w-full"
            >
              <option value="image/webp">WebP</option>
              <option value="image/png">PNG</option>
              <option value="image/jpeg">JPEG</option>
            </select>
          </div>
          {format !== 'image/png' && (
            <div>
              <label htmlFor="conv-q" className="mb-1.5 block text-xs font-medium text-[#CBD5E1]">
                Quality: <span className="font-mono text-[#F8FAFC] tabular-nums">{Math.round(quality * 100)}%</span>
              </label>
              <input
                id="conv-q"
                type="range"
                min="0.1"
                max="1"
                step="0.05"
                value={quality}
                onChange={(e) => setQuality(Number(e.target.value))}
                className="mt-2 w-full accent-[#8B5CF6]"
              />
            </div>
          )}
        </div>
      )}

      <div className="flex flex-wrap gap-3">
        <button type="button" onClick={handleConvert} disabled={!file} className="ot-btn-primary">
          Convert Format
        </button>
        <button type="button" onClick={reset} className="ot-btn-secondary inline-flex items-center gap-1.5">
          <RotateCcw className="h-4 w-4" />
          <span>{t.tool.reset}</span>
        </button>
      </div>

      {result && file && (
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-emerald-500/25 bg-emerald-500/[0.06] p-4">
          <div className="text-sm tabular-nums">
            <p className="font-semibold text-emerald-300">{t.tool.successReady}</p>
            <p className="mt-0.5 font-mono text-xs text-[#CBD5E1]">
              {formatBytes(file.size)} → {formatBytes(result.blob.size)} (.{result.ext})
            </p>
          </div>
          <button
            type="button"
            onClick={() => downloadBlob(result.blob, `${stripExtension(file.name)}.${result.ext}`)}
            className="ot-btn-primary inline-flex items-center gap-2"
          >
            <Download className="h-4 w-4" />
            <span>{t.tool.download} {result.ext.toUpperCase()}</span>
          </button>
        </div>
      )}
    </div>
  );
}
