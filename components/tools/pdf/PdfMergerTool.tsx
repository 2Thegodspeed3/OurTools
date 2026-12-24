'use client';

import { useState } from 'react';
import { ArrowDown, ArrowUp, Download, Loader2, RotateCcw } from 'lucide-react';
import { FileDropzone } from '@/components/common/FileDropzone';
import { downloadBlob, formatBytes, uint8ArrayToPdfBlob } from '@/lib/utils/file';
import { useApp } from '@/components/providers/AppProvider';

export default function PdfMergerTool() {
  const { t, locale, toast } = useApp();
  const [files, setFiles] = useState<File[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [processing, setProcessing] = useState(false);
  const [result, setResult] = useState<{ blob: Blob; pageCount: number } | null>(null);

  const moveFile = (index: number, delta: number) => {
    setFiles((prev) => {
      const next = [...prev];
      const target = index + delta;
      if (target < 0 || target >= next.length) return prev;
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
    setResult(null);
  };

  const handleMerge = async () => {
    if (files.length < 2) {
      setError(locale === 'km' ? 'សូមបន្ថែមឯកសារ PDF យ៉ាងតិច ២។' : 'Add at least 2 PDF files to merge.');
      return;
    }
    setProcessing(true);
    setError(null);
    setResult(null);
    try {
      const { PDFDocument } = await import('pdf-lib');
      const merged = await PDFDocument.create();
      for (const file of files) {
        const buffer = await file.arrayBuffer();
        const doc = await PDFDocument.load(buffer, { ignoreEncryption: false });
        const copied = await merged.copyPages(doc, doc.getPageIndices());
        copied.forEach((page) => merged.addPage(page));
      }
      const bytes = await merged.save();
      const blob = uint8ArrayToPdfBlob(bytes);
      setResult({ blob, pageCount: merged.getPageCount() });
      toast(t.tool.successReady, 'success');
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Could not merge PDF files. Ensure none are password-protected or corrupted.'
      );
    } finally {
      setProcessing(false);
    }
  };

  const reset = () => {
    setFiles([]);
    setError(null);
    setResult(null);
  };

  return (
    <div className="space-y-6">
      <FileDropzone
        accept={['application/pdf', '.pdf']}
        acceptLabel="PDF"
        multiple
        maxSizeMB={80}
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

      {files.length > 1 && (
        <div className="space-y-2">
          <p className="text-xs font-medium text-[#94A3B8]">
            {locale === 'km' ? 'លំដាប់ឯកសារ (លើទៅក្រោម)' : 'Merge order (top to bottom)'}
          </p>
          <div className="divide-y divide-white/[0.06] rounded-lg border border-white/[0.08] bg-[#12131A]">
            {files.map((file, idx) => (
              <div key={`${file.name}-${idx}`} className="flex items-center justify-between gap-2 px-3 py-2 text-xs">
                <span className="truncate text-[#CBD5E1]">
                  <span className="mr-2 font-mono text-[#64748B] tabular-nums">{idx + 1}.</span>
                  {file.name}
                </span>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => moveFile(idx, -1)}
                    aria-label={`Move ${file.name} up`}
                    className="rounded p-1 text-[#94A3B8] hover:bg-white/5 hover:text-[#F8FAFC] disabled:opacity-30"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === files.length - 1}
                    onClick={() => moveFile(idx, 1)}
                    aria-label={`Move ${file.name} down`}
                    className="rounded p-1 text-[#94A3B8] hover:bg-white/5 hover:text-[#F8FAFC] disabled:opacity-30"
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={handleMerge}
          disabled={files.length < 2 || processing}
          className="ot-btn-primary inline-flex items-center gap-2"
        >
          {processing && <Loader2 className="h-4 w-4 animate-spin" />}
          <span>{processing ? t.tool.processing : locale === 'km' ? 'បញ្ចូល PDF' : 'Merge PDFs'}</span>
        </button>
        <button type="button" onClick={reset} className="ot-btn-secondary inline-flex items-center gap-1.5">
          <RotateCcw className="h-4 w-4" />
          <span>{t.tool.reset}</span>
        </button>
      </div>

      {result && (
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-emerald-500/25 bg-emerald-500/[0.06] p-4">
          <div className="text-sm">
            <p className="font-semibold text-emerald-300">{t.tool.successReady}</p>
            <p className="mt-0.5 text-xs text-[#CBD5E1] tabular-nums">
              {result.pageCount} pages · {formatBytes(result.blob.size)}
            </p>
          </div>
          <button
            type="button"
            onClick={() => downloadBlob(result.blob, 'toolio-merged.pdf')}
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
