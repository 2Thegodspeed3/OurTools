'use client';

import { useState } from 'react';
import { Download, Info, Loader2, RotateCcw } from 'lucide-react';
import { FileDropzone } from '@/components/common/FileDropzone';
import { downloadBlob, formatBytes, stripExtension, uint8ArrayToPdfBlob } from '@/lib/utils/file';
import { useApp } from '@/components/providers/AppProvider';

export default function PdfCompressorTool() {
  const { t, toast } = useApp();
  const [file, setFile] = useState<File | null>(null);
  const [stripMetadata, setStripMetadata] = useState(true);
  const [useObjectStreams, setUseObjectStreams] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [processing, setProcessing] = useState(false);
  const [result, setResult] = useState<{ blob: Blob; originalSize: number; savedBytes: number } | null>(null);

  const handleCompress = async () => {
    if (!file) return;
    setProcessing(true);
    setError(null);
    setResult(null);
    try {
      const { PDFDocument } = await import('pdf-lib');
      const buf = await file.arrayBuffer();
      const src = await PDFDocument.load(buf);
      const cleanDoc = await PDFDocument.create();
      const copied = await cleanDoc.copyPages(src, src.getPageIndices());
      copied.forEach((p) => cleanDoc.addPage(p));

      if (!stripMetadata) {
        if (src.getTitle()) cleanDoc.setTitle(src.getTitle()!);
        if (src.getAuthor()) cleanDoc.setAuthor(src.getAuthor()!);
        if (src.getSubject()) cleanDoc.setSubject(src.getSubject()!);
      } else {
        cleanDoc.setTitle('');
        cleanDoc.setAuthor('');
        cleanDoc.setSubject('');
        cleanDoc.setKeywords([]);
        cleanDoc.setProducer('');
        cleanDoc.setCreator('');
      }

      const bytes = await cleanDoc.save({ useObjectStreams });
      const blob = uint8ArrayToPdfBlob(bytes);
      setResult({
        blob,
        originalSize: file.size,
        savedBytes: file.size - blob.size,
      });
      toast('Optimization finished.', 'success');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to process PDF.');
    } finally {
      setProcessing(false);
    }
  };

  const reset = () => {
    setFile(null);
    setError(null);
    setResult(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-start gap-3 rounded-xl border border-white/[0.08] bg-[#12131A] p-4 text-xs leading-relaxed text-[#94A3B8]">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#38BDF8]" />
        <p>
          Browser-only PDF optimization rebuilds object streams and removes unused structures and optional metadata without uploading your document. Because embedded JPEG/PNG images inside PDFs are preserved verbatim to keep text and vector crispness intact, already-optimized image-heavy PDFs may show modest reductions or remain similar in size.
        </p>
      </div>

      <FileDropzone
        accept={['application/pdf', '.pdf']}
        acceptLabel="PDF"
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
        <div className="flex flex-wrap gap-6 rounded-xl border border-white/[0.08] bg-[#12131A] p-4 text-sm text-[#CBD5E1]">
          <label className="inline-flex cursor-pointer items-center gap-2">
            <input
              type="checkbox"
              checked={useObjectStreams}
              onChange={(e) => setUseObjectStreams(e.target.checked)}
              className="h-4 w-4 accent-[#8B5CF6]"
            />
            <span>Pack objects with compressed streams</span>
          </label>
          <label className="inline-flex cursor-pointer items-center gap-2">
            <input
              type="checkbox"
              checked={stripMetadata}
              onChange={(e) => setStripMetadata(e.target.checked)}
              className="h-4 w-4 accent-[#8B5CF6]"
            />
            <span>Strip document metadata</span>
          </label>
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
          <span>{processing ? t.tool.processing : 'Optimize PDF'}</span>
        </button>
        <button type="button" onClick={reset} className="ot-btn-secondary inline-flex items-center gap-1.5">
          <RotateCcw className="h-4 w-4" />
          <span>{t.tool.reset}</span>
        </button>
      </div>

      {result && file && (
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-white/[0.12] bg-[#12131A] p-4">
          <div className="text-sm tabular-nums">
            <p className="font-semibold text-[#F8FAFC]">
              {result.savedBytes > 0
                ? `Reduced by ${formatBytes(result.savedBytes)} (${((result.savedBytes / result.originalSize) * 100).toFixed(1)}%)`
                : 'File is already tightly optimized (output rebuilt cleanly).'}
            </p>
            <p className="mt-1 font-mono text-xs text-[#94A3B8]">
              {formatBytes(result.originalSize)} → {formatBytes(result.blob.size)}
            </p>
          </div>
          <button
            type="button"
            onClick={() => downloadBlob(result.blob, `${stripExtension(file.name)}-optimized.pdf`)}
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
