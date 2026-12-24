'use client';

import { useState } from 'react';
import { Download, Loader2, RotateCcw } from 'lucide-react';
import { FileDropzone } from '@/components/common/FileDropzone';
import { downloadBlob, formatBytes, loadImageElement, readFileAsDataUrl, uint8ArrayToPdfBlob } from '@/lib/utils/file';
import { useApp } from '@/components/providers/AppProvider';

export default function ImagesToPdfTool() {
  const { t, toast } = useApp();
  const [files, setFiles] = useState<File[]>([]);
  const [pageMode, setPageMode] = useState<'fit' | 'a4' | 'letter'>('a4');
  const [margin, setMargin] = useState(24);
  const [error, setError] = useState<string | null>(null);
  const [processing, setProcessing] = useState(false);
  const [result, setResult] = useState<{ blob: Blob; count: number } | null>(null);

  const handleConvert = async () => {
    if (files.length === 0) return;
    setProcessing(true);
    setError(null);
    setResult(null);
    try {
      const { PDFDocument } = await import('pdf-lib');
      const pdf = await PDFDocument.create();
      for (const file of files) {
        let embedded;
        if (file.type === 'image/png') {
          embedded = await pdf.embedPng(await file.arrayBuffer());
        } else if (file.type === 'image/jpeg') {
          embedded = await pdf.embedJpg(await file.arrayBuffer());
        } else {
          // Convert WebP or other raster image to PNG via canvas first
          const dataUrl = await readFileAsDataUrl(file);
          const img = await loadImageElement(dataUrl);
          const canvas = document.createElement('canvas');
          canvas.width = img.naturalWidth;
          canvas.height = img.naturalHeight;
          const ctx = canvas.getContext('2d');
          if (!ctx) throw new Error('Canvas unavailable.');
          ctx.drawImage(img, 0, 0);
          const pngDataUrl = canvas.toDataURL('image/png');
          const base64 = pngDataUrl.split(',')[1];
          const bin = atob(base64);
          const bytes = new Uint8Array(bin.length);
          for (let i = 0; i < bin.length; i += 1) bytes[i] = bin.charCodeAt(i);
          embedded = await pdf.embedPng(bytes);
        }

        const { width: iw, height: ih } = embedded;
        if (pageMode === 'fit') {
          const page = pdf.addPage([iw + margin * 2, ih + margin * 2]);
          page.drawImage(embedded, { x: margin, y: margin, width: iw, height: ih });
        } else {
          const isLandscape = iw > ih;
          const baseW = pageMode === 'a4' ? 595.28 : 612;
          const baseH = pageMode === 'a4' ? 841.89 : 792;
          const pw = isLandscape ? baseH : baseW;
          const ph = isLandscape ? baseW : baseH;
          const maxW = pw - margin * 2;
          const maxH = ph - margin * 2;
          const scale = Math.min(maxW / iw, maxH / ih);
          const dw = iw * scale;
          const dh = ih * scale;
          const page = pdf.addPage([pw, ph]);
          page.drawImage(embedded, {
            x: (pw - dw) / 2,
            y: (ph - dh) / 2,
            width: dw,
            height: dh,
          });
        }
      }
      const bytes = await pdf.save();
      setResult({ blob: uint8ArrayToPdfBlob(bytes), count: pdf.getPageCount() });
      toast(t.tool.successReady, 'success');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to build PDF from images.');
    } finally {
      setProcessing(false);
    }
  };

  const reset = () => {
    setFiles([]);
    setResult(null);
    setError(null);
  };

  return (
    <div className="space-y-6">
      <FileDropzone
        accept={['image/png', 'image/jpeg', 'image/webp', '.png', '.jpg', '.jpeg', '.webp']}
        acceptLabel="PNG, JPEG, WebP"
        multiple
        files={files}
        onFilesAdded={(incoming) => {
          setFiles((prev) => [...prev, ...incoming]);
          setResult(null);
        }}
        onRemoveFile={(idx) => {
          setFiles((prev) => prev.filter((_, i) => i !== idx));
          setResult(null);
        }}
        onClearAll={reset}
        error={error}
        onError={setError}
      />

      {files.length > 0 && (
        <div className="grid gap-4 rounded-xl border border-white/[0.08] bg-[#12131A] p-4 sm:grid-cols-2">
          <div>
            <label htmlFor="img-pdf-size" className="mb-1.5 block text-xs font-medium text-[#CBD5E1]">
              Page size
            </label>
            <select
              id="img-pdf-size"
              value={pageMode}
              onChange={(e) => setPageMode(e.target.value as 'fit' | 'a4' | 'letter')}
              className="ot-input w-full"
            >
              <option value="a4">A4 (Auto orientation)</option>
              <option value="letter">US Letter (Auto orientation)</option>
              <option value="fit">Fit to image size</option>
            </select>
          </div>
          <div>
            <label htmlFor="img-pdf-margin" className="mb-1.5 block text-xs font-medium text-[#CBD5E1]">
              Margin: <span className="font-mono text-[#F8FAFC] tabular-nums">{margin} pt</span>
            </label>
            <input
              id="img-pdf-margin"
              type="range"
              min="0"
              max="72"
              step="4"
              value={margin}
              onChange={(e) => setMargin(Number(e.target.value))}
              className="mt-2 w-full accent-[#8B5CF6]"
            />
          </div>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={handleConvert}
          disabled={files.length === 0 || processing}
          className="ot-btn-primary inline-flex items-center gap-2"
        >
          {processing && <Loader2 className="h-4 w-4 animate-spin" />}
          <span>{processing ? t.tool.processing : 'Create PDF'}</span>
        </button>
        <button type="button" onClick={reset} className="ot-btn-secondary inline-flex items-center gap-1.5">
          <RotateCcw className="h-4 w-4" />
          <span>{t.tool.reset}</span>
        </button>
      </div>

      {result && (
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-emerald-500/25 bg-emerald-500/[0.06] p-4">
          <div className="text-sm tabular-nums">
            <p className="font-semibold text-emerald-300">{t.tool.successReady}</p>
            <p className="mt-0.5 text-xs text-[#CBD5E1]">
              {result.count} page(s) · {formatBytes(result.blob.size)}
            </p>
          </div>
          <button
            type="button"
            onClick={() => downloadBlob(result.blob, 'toolio-images.pdf')}
            className="ot-btn-primary inline-flex items-center gap-2"
          >
            <Download className="h-4 w-4" />
            <span>{t.tool.download} PDF</span>
          </button>
        </div>
      )}
    </div>
  );
}
