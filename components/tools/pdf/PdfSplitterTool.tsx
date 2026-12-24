'use client';

import { useState } from 'react';
import { Download, Loader2, RotateCcw } from 'lucide-react';
import { FileDropzone } from '@/components/common/FileDropzone';
import { downloadBlob, formatBytes, stripExtension, uint8ArrayToPdfBlob } from '@/lib/utils/file';
import { parsePageRange } from '@/lib/utils/text-math';
import { useApp } from '@/components/providers/AppProvider';

export default function PdfSplitterTool() {
  const { t, toast } = useApp();
  const [file, setFile] = useState<File | null>(null);
  const [totalPages, setTotalPages] = useState<number>(0);
  const [range, setRange] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [processing, setProcessing] = useState(false);
  const [result, setResult] = useState<{ blob: Blob; pages: number[] } | null>(null);

  const handleFile = async (files: File[]) => {
    const f = files[0];
    setError(null);
    setResult(null);
    try {
      const { PDFDocument } = await import('pdf-lib');
      const buf = await f.arrayBuffer();
      const doc = await PDFDocument.load(buf);
      const count = doc.getPageCount();
      setFile(f);
      setTotalPages(count);
      setRange(count > 1 ? `1-${Math.min(count, 2)}` : '1');
    } catch {
      setError('Could not read PDF. Ensure it is valid and not password-protected.');
      setFile(null);
      setTotalPages(0);
    }
  };

  const handleSplit = async () => {
    if (!file) return;
    const parsed = parsePageRange(range, totalPages);
    if (parsed.error) {
      setError(parsed.error);
      return;
    }
    setProcessing(true);
    setError(null);
    setResult(null);
    try {
      const { PDFDocument } = await import('pdf-lib');
      const srcBuf = await file.arrayBuffer();
      const src = await PDFDocument.load(srcBuf);
      const out = await PDFDocument.create();
      const copied = await out.copyPages(
        src,
        parsed.pages.map((p) => p - 1)
      );
      copied.forEach((p) => out.addPage(p));
      const bytes = await out.save();
      setResult({ blob: uint8ArrayToPdfBlob(bytes), pages: parsed.pages });
      toast(t.tool.successReady, 'success');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to split PDF.');
    } finally {
      setProcessing(false);
    }
  };

  const reset = () => {
    setFile(null);
    setTotalPages(0);
    setRange('');
    setError(null);
    setResult(null);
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
          <p className="text-xs text-[#94A3B8] tabular-nums">
            Total pages detected: <span className="font-mono font-semibold text-[#F8FAFC]">{totalPages}</span>
          </p>
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end">
            <div className="flex-1">
              <label htmlFor="split-range" className="mb-1.5 block text-xs font-medium text-[#CBD5E1]">
                Page range (e.g., 1-3, 5)
              </label>
              <input
                id="split-range"
                type="text"
                value={range}
                onChange={(e) => {
                  setRange(e.target.value);
                  setError(null);
                }}
                placeholder={`1-${totalPages}`}
                className="ot-input w-full font-mono"
              />
            </div>
            <button
              type="button"
              onClick={handleSplit}
              disabled={processing}
              className="ot-btn-primary inline-flex items-center gap-2 whitespace-nowrap"
            >
              {processing && <Loader2 className="h-4 w-4 animate-spin" />}
              <span>{processing ? t.tool.processing : 'Split PDF'}</span>
            </button>
            <button type="button" onClick={reset} className="ot-btn-secondary inline-flex items-center gap-1.5">
              <RotateCcw className="h-4 w-4" />
              <span>{t.tool.reset}</span>
            </button>
          </div>
        </div>
      )}

      {result && file && (
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-emerald-500/25 bg-emerald-500/[0.06] p-4">
          <div className="text-sm">
            <p className="font-semibold text-emerald-300">{t.tool.successReady}</p>
            <p className="mt-0.5 text-xs text-[#CBD5E1] tabular-nums">
              Extracted {result.pages.length} page(s) ({result.pages.join(', ')}) · {formatBytes(result.blob.size)}
            </p>
          </div>
          <button
            type="button"
            onClick={() => downloadBlob(result.blob, `${stripExtension(file.name)}-split.pdf`)}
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
