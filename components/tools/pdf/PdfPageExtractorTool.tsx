'use client';

import { useState } from 'react';
import { Download, Loader2, RotateCcw } from 'lucide-react';
import { FileDropzone } from '@/components/common/FileDropzone';
import { downloadBlob, formatBytes, stripExtension, uint8ArrayToPdfBlob } from '@/lib/utils/file';
import { useApp } from '@/components/providers/AppProvider';

export default function PdfPageExtractorTool() {
  const { t, toast } = useApp();
  const [file, setFile] = useState<File | null>(null);
  const [totalPages, setTotalPages] = useState(0);
  const [selected, setSelected] = useState<Set<number>>(new Set());
  const [error, setError] = useState<string | null>(null);
  const [processing, setProcessing] = useState(false);
  const [result, setResult] = useState<{ blob: Blob; count: number } | null>(null);

  const handleFile = async (files: File[]) => {
    const f = files[0];
    setError(null);
    setResult(null);
    try {
      const { PDFDocument } = await import('pdf-lib');
      const doc = await PDFDocument.load(await f.arrayBuffer());
      const count = doc.getPageCount();
      setFile(f);
      setTotalPages(count);
      setSelected(new Set(count > 0 ? [1] : []));
    } catch {
      setError('Could not read PDF file.');
      setFile(null);
      setTotalPages(0);
      setSelected(new Set());
    }
  };

  const toggle = (page: number) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(page)) next.delete(page);
      else next.add(page);
      return next;
    });
    setResult(null);
  };

  const handleExtract = async () => {
    if (!file || selected.size === 0) {
      setError('Select at least one page to extract.');
      return;
    }
    setProcessing(true);
    setError(null);
    try {
      const sorted = Array.from(selected).sort((a, b) => a - b);
      const { PDFDocument } = await import('pdf-lib');
      const src = await PDFDocument.load(await file.arrayBuffer());
      const out = await PDFDocument.create();
      const copied = await out.copyPages(src, sorted.map((p) => p - 1));
      copied.forEach((p) => out.addPage(p));
      const bytes = await out.save();
      setResult({ blob: uint8ArrayToPdfBlob(bytes), count: sorted.length });
      toast(t.tool.successReady, 'success');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Extraction failed.');
    } finally {
      setProcessing(false);
    }
  };

  const reset = () => {
    setFile(null);
    setTotalPages(0);
    setSelected(new Set());
    setResult(null);
    setError(null);
  };

  return (
    <div className="space-y-6">
      <FileDropzone
        accept={['application/pdf', '.pdf']}
        acceptLabel="PDF"
        files={file ? [file] : []}
        onFilesAdded={handleFile}
        onRemoveFile={reset}
        error={error}
        onError={setError}
      />

      {file && totalPages > 0 && (
        <div className="space-y-3 rounded-xl border border-white/[0.08] bg-[#12131A] p-4">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="text-[#CBD5E1] tabular-nums">
              Selected: <strong className="font-mono text-[#F8FAFC]">{selected.size}</strong> / {totalPages}
            </span>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setSelected(new Set(Array.from({ length: totalPages }, (_, i) => i + 1)))}
                className="text-[#38BDF8] hover:underline"
              >
                Select all
              </button>
              <button
                type="button"
                onClick={() => setSelected(new Set(Array.from({ length: totalPages }, (_, i) => i + 1).filter((n) => n % 2 === 1)))}
                className="text-[#94A3B8] hover:text-[#F8FAFC]"
              >
                Odd
              </button>
              <button
                type="button"
                onClick={() => setSelected(new Set(Array.from({ length: totalPages }, (_, i) => i + 1).filter((n) => n % 2 === 0)))}
                className="text-[#94A3B8] hover:text-[#F8FAFC]"
              >
                Even
              </button>
              <button type="button" onClick={() => setSelected(new Set())} className="text-[#94A3B8] hover:text-[#F8FAFC]">
                None
              </button>
            </div>
          </div>

          <div className="grid max-h-60 grid-cols-6 gap-2 overflow-y-auto sm:grid-cols-10">
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => {
              const active = selected.has(page);
              return (
                <button
                  key={page}
                  type="button"
                  onClick={() => toggle(page)}
                  aria-pressed={active}
                  className={`rounded-lg border py-2 font-mono text-xs font-medium tabular-nums transition-colors ${
                    active
                      ? 'border-[#8B5CF6] bg-[#8B5CF6]/20 text-[#F8FAFC]'
                      : 'border-white/[0.08] bg-[#191A23] text-[#94A3B8] hover:text-[#F8FAFC]'
                  }`}
                >
                  {page}
                </button>
              );
            })}
          </div>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={handleExtract}
          disabled={!file || selected.size === 0 || processing}
          className="ot-btn-primary inline-flex items-center gap-2"
        >
          {processing && <Loader2 className="h-4 w-4 animate-spin" />}
          <span>{processing ? t.tool.processing : 'Extract Selected Pages'}</span>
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
            <p className="mt-0.5 text-xs text-[#CBD5E1]">
              {result.count} page(s) · {formatBytes(result.blob.size)}
            </p>
          </div>
          <button
            type="button"
            onClick={() => downloadBlob(result.blob, `${stripExtension(file.name)}-extracted.pdf`)}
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
