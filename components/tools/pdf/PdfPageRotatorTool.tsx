'use client';

import { useState } from 'react';
import { Download, Loader2, RotateCcw } from 'lucide-react';
import { FileDropzone } from '@/components/common/FileDropzone';
import { downloadBlob, formatBytes, stripExtension, uint8ArrayToPdfBlob } from '@/lib/utils/file';
import { parsePageRange } from '@/lib/utils/text-math';
import { useApp } from '@/components/providers/AppProvider';

export default function PdfPageRotatorTool() {
  const { t, toast } = useApp();
  const [file, setFile] = useState<File | null>(null);
  const [totalPages, setTotalPages] = useState(0);
  const [angle, setAngle] = useState<90 | 180 | 270>(90);
  const [mode, setMode] = useState<'all' | 'range'>('all');
  const [range, setRange] = useState('1');
  const [error, setError] = useState<string | null>(null);
  const [processing, setProcessing] = useState(false);
  const [result, setResult] = useState<Blob | null>(null);

  const handleFile = async (files: File[]) => {
    const f = files[0];
    setError(null);
    setResult(null);
    try {
      const { PDFDocument } = await import('pdf-lib');
      const doc = await PDFDocument.load(await f.arrayBuffer());
      setFile(f);
      setTotalPages(doc.getPageCount());
      setRange(`1-${doc.getPageCount()}`);
    } catch {
      setError('Could not read PDF file.');
      setFile(null);
      setTotalPages(0);
    }
  };

  const handleRotate = async () => {
    if (!file) return;
    let targetPages: number[] = [];
    if (mode === 'all') {
      targetPages = Array.from({ length: totalPages }, (_, i) => i + 1);
    } else {
      const parsed = parsePageRange(range, totalPages);
      if (parsed.error) {
        setError(parsed.error);
        return;
      }
      targetPages = parsed.pages;
    }

    setProcessing(true);
    setError(null);
    try {
      const { PDFDocument, degrees } = await import('pdf-lib');
      const doc = await PDFDocument.load(await file.arrayBuffer());
      for (const pageNum of targetPages) {
        const page = doc.getPage(pageNum - 1);
        const current = page.getRotation().angle;
        page.setRotation(degrees((current + angle) % 360));
      }
      const bytes = await doc.save();
      setResult(uint8ArrayToPdfBlob(bytes));
      toast(t.tool.successReady, 'success');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Rotation failed.');
    } finally {
      setProcessing(false);
    }
  };

  const reset = () => {
    setFile(null);
    setTotalPages(0);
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
        <div className="grid gap-4 rounded-xl border border-white/[0.08] bg-[#12131A] p-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#CBD5E1]">Rotation angle</label>
            <div className="flex gap-2">
              {([90, 180, 270] as const).map((deg) => (
                <button
                  key={deg}
                  type="button"
                  onClick={() => setAngle(deg)}
                  className={`flex-1 rounded-lg border py-2 font-mono text-xs font-medium transition-colors ${
                    angle === deg
                      ? 'border-[#8B5CF6] bg-[#8B5CF6]/20 text-[#F8FAFC]'
                      : 'border-white/[0.08] bg-[#191A23] text-[#94A3B8] hover:text-[#F8FAFC]'
                  }`}
                >
                  {deg}°
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#CBD5E1]">
              Pages ({totalPages} total)
            </label>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setMode('all')}
                className={`rounded-lg border px-3 py-2 text-xs font-medium ${
                  mode === 'all'
                    ? 'border-[#8B5CF6] bg-[#8B5CF6]/20 text-[#F8FAFC]'
                    : 'border-white/[0.08] bg-[#191A23] text-[#94A3B8]'
                }`}
              >
                All pages
              </button>
              <button
                type="button"
                onClick={() => setMode('range')}
                className={`rounded-lg border px-3 py-2 text-xs font-medium ${
                  mode === 'range'
                    ? 'border-[#8B5CF6] bg-[#8B5CF6]/20 text-[#F8FAFC]'
                    : 'border-white/[0.08] bg-[#191A23] text-[#94A3B8]'
                }`}
              >
                Selected
              </button>
              {mode === 'range' && (
                <input
                  type="text"
                  value={range}
                  onChange={(e) => setRange(e.target.value)}
                  placeholder="1-2, 4"
                  className="ot-input flex-1 font-mono text-xs"
                />
              )}
            </div>
          </div>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={handleRotate}
          disabled={!file || processing}
          className="ot-btn-primary inline-flex items-center gap-2"
        >
          {processing && <Loader2 className="h-4 w-4 animate-spin" />}
          <span>{processing ? t.tool.processing : 'Rotate Pages'}</span>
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
            <p className="mt-0.5 text-xs text-[#CBD5E1]">{formatBytes(result.size)}</p>
          </div>
          <button
            type="button"
            onClick={() => downloadBlob(result, `${stripExtension(file.name)}-rotated.pdf`)}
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
