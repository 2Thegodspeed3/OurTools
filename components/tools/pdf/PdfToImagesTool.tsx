'use client';

import { useState } from 'react';
import { Download, Loader2, RotateCcw } from 'lucide-react';
import { FileDropzone } from '@/components/common/FileDropzone';
import { downloadDataUrl, stripExtension } from '@/lib/utils/file';
import { useApp } from '@/components/providers/AppProvider';

interface RenderedPage {
  pageNumber: number;
  dataUrl: string;
  width: number;
  height: number;
}

export default function PdfToImagesTool() {
  const { t, toast } = useApp();
  const [file, setFile] = useState<File | null>(null);
  const [format, setFormat] = useState<'image/png' | 'image/jpeg'>('image/png');
  const [scale, setScale] = useState(1.5);
  const [error, setError] = useState<string | null>(null);
  const [processing, setProcessing] = useState(false);
  const [pages, setPages] = useState<RenderedPage[]>([]);

  const handleRender = async () => {
    if (!file) return;
    setProcessing(true);
    setError(null);
    setPages([]);
    try {
      const pdfjsLib = await import('pdfjs-dist');
      pdfjsLib.GlobalWorkerOptions.workerSrc = '/pdf.worker.min.mjs';

      const data = new Uint8Array(await file.arrayBuffer());
      const pdf = await pdfjsLib.getDocument({ data }).promise;
      const rendered: RenderedPage[] = [];
      const maxPages = Math.min(pdf.numPages, 30);

      for (let i = 1; i <= maxPages; i += 1) {
        const page = await pdf.getPage(i);
        const viewport = page.getViewport({ scale });
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        if (!ctx) throw new Error('Canvas context unavailable.');
        canvas.width = Math.floor(viewport.width);
        canvas.height = Math.floor(viewport.height);
        await page.render({ canvasContext: ctx, viewport, canvas }).promise;
        rendered.push({
          pageNumber: i,
          dataUrl: canvas.toDataURL(format, format === 'image/jpeg' ? 0.92 : undefined),
          width: canvas.width,
          height: canvas.height,
        });
      }
      setPages(rendered);
      toast(`Rendered ${rendered.length} page(s).`, 'success');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to render PDF pages.');
    } finally {
      setProcessing(false);
    }
  };

  const reset = () => {
    setFile(null);
    setPages([]);
    setError(null);
  };

  const ext = format === 'image/png' ? 'png' : 'jpg';

  return (
    <div className="space-y-6">
      <FileDropzone
        accept={['application/pdf', '.pdf']}
        acceptLabel="PDF"
        files={file ? [file] : []}
        onFilesAdded={(files) => {
          setFile(files[0]);
          setPages([]);
        }}
        onRemoveFile={reset}
        error={error}
        onError={setError}
      />

      {file && (
        <div className="grid gap-4 rounded-xl border border-white/[0.08] bg-[#12131A] p-4 sm:grid-cols-2">
          <div>
            <label htmlFor="pdf-img-format" className="mb-1.5 block text-xs font-medium text-[#CBD5E1]">
              Output format
            </label>
            <select
              id="pdf-img-format"
              value={format}
              onChange={(e) => setFormat(e.target.value as 'image/png' | 'image/jpeg')}
              className="ot-input w-full"
            >
              <option value="image/png">PNG (Lossless)</option>
              <option value="image/jpeg">JPEG (Smaller file)</option>
            </select>
          </div>
          <div>
            <label htmlFor="pdf-img-scale" className="mb-1.5 block text-xs font-medium text-[#CBD5E1]">
              Render scale: <span className="font-mono text-[#F8FAFC] tabular-nums">{scale}x</span>
            </label>
            <input
              id="pdf-img-scale"
              type="range"
              min="1"
              max="3"
              step="0.5"
              value={scale}
              onChange={(e) => setScale(Number(e.target.value))}
              className="mt-2 w-full accent-[#8B5CF6]"
            />
          </div>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={handleRender}
          disabled={!file || processing}
          className="ot-btn-primary inline-flex items-center gap-2"
        >
          {processing && <Loader2 className="h-4 w-4 animate-spin" />}
          <span>{processing ? t.tool.processing : 'Convert PDF to Images'}</span>
        </button>
        <button type="button" onClick={reset} className="ot-btn-secondary inline-flex items-center gap-1.5">
          <RotateCcw className="h-4 w-4" />
          <span>{t.tool.reset}</span>
        </button>
      </div>

      {pages.length > 0 && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {pages.map((page) => (
            <div key={page.pageNumber} className="overflow-hidden rounded-xl border border-white/[0.08] bg-[#12131A]">
              <div className="aspect-[3/4] overflow-hidden bg-[#0B0C10]">
                <img
                  src={page.dataUrl}
                  alt={`PDF page ${page.pageNumber}`}
                  className="h-full w-full object-contain"
                />
              </div>
              <div className="flex items-center justify-between gap-2 px-3.5 py-2.5 text-xs">
                <span className="font-mono text-[#94A3B8] tabular-nums">
                  Page {page.pageNumber} · {page.width}×{page.height}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    downloadDataUrl(
                      page.dataUrl,
                      `${stripExtension(file?.name ?? 'document')}-page-${page.pageNumber}.${ext}`
                    )
                  }
                  className="inline-flex items-center gap-1 font-medium text-[#38BDF8] hover:underline"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>{ext.toUpperCase()}</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
